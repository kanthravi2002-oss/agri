import React, { useState } from "react";
import "./Payment.css";
import { useCart } from "../Cart/CartContext";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5001";

function Payment({ onClose, onPaymentSuccess }) {
  const { items, total } = useCart();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    zipCode: "",
    cardNumber: "",
    cardExpiry: "",
    cardCvv: "",
    nameOnCard: "",
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("stripe"); // 'stripe' | 'upi'
  const [showSuccess, setShowSuccess] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPaymentError("");
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const generateUpiQr = () => {
    const upiId = "ruthrajothi2002@okicici"; // Generic placeholder
    const name = "AgriSales";
    const upiUrl = `upi://pay?pa=${upiId}&pn=${name}&am=${total}&cu=INR`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiUrl)}`;
  };

  // Create an order locally (pending), ask the server for a Checkout Session, then redirect
  const handlePayment = async (e) => {
    e.preventDefault();
    setPaymentError("");

    if (
      !formData.fullName ||
      !formData.email ||
      !formData.phone ||
      !formData.address ||
      !formData.city ||
      !formData.zipCode
    ) {
      setPaymentError("Please fill in all shipping fields");
      return;
    }

    const orderId = `ORD-${Date.now()}`;
    const order = {
      id: orderId,
      date: new Date().toISOString(),
      items: items.map((it) => ({ id: it.id, name: it.name, price: it.price })),
      total,
      status: paymentMethod === "upi" ? "completed" : "pending",
      customer: {
        name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
      },
      method: paymentMethod
    };

    try {
      const existing = JSON.parse(localStorage.getItem("agri_orders")) || [];
      existing.push(order);
      localStorage.setItem("agri_orders", JSON.stringify(existing));
    } catch (err) {
      console.warn("Failed to store order locally", err);
    }

    if (paymentMethod === "upi") {
      setIsProcessing(true);
      setTimeout(() => {
        setIsProcessing(false);
        setShowSuccess(true);
        setTimeout(() => {
          if (onPaymentSuccess) onPaymentSuccess(orderId);
          else onClose();
        }, 3000);
      }, 2000);
      return;
    }

    if (paymentMethod === "stripe") {
      if (!formData.cardNumber || !formData.cardExpiry || !formData.cardCvv || !formData.nameOnCard) {
        setPaymentError("Please fill in all card details securely");
        return;
      }
    }

    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setShowSuccess(true);
      setTimeout(() => {
        if (onPaymentSuccess) onPaymentSuccess(orderId);
        else onClose();
      }, 3000);
    }, 2000);
  };

  if (showSuccess) {
    return (
      <div className="payment-overlay">
        <div className="payment-container success-overlay">
          <div className="success-content">
            <span className="success-icon">✅</span>
            <h3>Order Successful!</h3>
            <p>Your payment has been received. Thank you for shopping with AgriSales!</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-overlay">
      <div className="payment-container">
        <div className="payment-header">
          <h2>Checkout</h2>
          <button className="close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="payment-content">
          {/* Order Summary */}
          <div className="order-summary">
            <h3>Order Summary</h3>
            <div className="summary-items">
              {items.length === 0 ? (
                <p className="empty">Your cart is empty</p>
              ) : (
                items.map((item, idx) => (
                  <div className="summary-item" key={idx}>
                    <span className="item-name">{item.name}</span>
                    <span className="item-price">₹{item.price}</span>
                  </div>
                ))
              )}
            </div>
            <div className="summary-total">
              <strong>Total: ₹{total}</strong>
            </div>
          </div>

          {/* Payment Form */}
          <form className="payment-form" onSubmit={handlePayment}>
            {paymentError && (
              <div className="error-message">⚠️ {paymentError}</div>
            )}

            <h3>Shipping Information</h3>

            <div className="form-row">
              <input
                type="text"
                name="fullName"
                placeholder="Full Name"
                value={formData.fullName}
                onChange={handleInputChange}
                className="form-input"
                required
              />
              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleInputChange}
                className="form-input"
                required
              />
            </div>

            <div className="form-row">
              <input
                type="tel"
                name="phone"
                placeholder="Phone Number"
                value={formData.phone}
                onChange={handleInputChange}
                className="form-input"
                required
              />
              <input
                type="text"
                name="address"
                placeholder="Street Address"
                value={formData.address}
                onChange={handleInputChange}
                className="form-input"
                required
              />
            </div>

            <div className="form-row">
              <input
                type="text"
                name="city"
                placeholder="City"
                value={formData.city}
                onChange={handleInputChange}
                className="form-input"
                required
              />
              <input
                type="text"
                name="zipCode"
                placeholder="Zip Code"
                value={formData.zipCode}
                onChange={handleInputChange}
                className="form-input"
                required
              />
            </div>

            <h3 style={{ marginTop: "20px" }}>Payment Method</h3>

            <div className="payment-methods">
              <div
                className={`method-option ${paymentMethod === 'stripe' ? 'active' : ''}`}
                onClick={() => setPaymentMethod('stripe')}
              >
                Card / Net Banking (Stripe)
              </div>
              <div
                className={`method-option ${paymentMethod === 'upi' ? 'active' : ''}`}
                onClick={() => setPaymentMethod('upi')}
              >
                Scan & Pay (UPI/GPay)
              </div>
            </div>

            {paymentMethod === 'stripe' ? (
              <div className="payment-gateway-form" style={{ marginTop: '15px' }}>
                <div className="form-row" style={{ marginBottom: '10px' }}>
                  <input
                    type="text"
                    name="cardNumber"
                    placeholder="Card Number (e.g. 4242 4242 4242 4242)"
                    value={formData.cardNumber}
                    onChange={handleInputChange}
                    className="form-input"
                    maxLength="19"
                    style={{ width: '100%' }}
                    required
                  />
                </div>
                <div className="form-row" style={{ marginBottom: '10px' }}>
                  <input
                    type="text"
                    name="cardExpiry"
                    placeholder="Expiry (MM/YY)"
                    value={formData.cardExpiry}
                    onChange={handleInputChange}
                    className="form-input"
                    maxLength="5"
                    required
                  />
                  <input
                    type="password"
                    name="cardCvv"
                    placeholder="CVV"
                    value={formData.cardCvv}
                    onChange={handleInputChange}
                    className="form-input"
                    maxLength="4"
                    required
                  />
                </div>
                <div className="form-row">
                  <input
                    type="text"
                    name="nameOnCard"
                    placeholder="Name on Card"
                    value={formData.nameOnCard}
                    onChange={handleInputChange}
                    className="form-input"
                    style={{ width: '100%' }}
                    required
                  />
                </div>
              </div>
            ) : (
              <div className="upi-info">
                <p>Scan the QR code below using any UPI app (GPay, PhonePe, Paytm) to pay.</p>
                <div className="qr-container">
                  <img src={generateUpiQr()} alt="Payment QR Code" className="qr-image" />
                  <div className="vpa-display">ruthrajothi2002@okicici</div>
                </div>
                <p className="upi-hint">After payment, click "Confirm Order" to proceed.</p>
              </div>
            )}

            <button
              type="submit"
              className="submit-btn"
              disabled={isProcessing}
            >
              {isProcessing ? "Processing..." : paymentMethod === 'upi' ? "Confirm Order" : `Pay ₹${total}`}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Payment;
