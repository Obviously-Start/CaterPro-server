
import { connectDB, getDB, getMongoClient } from "../src/config/db.js";

const indexes = [
  // Categories
  {
    collection: "categories",
    keys: { slug: 1 },
    options: { unique: true, name: "unique_category_slug" },
  },
  {
    collection: "categories",
    keys: { isActive: 1, name: 1 },
    options: { name: "category_active_name" },
  },

  // Packages
  {
    collection: "packages",
    keys: { slug: 1 },
    options: { unique: true, name: "unique_package_slug" },
  },
  {
    collection: "packages",
    keys: { managerId: 1, isActive: 1 },
    options: { name: "package_manager_active" },
  },
  {
    collection: "packages",
    keys: { categoryId: 1, isActive: 1 },
    options: { name: "package_category_active" },
  },
  {
    collection: "packages",
    keys: { pricePerPerson: 1 },
    options: { name: "package_price" },
  },
  {
    collection: "packages",
    keys: { createdAt: -1 },
    options: { name: "package_created_desc" },
  },

  // Bookings
  {
    collection: "bookings",
    keys: { bookingNumber: 1 },
    options: {
      unique: true,
      sparse: true,
      name: "unique_booking_number",
    },
  },
  {
    collection: "bookings",
    keys: { customerId: 1, createdAt: -1 },
    options: { name: "booking_customer_created" },
  },
  {
    collection: "bookings",
    keys: { managerId: 1, bookingStatus: 1, eventDate: 1 },
    options: { name: "booking_manager_status_date" },
  },
  {
    collection: "bookings",
    keys: { bookingStatus: 1, paymentStatus: 1 },
    options: { name: "booking_status_payment" },
  },

  // Payments
  {
    collection: "payments",
    keys: { transactionId: 1 },
    options: {
      unique: true,
      partialFilterExpression: {
        transactionId: { $type: "string" },
      },
      name: "unique_payment_transaction",
    },
  },
  {
    collection: "payments",
    keys: { bookingId: 1, createdAt: -1 },
    options: { name: "payment_booking_created" },
  },
  {
    collection: "payments",
    keys: { customerId: 1, createdAt: -1 },
    options: { name: "payment_customer_created" },
  },
  {
    collection: "payments",
    keys: { status: 1, createdAt: -1 },
    options: { name: "payment_status_created" },
  },

  // Reviews
  {
    collection: "reviews",
    keys: { bookingId: 1, customerId: 1 },
    options: {
      unique: true,
      partialFilterExpression: {
        bookingId: { $exists: true },
        customerId: { $type: "string" },
      },
      name: "unique_review_per_booking_customer",
    },
  },
  {
    collection: "reviews",
    keys: { packageId: 1, createdAt: -1 },
    options: { name: "review_package_created" },
  },
  {
    collection: "reviews",
    keys: { managerId: 1, createdAt: -1 },
    options: { name: "review_manager_created" },
  },
];

const setupDatabase = async () => {
  try {
    await connectDB();

    const db = getDB();

    console.log("\nCreating MongoDB indexes...\n");

    for (const index of indexes) {
      await db
        .collection(index.collection)
        .createIndex(index.keys, index.options);

      console.log(`Created: ${index.options.name}`);
    }

    console.log("\nAll database indexes created successfully.");
  } catch (error) {
    console.error("Database setup failed:", error.message);
    process.exitCode = 1;
  } finally {
    await getMongoClient().close();
  }
};

setupDatabase();
