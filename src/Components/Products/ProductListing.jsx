import React, { useEffect, useState } from "react";
import "./ProductListing.css";
import { useCart } from "../Cart/CartContext";

function ProductListing() {
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { addToCart } = useCart();

  const showNotification = (message) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // ✅ Fetch products from backend
  useEffect(() => {
    fetch("http://localhost:5001/api/products")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch products");
        return res.json();
      })
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("Unable to load products");
        setLoading(false);
      });
  }, []);

  // ✅ Filter products
  const filteredProducts = products.filter((product) => {
    const matchCategory =
      selectedCategory === "all" || product.category === selectedCategory;

    const matchSearch = product.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    return matchCategory && matchSearch;
  });

  // local state for quantities and comments
  const [quantities, setQuantities] = useState({});
  const [newComment, setNewComment] = useState("");
  const [commentingProdId, setCommentingProdId] = useState(null);

  const updateQuantity = (id, delta) => {
    setQuantities(prev => ({
      ...prev,
      [id]: Math.max(1, (prev[id] || 1) + delta)
    }));
  };

  const submitComment = async (productId) => {
    if (!newComment.trim()) return;
    const user = JSON.parse(localStorage.getItem("agri_user")) || { name: "Anonymous" };
    try {
      const res = await fetch(`http://localhost:5001/api/products/${productId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userName: user.name, text: newComment })
      });
      if (res.ok) {
        const updatedProduct = await res.json();
        setProducts(prev => prev.map(p => p._id === productId ? updatedProduct : p));
        setNewComment("");
        setCommentingProdId(null);
        showNotification("Comment added!");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const categories = [
    { id: "all", label: "All Products" },
    { id: "Cow", label: "Cow" },
    { id: "Goat", label: "Goat" },
    { id: "seeds", label: "Seeds" },
    { id: "seedlings", label: "Seedlings" },
    { id: "fertilizer", label: "Fertilizers" },
    { id: "pesticide", label: "Pesticides" },
  ];

  return (
    <div className="products-container">
      {/* Search Bar */}
      <div className="search-section">
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
      </div>

      {/* Categories */}
      <div className="categories-section">
        <div className="categories-scroll">
          {categories.map((cat) => (
            <button
              key={cat.id}
              className={`category-btn ${selectedCategory === cat.id ? "active" : ""
                }`}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      <div className="products-grid">
        {loading ? (
          <p>Loading products...</p>
        ) : error ? (
          <p>{error}</p>
        ) : filteredProducts.length > 0 ? (
          filteredProducts.map((product) => (
            <div key={product._id} className="product-card">
              <div className="product-image">
                {product.image &&
                  typeof product.image === "string" &&
                  (product.image.startsWith("http") ||
                    product.image.startsWith("/")) ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                  />
                ) : (
                  <span className="product-emoji">{product.image}</span>
                )}
              </div>

              <div className="product-info">
                <h3 className="product-name">{product.name}</h3>
                <p className="product-description">
                  {product.description}
                </p>

                <div className="product-rating">
                  <span className="stars">
                    {"⭐".repeat(Math.floor(product.rating))}
                  </span>
                  <span className="rating-value">{product.rating}</span>
                  <span className="reviews">({product.reviews})</span>
                </div>

                <div className="product-controls">
                  <div className="quantity-selector">
                    <button onClick={() => updateQuantity(product._id, -1)}>-</button>
                    <span>{quantities[product._id] || 1}</span>
                    <button onClick={() => updateQuantity(product._id, 1)}>+</button>
                  </div>
                </div>

                <div className="product-footer">
                  <div className="price-section">
                    <span className="price">₹{product.price}</span>
                  </div>

                  <button
                    className="add-to-cart-btn"
                    onClick={() => {
                      const qty = quantities[product._id] || 1;
                      for (let i = 0; i < qty; i++) {
                        addToCart(product);
                      }
                      showNotification(
                        `${qty} x ${product.name} added to cart!`
                      );
                    }}
                  >
                    🛒 Add to Cart
                  </button>
                </div>

                {/* Comments Section */}
                <div className="comments-section">
                  <h4>Customer Comments</h4>
                  <div className="comments-list">
                    {product.comments && product.comments.length > 0 ? (
                      product.comments.map((c, idx) => (
                        <div key={idx} className="comment-item">
                          <strong>{c.userName}:</strong> <span>{c.text}</span>
                        </div>
                      ))
                    ) : (
                      <p className="no-comments">No comments yet. Be the first!</p>
                    )}
                  </div>
                  {commentingProdId === product._id ? (
                    <div className="add-comment">
                      <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Write a comment..."
                      />
                      <div className="comment-actions">
                        <button onClick={() => submitComment(product._id)}>Post</button>
                        <button onClick={() => setCommentingProdId(null)}>Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <button className="open-comment-btn" onClick={() => setCommentingProdId(product._id)}>
                      Leave a comment
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="no-products">
            <p>No products found. Try a different search or category.</p>
          </div>
        )}
      </div>

      {/* Toast Notification */}
      {showToast && (
        <div className="toast-notification">
          ✓ {toastMessage}
        </div>
      )}
    </div>
  );
}

export default ProductListing;
