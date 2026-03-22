// server.js
// Zenith Inventory API — Main Entry Point
// Author: RICHARD Essilfie — DevOps Engineer

require("dotenv").config();
const express = require("express");
const connectDB = require("./config/connection");
const productRoutes = require("./routes/productRoutes");

// ── Validate required environment variables ───────────────────────────────────
if (!process.env.MONGO_URI) {
  console.error("❌  MONGO_URI is not set in .env — aborting startup.");
  process.exit(1);
}

// ── Connect to MongoDB Atlas ──────────────────────────────────────────────────
connectDB();

// ── Initialise Express ────────────────────────────────────────────────────────
const app = express();

// Parse incoming JSON request bodies
app.use(express.json());

// Parse URL-encoded bodies (for form submissions)
app.use(express.urlencoded({ extended: true }));

// ── API Routes ────────────────────────────────────────────────────────────────

// Root health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    company: "Zenith E-Commerce",
    api: "Product Inventory API",
    version: "1.0.0",
    status: "🟢 Online",
    author: "RICHARD Essilfie — DevOps Engineer",
    endpoints: {
      createProduct:    "POST   /api/products",
      getAllProducts:   "GET    /api/products",
      filterProducts:  "GET    /api/products?category=&minPrice=&maxPrice=&sortBy=&page=&limit=",
      getOneProduct:   "GET    /api/products/:id",
      updateProduct:   "PUT    /api/products/:id",
      deleteProduct:   "DELETE /api/products/:id",
    },
  });
});

// Mount product routes
app.use("/api/products", productRoutes);

// ── 404 — unmatched routes ────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
});

// ── Global error handler ──────────────────────────────────────────────────────
app.use((err, req, res, _next) => {
  console.error("💥 Unhandled error:", err.stack);
  res.status(500).json({
    success: false,
    message: "An unexpected internal server error occurred.",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

// ── Start HTTP server ─────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`\n🚀 Zenith Inventory API`);
  console.log(`   URL  : http://localhost:${PORT}`);
  console.log(`   Env  : ${process.env.NODE_ENV || "development"}`);
  console.log(`   Time : ${new Date().toISOString()}\n`);
});

// ── Graceful shutdown on SIGINT (Ctrl+C) / SIGTERM ────────────────────────────
const shutdown = (signal) => {
  console.log(`\n${signal} received — shutting down gracefully...`);
  server.close(() => {
    console.log("✅ HTTP server closed.");
    process.exit(0);
  });
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

module.exports = app; // exported for testing
