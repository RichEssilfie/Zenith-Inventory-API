# 🛒 Zenith Inventory API

**Author:** RICHARD Essilfie — DevOps Engineer  
A production-ready RESTful API for **Zenith E-Commerce** built with **Node.js**, **Express**, and **Mongoose** to manage product inventory at scale.

---

## 🚀 Quick Start

### Prerequisites
- Node.js ≥ 18
- MongoDB Atlas account (free tier works)

### Installation
```bash
# 1. Clone the repository
git clone <your-repo-url>
cd zenith-inventory-api

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Open .env and set your MONGO_URI and PORT

# 4. Start the server
npm run dev     # development with nodemon
npm start       # production
```

Server runs on **http://localhost:5000** by default.

---

## 📁 Project Structure

```
zenith-inventory-api/
├── config/
│   └── connection.js       # Mongoose DB connection
├── models/
│   └── Product.js          # Product schema & model
├── routes/
│   └── productRoutes.js    # All CRUD + query endpoints
├── .env.example            # Environment variable template
├── .gitignore              # Excludes node_modules & .env
├── package.json
├── server.js               # Express app entry point
└── README.md
```

---

## 🔌 API Endpoints

Base URL: `http://localhost:5000`

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/` | Health check & endpoint index |
| `POST` | `/api/products` | Create a product |
| `GET` | `/api/products` | Get all products (with filters) |
| `GET` | `/api/products/:id` | Get a single product |
| `PUT` | `/api/products/:id` | Update a product |
| `DELETE` | `/api/products/:id` | Delete a product |

---

## 📦 Product Schema

| Field | Type | Rules |
|-------|------|-------|
| `name` | String | Required, max 150 chars |
| `description` | String | Required, max 2000 chars |
| `price` | Number | Required, must be > 0 |
| `category` | String | Required |
| `inStock` | Boolean | Default: `true` |
| `tags` | [String] | Optional array |
| `createdAt` | Date | Default: now |

---

## 🔍 Advanced Query Parameters

`GET /api/products` supports:

| Parameter | Type | Example | Description |
|-----------|------|---------|-------------|
| `category` | String | `?category=Electronics` | Filter by category (case-insensitive) |
| `minPrice` | Number | `?minPrice=10` | Minimum price filter |
| `maxPrice` | Number | `?maxPrice=500` | Maximum price filter |
| `sortBy` | String | `?sortBy=price_asc` | Sort order |
| `page` | Number | `?page=2` | Page number (default: 1) |
| `limit` | Number | `?limit=20` | Items per page (default: 10, max: 100) |

### `sortBy` values
| Value | Meaning |
|-------|---------|
| `price_asc` | Price low → high |
| `price_desc` | Price high → low |
| `name_asc` | Name A → Z |
| `name_desc` | Name Z → A |
| `createdAt_asc` | Oldest first |
| `createdAt_desc` | Newest first (default) |

### Example Combined Query
```
GET /api/products?category=Electronics&minPrice=50&maxPrice=1000&sortBy=price_asc&page=1&limit=5
```

---

## 🧪 Postman Examples

### POST — Create a Product
```json
POST /api/products
{
  "name": "Wireless Noise-Cancelling Headphones",
  "description": "Premium over-ear headphones with 30-hour battery life.",
  "price": 299.99,
  "category": "Electronics",
  "inStock": true,
  "tags": ["audio", "wireless", "premium"]
}
```
**Response 201:**
```json
{
  "success": true,
  "message": "Product created successfully.",
  "data": { "_id": "...", "name": "Wireless Noise-Cancelling Headphones", ... }
}
```

### GET — All Products with Filters
```
GET /api/products?category=Electronics&minPrice=100&sortBy=price_desc&page=1&limit=5
```
**Response 200:**
```json
{
  "success": true,
  "pagination": { "total": 42, "page": 1, "limit": 5, "totalPages": 9, "hasNextPage": true, "hasPrevPage": false },
  "count": 5,
  "data": [ ... ]
}
```

### PUT — Update a Product
```json
PUT /api/products/664f1a2b3c4d5e6f7a8b9c0d
{
  "price": 249.99,
  "inStock": false
}
```

### DELETE — Remove a Product
```
DELETE /api/products/664f1a2b3c4d5e6f7a8b9c0d
```
**Response 200:**
```json
{
  "success": true,
  "message": "Product \"Wireless Noise-Cancelling Headphones\" has been deleted successfully.",
  "deletedId": "664f1a2b3c4d5e6f7a8b9c0d"
}
```

---

## ⚙️ Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `MONGO_URI` | MongoDB Atlas connection string | ✅ |
| `PORT` | Server port (default: 5000) | ❌ |

---

## 📝 License
ISC — Built by **RICHARD Essilfie, DevOps Engineer**
