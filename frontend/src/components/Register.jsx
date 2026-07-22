import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Register.css";
function Register() {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleRegister = async () => {

    try {

      const res = await fetch("http://localhost:5000/register", {

        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          name,
          email,
          password
        })

      });

      const data = await res.json();

      console.log(data);

      navigate("/");

    } catch (err) {

      console.log(err);

    }

  };

 return (
  <div className="register-container">

    <div className="register-card">

      <h2 className="register-title">
        Create Account 🚀
      </h2>

      <input
        className="register-input"
        type="text"
        placeholder="Enter Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <input
        className="register-input"
        type="email"
        placeholder="Enter Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        className="register-input"
        type="password"
        placeholder="Enter Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <button
        className="register-btn"
        onClick={handleRegister}
      >
        Register
      </button>

      <Link
        className="login-link"
        to="/"
      >
        Already have an account? Login
      </Link>

    </div>

  </div>
);
}

export default Register;