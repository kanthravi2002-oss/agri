import React, { useState } from "react";
import axios from "axios";
import "./login.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function Login({ onLogin, onGoToSignup }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // ===== LOGIN =====
  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      const response = await axios.post(
        "http://localhost:5001/api/auth/login",
        { username, password }
      );

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("agri_user", JSON.stringify(response.data.user)); // Store for comments
      onLogin(response.data.user);
      alert("Login successful!");
    } catch (error) {
      if (error.response?.data?.error === "DATABASE_OFFLINE") {
        toast.error("Database is offline. Please check your cloud connection.", {
          autoClose: 10000
        });
      } else {
        toast.error(error.response?.data?.message || "Login failed");
      }
    }
  };

  return (
    <div className="login-wrapper">
      <ToastContainer position="top-right" autoClose={3000} />

      <div className="login-container">
        {/* Left Section */}
        <div className="login-left">
          <div className="left-content">
            <h1 className="brand-title">AgriSales</h1>
            <p className="brand-subtitle">Login</p>
            <p className="brand-tagline">AI-Powered Agriculture Sales Platform</p>
          </div>
        </div>

        {/* Right Section */}
        <div className="login-right">
          <div className="form-container">
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <input
                  type="text"
                  placeholder="Email, Phone, or Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <input
                  type="password"
                  placeholder="Enter Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="form-input"
                />
              </div>

              <button type="submit" className="login-button">
                Login
              </button>
            </form>

            <div className="divider">OR</div>

            <button className="signup-link" onClick={onGoToSignup}>
              New to AgriSales? Create an account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
