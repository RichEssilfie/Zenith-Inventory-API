// models/Product.js
// Mongoose schema and model for Zenith product inventory

const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: [150, "Product name cannot exceed 150 characters"],
    },

    description: {
      type: String,
      required: [true, "Product description is required"],
      trim: true,
      maxlength: [2000, "Description cannot exceed 2000 characters"],
    },

    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0.01, "Price must be greater than 0"],
    },

    category: {
      type: String,
      required: [true, "Product category is required"],
      trim: true,
    },

    inStock: {
      type: Boolean,
      default: true,
    },

    tags: {
      type: [String],
      default: [],
    },

    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    // Automatically adds updatedAt; createdAt is handled manually above
    timestamps: { createdAt: false, updatedAt: "updatedAt" },
    // Include virtual fields when converting to JSON/Object
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ── Indexes for performance on common query fields ────────────────────────────
productSchema.index({ category: 1 });
productSchema.index({ price: 1 });
productSchema.index({ name: "text", description: "text" }); // text search ready

// ── Virtual: formatted price string ──────────────────────────────────────────
productSchema.virtual("priceFormatted").get(function () {
  return `$${this.price.toFixed(2)}`;
});

const Product = mongoose.model("Product", productSchema);

module.exports = Product;
