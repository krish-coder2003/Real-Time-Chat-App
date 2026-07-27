import React from "react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: "40px",
          textAlign: "center",
          fontFamily: "Segoe UI, sans-serif",
          background: "#ffffff",
          borderRadius: "15px",
          boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)",
          maxWidth: "500px",
          margin: "50px auto"
        }}>
          <h2 style={{ color: "#ef4444", marginBottom: "15px" }}>Something went wrong.</h2>
          <p style={{
            color: "#4b5563",
            background: "#f3f4f6",
            padding: "15px",
            borderRadius: "8px",
            fontFamily: "monospace",
            fontSize: "14px",
            overflowX: "auto"
          }}>
            {this.state.error?.toString()}
          </p>
          <button 
            onClick={() => window.location.reload()} 
            style={{
              padding: "12px 24px",
              background: "#2563eb",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              marginTop: "20px",
              fontWeight: "bold",
              transition: "background 0.3s"
            }}
            onMouseOver={(e) => e.target.style.background = "#1d4ed8"}
            onMouseOut={(e) => e.target.style.background = "#2563eb"}
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
