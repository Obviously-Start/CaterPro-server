import { randomUUID } from "node:crypto";
import { ObjectId } from "mongodb";
import SSLCommerzPayment from "sslcommerz-lts";
import { getDB } from "../config/db.js";

const fail = (message, status = 400) => Object.assign(new Error(message), { status });
const col = (name) => getDB().collection(name);
const gateway = () =>
  new SSLCommerzPayment(
    process.env.SSL_STORE_ID,
    process.env.SSL_STORE_PASSWORD,
    process.env.SSL_IS_LIVE === "true"
  );

export const initPayment = async (bookingId, user) => {
  const booking = await col("bookings").findOne({
    _id: new ObjectId(bookingId),
    customerId: user.id,
  });
  if (!booking) throw fail("Booking not found.", 404);
  if (booking.status !== "Completed") throw fail("Payment opens after the event is completed.");
  if (booking.paymentStatus === "Paid") throw fail("This booking is already paid.", 409);

  const transactionId = `CP-${randomUUID().replace(/-/g, "").slice(0, 24)}`;
  await col("payments").insertOne({
    transactionId,
    bookingId: booking._id,
    customerId: user.id,
    managerId: booking.managerId,
    amount: booking.totalAmount,
    method: "SSLCommerz",
    status: "Pending",
    createdAt: new Date(),
  });

  const callback = `${process.env.BETTER_AUTH_URL}/api/payments/callback`;
  const response = await gateway().init({
    total_amount: booking.totalAmount,
    currency: "BDT",
    tran_id: transactionId,
    success_url: `${callback}/success`,
    fail_url: `${callback}/fail`,
    cancel_url: `${callback}/cancel`,
    ipn_url: `${callback}/success`,
    shipping_method: "NO",
    product_name: booking.packageSnapshot.name,
    product_category: "Catering",
    product_profile: "general",
    cus_name: user.name,
    cus_email: user.email,
    cus_add1: booking.eventLocation,
    cus_city: "Dhaka",
    cus_country: "Bangladesh",
    cus_phone: "01700000000",
  });

  if (!response?.GatewayPageURL) throw fail("Could not start the payment.", 502);
  return response.GatewayPageURL;
};

export const completePayment = async (result, body) => {
  const payment = await col("payments").findOne({ transactionId: String(body.tran_id || "") });
  if (!payment) throw fail("Transaction not found.", 404);
  if (payment.status === "Paid") return { payment, outcome: "success" };

  let valid = false;
  if (result === "success" && body.val_id) {
    const check = await gateway().validate({ val_id: body.val_id });
    valid =
      ["VALID", "VALIDATED"].includes(check.status) &&
      check.tran_id === payment.transactionId &&
      check.currency_type === "BDT" &&
      Number(check.currency_amount) === payment.amount;
  }

  if (!valid) {
    // unverified callbacks never overwrite a Paid record
    await col("payments").updateOne(
      { _id: payment._id, status: "Pending" },
      { $set: { status: "Failed", updatedAt: new Date() } }
    );
    return { payment, outcome: "failed" };
  }

  await col("payments").updateOne(
    { _id: payment._id },
    { $set: { status: "Paid", paidAt: new Date() } }
  );
  await col("bookings").updateOne(
    { _id: payment.bookingId, paymentStatus: { $ne: "Paid" } },
    { $set: { paymentStatus: "Paid", updatedAt: new Date() } }
  );
  return { payment, outcome: "success" };
};

export const listPayments = (filter) =>
  col("payments").find(filter).sort({ createdAt: -1 }).toArray();