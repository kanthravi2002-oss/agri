import React, { useState } from "react";
import "./AddProduct.css";

function AddProduct({ onSuccess }) {
  const [form, setForm] = useState({
    name: "",
    category: "seeds",
    price: "",
    image: "",
    description: "",
    rating: 4.5,
    reviews: 0,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("http://localhost:5001/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          rating: Number(form.rating),
          reviews: Number(form.reviews),
        }),
      });

      if (!res.ok) throw new Error("Failed to add product");

      onSuccess(); // go back to marketplace
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-product-container">
      <h2>Add New Product</h2>

      <form className="add-product-form" onSubmit={handleSubmit}>
        <input
          name="name"
          placeholder="Product Name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <select name="category" value={form.category} onChange={handleChange}>
          <option value="Cow">Cow</option>
          <option value="Goat">Goat</option>
          <option value="seeds">Seeds</option>
          <option value="seedlings">Seedlings</option>
          <option value="fertilizer">Fertilizer</option>
          <option value="pesticide">Pesticide</option>
        </select>

        <input
          name="price"
          type="number"
          placeholder="Price"
          value={form.price}
          onChange={handleChange}
          required
        />

        <input
          name="image"
          placeholder="Image URL (raw GitHub / CDN)"
          value={form.image}
          onChange={handleChange}
        />

        <textarea
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Adding..." : "Add Product"}
        </button>

        {error && <p className="error">{error}</p>}
      </form>
    </div>
  );
}

export default AddProduct;
