import React, { useState } from "react";
import "./Home.css";
import ProductListing from "../Products/ProductListing";
import AIAssistant from "../AIAssistant/AIAssistant";
import { useCart } from "../Cart/CartContext";
import CartPanel from "../Cart/CartPanel";
import AddProduct from "../AddProducts/AddProduct";


const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4242";

function Home({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("marketplace");
  const [showAI, setShowAI] = useState(false);
  const [aiInitialQuery, setAiInitialQuery] = useState("");
  const { count } = useCart();
  const [showCart, setShowCart] = useState(false);
  const [lastOrderId, setLastOrderId] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const [showToast, setShowToast] = useState(false);

  const showNotification = (msg) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleRecommendationClick = (query) => {
    setAiInitialQuery(query);
    setShowAI(true);
  };

  return (
    <div className="home-container">
      {/* Header */}
      <header className="home-header">
        <div className="header-content">
          <div className="logo">
            <h1>🌾 AgriSales</h1>
            <p>AI-Powered Agriculture Marketplace</p>
          </div>

          <div className="header-right">
            <div className="user-info">
              <span>Welcome, {user?.name}</span>
            </div>
            <button className="logout-btn" onClick={onLogout}>
              Logout
            </button>
            <button
              className="cart-icon"
              onClick={() => setShowCart(true)}
              title="Open cart"
              style={{
                marginLeft: "10px",
                fontSize: "24px",
                background: "none",
                border: "none",
                cursor: "pointer",
                position: "relative",
              }}
            >
              🛒
              {count > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: "-8px",
                    right: "-8px",
                    background: "#ff4444",
                    color: "white",
                    borderRadius: "50%",
                    width: "20px",
                    height: "20px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "12px",
                    fontWeight: "bold",
                  }}
                >
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="home-nav">
        <div className="nav-content">
          <button
            className={`nav-btn ${activeTab === "marketplace" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("marketplace");
              setShowAI(false);
            }}
          >
            📦 Marketplace
          </button>

          <button
            className={`nav-btn ${activeTab === "add-product" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("add-product");
              setShowAI(false);
            }}
          >
            ➕ Add Product
          </button>

          <button
            className={`nav-btn ${activeTab === "recommendations" ? "active" : ""
              }`}
            onClick={() => {
              setActiveTab("recommendations");
              setShowAI(false);
            }}
          >
            🤖 AI Recommendations
          </button>

          <button
            className={`nav-btn ${activeTab === "orders" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("orders");
              setShowAI(false);
            }}
          >
            📋 My Orders
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="home-main">
        {activeTab === "marketplace" && <ProductListing />}

        {activeTab === "add-product" && (
          <AddProduct
            onSuccess={() => {
              setActiveTab("marketplace");
              showNotification("✅ Product added successfully");
            }}
          />
        )}

        {activeTab === "recommendations" && (
          <div className="recommendations-section">
            <h2>AI-Powered Recommendations</h2>
            <div className="recommendations-grid">
              <div className="recommendation-card">
                <h3>💡 Smart Crop Selection</h3>
                <p>
                  Get AI recommendations based on your location and soil type
                </p>
                <button className="rec-btn" onClick={() => handleRecommendationClick("Give me a detailed smart crop selection analysis. What are the best crops to grow right now based on current general climate trends?")}>Learn More</button>
              </div>

              <div className="recommendation-card">
                <h3>📊 Market Price Analysis</h3>
                <p>AI-driven insights on current market trends and prices</p>
                <button className="rec-btn" onClick={() => handleRecommendationClick("Provide a detailed market price analysis for common agricultural goods. Which crops are currently seeing the highest demand and pricing?")}>Analyze Now</button>
              </div>

              <div className="recommendation-card">
                <h3>📈 Yield Prediction</h3>
                <p>ML-based predictions for better crop planning</p>
                <button className="rec-btn" onClick={() => handleRecommendationClick("Explain how yield prediction works and give a practical example of how I can plan my crops better.")}>View Analysis</button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "orders" && (
          <div className="orders-section">
            <h2>My Orders</h2>
            <OrdersView highlightOrderId={lastOrderId} />
          </div>
        )}
      </main>


      {/* Floating AI Assistant Button */}
      <button
        className="ai-chat-btn"
        onClick={() => {
          setAiInitialQuery("");
          setShowAI(!showAI);
        }}
        title="AI Assistant"
      >
        💬
      </button>

      {/* AI Assistant Panel */}
      {showAI && <AIAssistant onClose={() => setShowAI(false)} initialQuery={aiInitialQuery} />}

      {/* Cart Panel */}
      {showCart && (
        <CartPanel
          onClose={() => setShowCart(false)}
          onOrderPlaced={(orderId) => {
            // close cart and navigate to orders
            setShowCart(false);
            setLastOrderId(orderId);
            setActiveTab("orders");
            showNotification(`Payment successful — Order ${orderId}`);
          }}
        />
      )}

      {showToast && <div className="home-toast">{toastMessage}</div>}
    </div>
  );
}

export default Home;

function OrdersView({ highlightOrderId }) {
  const [orders, setOrders] = React.useState([]);

  React.useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("agri_orders")) || [];
      setOrders(stored.reverse());
    } catch {
      setOrders([]);
    }
  }, [highlightOrderId]);

  if (!orders || orders.length === 0) {
    return <p className="empty-state">No orders yet. Start shopping!</p>;
  }

  return (
    <div className="orders-list">
      {orders.map((o) => (
        <div
          key={o.id}
          className={`order-card ${o.id === highlightOrderId ? "highlight" : ""
            }`}
        >
          <div className="order-head">
            <strong>Order ID:</strong> {o.id}
            <span className="order-date">
              {new Date(o.date).toLocaleString()}
            </span>
          </div>
          <div className="order-items">
            {o.items.map((it) => (
              <div key={it.id} className="order-item">
                <span>{it.name}</span>
                <span>₹{it.price}</span>
              </div>
            ))}
          </div>
          <div className="order-total">
            Total: <strong>₹{o.total}</strong>
          </div>
        </div>
      ))}
    </div>
  );
}
