import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import "./Login.css";

function Login() {

  // States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Login Function
  const handleLogin = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/login", { email, password });

      const data = res.data;

      // Save user name and ID (no token stored here since it's in httpOnly cookie)
      localStorage.setItem("name", data.name);
      localStorage.setItem("userId", data.id);

      // Navigate to chat page
      navigate("/chat");

    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
  <div className="login-container">

    <div className="login-card">

      <h2 className="login-title">
        Welcome Back 👋
      </h2>

      <input
        className="login-input"
        type="email"
        placeholder="Enter Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={loading}
      />

      <input
        className="login-input"
        type="password"
        placeholder="Enter Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        disabled={loading}
      />

      {error && (
        <p className="error-text">
          {error}
        </p>
      )}

      <button
        className="login-btn"
        onClick={handleLogin}
        disabled={loading}
      >
        {loading ? "Logging in..." : "Login"}
      </button>

      <Link
        className="register-link"
        to="/register"
        style={{ pointerEvents: loading ? 'none' : 'auto', opacity: loading ? 0.6 : 1 }}
      >
        Don't have an account? Register
      </Link>

    </div>

  </div>
);
}

export default Login;