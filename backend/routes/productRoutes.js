const express = require("express");
const router = express.Router();
const { addProduct } = require("../controller/productController");

// POST → Add Product
router.post("/addProduct", addProduct);

module.exports = router;
