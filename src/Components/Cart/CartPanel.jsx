import React, { useState } from "react";
import "./cart.css";
import { useCart } from "./CartContext";
import Payment from "../Payment/Payment";

function CartPanel({ onClose, onOrderPlaced }) {
  const { items, removeFromCart, total, clearCart } = useCart();
  const [showPayment, setShowPayment] = useState(false);

  if (showPayment) {
    return (
      <Payment
        onClose={() => {
          setShowPayment(false);
          onClose();
        }}
        onPaymentSuccess={(orderId) => {
          // Close payment panel and notify parent (Home) that an order was placed
          clearCart();
          setShowPayment(false);
          if (onOrderPlaced) onOrderPlaced(orderId);
        }}
      />
    );
  }

  return (
    <div className="cart-overlay">
      <div className="cart-panel">
        <div className="cart-header">
          <h3>Your Cart</h3>
          <button className="close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="cart-items">
          {items.length === 0 ? (
            <div className="empty">Your cart is empty</div>
          ) : (
            items.map((it) => (
              <div className="cart-item" key={it.id}>
                <div className="item-image">
                  {it.image && typeof it.image === "string" && (it.image.startsWith("http") || it.image.startsWith("/")) ? (
                    <img src={it.image} alt={it.name} />
                  ) : (
                    <span className="product-emoji">{it.image}</span>
                  )}
                </div>
                <div className="item-info">
                  <div className="item-name">{it.name}</div>
                  <div className="item-price">₹{it.price}</div>
                </div>
                <div className="item-actions">
                  <button
                    className="remove-btn"
                    onClick={() => removeFromCart(it.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="cart-footer">
          <div className="cart-total">
            Total: <strong>₹{total}</strong>
          </div>
          <div className="cart-buttons">
            <button className="clear-btn" onClick={clearCart}>
              Clear
            </button>
            <button className="pay-btn" onClick={() => setShowPayment(true)}>
              Proceed to Payment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CartPanel;
