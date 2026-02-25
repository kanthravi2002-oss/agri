require('dotenv').config();
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cors = require("cors");

// ✅ Import User model
const User = require("./models/user");
const Product = require("./models/Product");

// Import Routes
const aiRoutes = require("./routes/aiRoutes");

const app = express();
const PORT = 5001;

// ===== Middleware =====
app.use(cors());
app.use(express.json());

// Middleware to check Database connection
app.use((req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      error: "DATABASE_OFFLINE",
      message: "The database is currently disconnected. Please ensure MongoDB is running or MONGO_URI is valid."
    });
  }
  next();
});

// ===== MongoDB Connection =====
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/agrisales";

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.error("Mongo error:", err));

// ===== Routes =====

// Test route
app.get("/", (req, res) => {
  res.send("Hello from Express Backend 🚀");
});

// AI Routes
app.use("/api/ai", aiRoutes);

// ✅ Get all users from DB
app.get("/users", async (req, res) => {
  try {
    const users = await User.find().select("-password"); // hide password
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===== Add a product =====
app.post("/api/products", async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===== Get all products =====
app.get("/api/products", async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===== Get product by category =====
app.get("/api/products/category/:category", async (req, res) => {
  try {
    const products = await Product.find({ category: req.params.category });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// ===== REGISTER API =====
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, phone, username, password, loginType } = req.body;

    if (!password || !loginType) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const existingUser = await User.findOne({
      $or: [
        { email: email || undefined },
        { phone: phone || undefined },
        { username: username || undefined }
      ].filter(q => Object.values(q)[0] !== undefined)
    });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      phone,
      username,
      password: hashedPassword,
      loginType,
    });

    res.status(201).json({
      message: "User registered successfully",
      userId: user._id,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===== LOGIN API =====
app.post("/api/auth/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    // Search by any field
    const user = await User.findOne({
      $or: [
        { email: username },
        { phone: username },
        { username: username }
      ]
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user._id },
      "secretkey",
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        username: user.username,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===== ADD COMMENT =====
app.post("/api/products/:id/comments", async (req, res) => {
  try {
    const { userName, text } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    product.comments.push({ userName, text });
    await product.save();
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===== UPDATE PRODUCT =====
app.put("/api/products/:id", async (req, res) => {
  try {
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===== DELETE PRODUCT =====
app.delete("/api/products/:id", async (req, res) => {
  try {
    const deletedProduct = await Product.findByIdAndDelete(req.params.id);

    if (!deletedProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({
      message: "Product deleted successfully",
      productId: deletedProduct._id,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===== Server =====
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
