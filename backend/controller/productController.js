const Product = require("../models/Product");

// ADD PRODUCT
exports.addProduct = async (req, res) => {
  try {
    const {
      name,
      category,
      price,
      rating,
      reviews,
      image,
      description,
    } = req.body;

    // Basic validation
    if (!name || !category || !price) {
      return res.status(400).json({
        message: "Name, category and price are required",
      });
    }

    const product = await Product.create({
      name,
      category,
      price,
      rating,
      reviews,
      image,
      description,
    });

    res.status(201).json({
      message: "Product added successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
