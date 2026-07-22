import "./Sidebar.css";
function Sidebar() {

  const users = [
    "Krishna",
    "Rahul",
    "Aman",
    "Rohit"
  ];

  return (
  <div className="sidebar">

    <h2 className="sidebar-title">
      Online Users
    </h2>

    {
      users.map((user, index) => (
        <div
          key={index}
          className="user-item"
        >
          <span className="online-indicator"></span>
          {user}
        </div>
      ))
    }

  </div>
);
}

export default Sidebar;