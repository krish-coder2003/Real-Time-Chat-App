import "./Navbar.css";
function Navbar({ title }) {
  return (
    <div className="navbar">

      <div className="navbar-title">
        {title}
      </div>

      <div className="navbar-status">
        <span className="status-dot"></span>
        Connected
      </div>

    </div>
  );
}

export default Navbar;