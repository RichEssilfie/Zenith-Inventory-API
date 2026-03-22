// routes/productRoutes.js
// All CRUD + advanced query endpoints for /api/products

const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Product = require("../models/Product");

// ─────────────────────────────────────────────────────────────────────────────
// Helper: validate MongoDB ObjectId format
// ─────────────────────────────────────────────────────────────────────────────
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/products
// Create a new product
// ─────────────────────────────────────────────────────────────────────────────
router.post("/", async (req, res) => {
  try {
    const { name, description, price, category, inStock, tags } = req.body;

    const product = await Product.create({
      name,
      description,
      price,
      category,
      inStock,
      tags,
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully.",
      data: product,
    });
  } catch (error) {
    // Mongoose validation error
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: messages,
      });
    }
    return res.status(500).json({
      success: false,
      message: "Server error while creating product.",
      error: error.message,
    });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/products
// Retrieve ALL products with optional:
//   ?category=Electronics
//   ?minPrice=10&maxPrice=500
//   ?sortBy=price_asc | price_desc | name_asc | name_desc | createdAt_desc
//   ?page=1&limit=10
// ─────────────────────────────────────────────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    const {
      category,
      minPrice,
      maxPrice,
      sortBy,
      page = 1,
      limit = 10,
    } = req.query;

    // ── Build dynamic filter object ──────────────────────────────────────────
    const filter = {};

    if (category) {
      // Case-insensitive category match
      filter.category = { $regex: new RegExp(`^${category}$`, "i") };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice !== undefined) filter.price.$lte = parseFloat(maxPrice);
    }

    // ── Build sort object ────────────────────────────────────────────────────
    const sortOptions = {
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      name_asc: { name: 1 },
      name_desc: { name: -1 },
      createdAt_asc: { createdAt: 1 },
      createdAt_desc: { createdAt: -1 },
    };
    const sort = sortOptions[sortBy] || { createdAt: -1 }; // default: newest first

    // ── Pagination ───────────────────────────────────────────────────────────
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10))); // cap at 100
    const skip = (pageNum - 1) * limitNum;

    // ── Execute query ────────────────────────────────────────────────────────
    const [products, total] = await Promise.all([
      Product.find(filter).sort(sort).skip(skip).limit(limitNum),
      Product.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limitNum);

    return res.status(200).json({
      success: true,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
      count: products.length,
      data: products,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error while fetching products.",
      error: error.message,
    });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/products/:id
// Retrieve a single product by _id
// ─────────────────────────────────────────────────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID format.",
      });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: `No product found with ID: ${req.params.id}`,
      });
    }

    return res.status(200).json({ success: true, data: product });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error while fetching product.",
      error: error.message,
    });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/products/:id
// Full update of a product by _id
// ─────────────────────────────────────────────────────────────────────────────
router.put("/:id", async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID format.",
      });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,          // return the updated document
        runValidators: true, // apply schema validators on update
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: `No product found with ID: ${req.params.id}`,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      data: product,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: messages,
      });
    }
    return res.status(500).json({
      success: false,
      message: "Server error while updating product.",
      error: error.message,
    });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/products/:id
// Delete a product by _id
// ─────────────────────────────────────────────────────────────────────────────
router.delete("/:id", async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID format.",
      });
    }

    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: `No product found with ID: ${req.params.id}`,
      });
    }

    return res.status(200).json({
      success: true,
      message: `Product "${product.name}" has been deleted successfully.`,
      deletedId: product._id,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error while deleting product.",
      error: error.message,
    });
  }
});

module.exports = router;
