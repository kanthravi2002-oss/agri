import React, { useState, useEffect } from "react";
import "./AIAssistant.css";
import ReactMarkdown from 'react-markdown';

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5001";

function AIAssistant({ onClose, initialQuery }) {
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! I'm AgriBot, your AI agriculture assistant. How can I help you today? 🌾",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (initialQuery) {
      runQuery(initialQuery);
    }
  }, [initialQuery]);

  const runQuery = async (queryText) => {
    if (!queryText.trim()) return;

    setMessages((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        text: queryText,
        sender: "user",
        timestamp: new Date(),
      },
    ]);
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: queryText })
      });

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        {
          id: prev.length + 1,
          text: data.response || data.error || "I am processing your request. Please try again in a moment.",
          sender: "bot",
          timestamp: new Date(),
        },
      ]);
    } catch (error) {
      console.error("AI fetch error:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          text: "Sorry, I am offline right now. Please try again later.",
          sender: "bot",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const currentInput = input;
    setInput("");
    await runQuery(currentInput);
  };

  return (
    <div className="ai-assistant-container">
      <div className="ai-chat-panel">
        {/* Header */}
        <div className="ai-header">
          <div className="ai-title">
            <span className="ai-icon">🤖</span>
            <h3>AgriBot Assistant</h3>
          </div>
          <button className="ai-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        {/* Messages Container */}
        <div className="ai-messages">
          {messages.map((message) => (
            <div key={message.id} className={`message ${message.sender}`}>
              <div className="message-content markdown-body">
                <ReactMarkdown>{message.text}</ReactMarkdown>
              </div>
              <span className="message-time">
                {message.timestamp.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          ))}
          {isLoading && (
            <div className="message bot">
              <div className="message-content typing">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          )}
        </div>

        {/* Input Form */}
        <form className="ai-input-form" onSubmit={handleSendMessage}>
          <input
            type="text"
            placeholder="Ask about crops, prices, weather, diseases..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="ai-input"
            disabled={isLoading}
          />
          <button type="submit" className="ai-send-btn" disabled={isLoading}>
            Send
          </button>
        </form>

        {/* Quick Suggestions */}
        <div className="ai-suggestions">
          <p>Quick suggestions:</p>
          <div className="suggestion-buttons">
            <button
              onClick={() => {
                setInput("What crops should I grow?");
              }}
              className="suggestion-btn"
            >
              🌱 Crop Selection
            </button>
            <button
              onClick={() => {
                setInput("What are current market prices?");
              }}
              className="suggestion-btn"
            >
              📊 Market Prices
            </button>
            <button
              onClick={() => {
                setInput("How to prevent crop diseases?");
              }}
              className="suggestion-btn"
            >
              🛡️ Disease Prevention
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AIAssistant;
