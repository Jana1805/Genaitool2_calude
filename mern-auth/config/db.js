const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // These options prevent deprecation warnings and ensure stable connections
      serverSelectionTimeoutMS: 5000, // Timeout after 5s if no server available
      socketTimeoutMS: 45000,         // Close sockets after 45s of inactivity
    });

    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`❌ MongoDB connection failed: ${err.message}`);
    process.exit(1); // Exit process — app cannot run without DB
  }
};

// Graceful disconnection for clean shutdown
const disconnectDB = async () => {
  await mongoose.connection.close();
  console.log("MongoDB connection closed.");
};

module.exports = { connectDB, disconnectDB };