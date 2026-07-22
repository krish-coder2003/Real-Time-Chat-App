import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Login.css";
function Login() {

  // States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  // Login Function
  const handleLogin = async () => {
    setError("");
    try {
      const res = await fetch("http://localhost:5000/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          password
        })
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error);
        return;
      }

      // Save token
      localStorage.setItem("token", data.token);

      // Save user name
      localStorage.setItem("name", data.name);

      localStorage.setItem("userId", data.id);

      // Navigate to chat page
      navigate("/chat");

    } catch (err) {
      setError("Something went wrong. Try again.");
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
      />

      <input
        className="login-input"
        type="password"
        placeholder="Enter Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      {error && (
        <p className="error-text">
          {error}
        </p>
      )}

      <button
        className="login-btn"
        onClick={handleLogin}
      >
        Login
      </button>

      <Link
        className="register-link"
        to="/register"
      >
        Don't have an account? Register
      </Link>

    </div>

  </div>
);
}

export default Login;