import { useState } from "react";
import Login from "./Components/login/login.jsx";
import Signup from "./Components/login/Signup.jsx";
import Home from "./Components/Home/Home";
import { CartProvider } from "./Components/Cart/CartContext";
import "./App.css";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [currentView, setCurrentView] = useState("login"); // 'login' | 'signup' | 'home'

  const handleLogin = (userData) => {
    setIsLoggedIn(true);
    setUser(userData);
    setCurrentView("home");
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUser(null);
    setCurrentView("login");
  };

  const renderView = () => {
    if (isLoggedIn) {
      return <Home user={user} onLogout={handleLogout} />;
    }

    if (currentView === "signup") {
      return (
        <Signup
          onBackToLogin={() => setCurrentView("login")}
          onRegisterSuccess={() => setCurrentView("login")}
        />
      );
    }

    return (
      <Login
        onLogin={handleLogin}
        onGoToSignup={() => setCurrentView("signup")}
      />
    );
  };

  return (
    <CartProvider>
      <div className="app">
        {renderView()}
      </div>
    </CartProvider>
  );
}

export default App;
