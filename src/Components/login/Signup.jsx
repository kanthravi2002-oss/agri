import React, { useState } from "react";
import axios from "axios";
import "./login.css"; // Reuse login styles
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function Signup({ onBackToLogin, onRegisterSuccess }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();
        if (!username || !password || !name) {
            toast.error("Please fill in all fields");
            return;
        }

        setIsLoading(true);
        try {
            await axios.post("http://localhost:5001/api/auth/register", {
                name,
                password,
                loginType: "username",
                username,
                email: username.includes("@") ? username : null,
                phone: /^\d+$/.test(username) ? username : null,
            });

            toast.success("Registration successful! Please login.");
            setTimeout(() => {
                onRegisterSuccess();
            }, 2000);
        } catch (error) {
            if (error.response?.data?.error === "DATABASE_OFFLINE") {
                toast.error("Database is offline. Please ask the owner to check the Cloud Connection settings.", {
                    autoClose: 10000
                });
            } else {
                toast.error(error.response?.data?.message || "Registration failed");
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-wrapper">
            <ToastContainer position="top-right" autoClose={3000} />
            <div className="login-container">
                <div className="login-left">
                    <div className="left-content">
                        <h1 className="brand-title">AgriSales</h1>
                        <p className="brand-subtitle">Create Account</p>
                        <p className="brand-tagline">Join our AI-Powered Agriculture Platform</p>
                    </div>
                </div>

                <div className="login-right">
                    <div className="form-container">
                        <form onSubmit={handleRegister}>
                            <div className="form-group">
                                <input
                                    type="text"
                                    placeholder="Full Name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="form-input"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <input
                                    type="text"
                                    placeholder="Email, Phone, or Username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="form-input"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <input
                                    type="password"
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="form-input"
                                    required
                                />
                            </div>

                            <button type="submit" className="login-button" disabled={isLoading}>
                                {isLoading ? "Signing up..." : "Register"}
                            </button>
                        </form>

                        <div className="divider">OR</div>

                        <button className="signup-link" onClick={onBackToLogin}>
                            Already have an account? Login here
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Signup;
