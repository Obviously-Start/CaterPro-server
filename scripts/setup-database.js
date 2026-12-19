
import {
  connectDB,
  getDB,
  getMongoClient,
} from "../src/config/db.js";

const setupDatabase = async () => {
  try {
    await connectDB();

    const db = getDB();

    console.log("Creating database indexes...");

    // ==============================
    // 1. Categories Indexes
    // ==============================

    await db.collection("categories").createIndex(
      { slug: 1 },
      { unique: true }
    );

    await db.collection("categories").createIndex({
      isActive: 1,
      name: 1,
    });

    // ==============================
    // 2. Packages Indexes
    // ==============================

    await db.collection("packages").createIndex(
      { slug: 1 },
      { unique: true }
    );

    await db.collection("packages").createIndex({
      isActive: 1,
      createdAt: -1,
    });

    await db.collection("packages").createIndex({
      managerId: 1,
      isActive: 1,
    });

    await db.collection("packages").createIndex({
      categoryId: 1,
      isActive: 1,
    });

    // ==============================
    // 3. Bookings Indexes
    // ==============================

    await db.collection("bookings").createIndex({
      customerId: 1,
      createdAt: -1,
    });

    await db.collection("bookings").createIndex({
      managerId: 1,
      status: 1,
      createdAt: -1,
    });

    await db.collection("bookings").createIndex({
      eventDate: 1,
      status: 1,
    });

    await db.collection("bookings").createIndex({
      packageId: 1,
    });

    // ==============================
    // 4. Payments Indexes
    // ==============================

    await db.collection("payments").createIndex({
      bookingId: 1,
      status: 1,
    });

    await db.collection("payments").createIndex(
      { stripeSessionId: 1 },
      {
        unique: true,
        sparse: true,
      }
    );

    await db.collection("payments").createIndex(
      { transactionId: 1 },
      {
        unique: true,
        sparse: true,
      }
    );

    // ==============================
    // 5. Reviews Indexes
    // ==============================

    await db.collection("reviews").createIndex(
      {
        bookingId: 1,
        customerId: 1,
      },
      { unique: true }
    );

    await db.collection("reviews").createIndex({
      packageId: 1,
      createdAt: -1,
    });

    await db.collection("reviews").createIndex({
      customerId: 1,
      createdAt: -1,
    });

    // ==============================
    // 6. Manager Applications Indexes
    // ==============================

    await db.collection("managerApplications").createIndex(
      { userId: 1 },
      {
        unique: true,
        partialFilterExpression: {
          status: "Pending",
        },
      }
    );

    await db.collection("managerApplications").createIndex({
      status: 1,
      createdAt: -1,
    });

    console.log("All database indexes created successfully.");

  } catch (error) {
    console.error(
      "Database index setup failed:",
      error.message
    );

    process.exitCode = 1;

  } finally {
    await getMongoClient().close();
  }
};

setupDatabase();
