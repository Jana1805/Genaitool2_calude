// Load environment variables first — before any other imports
require("dotenv").config();

const app = require("./app");
const { connectDB, disconnectDB } = require("./config/db");

const PORT = process.env.PORT || 5000;

// ─── Start Server ─────────────────────────────────────────────────────────────
const startServer = async () => {
  await connectDB();

  const server = app.listen(PORT, () => {
    console.log(`🚀 Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`);
  });

  // ─── Graceful Shutdown ──────────────────────────────────────────────────────
  // Handle unhandled promise rejections (e.g., DB query failures)
  process.on("unhandledRejection", async (err) => {
    console.error("UNHANDLED REJECTION 💥", err.name, err.message);
    await disconnectDB();
    server.close(() => process.exit(1));
  });

  // Handle synchronous uncaught exceptions (e.g., undefined variables)
  process.on("uncaughtException", async (err) => {
    console.error("UNCAUGHT EXCEPTION 💥", err.name, err.message);
    await disconnectDB();
    process.exit(1);
  });

  // Gracefully handle SIGTERM (e.g., from Docker, Heroku, etc.)
  process.on("SIGTERM", async () => {
    console.log("SIGTERM received. Shutting down gracefully...");
    await disconnectDB();
    server.close(() => {
      console.log("Process terminated.");
    });
  });
};

startServer();