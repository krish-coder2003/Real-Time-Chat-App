import "./Sidebar.css";
function Sidebar({ users = [] }) {
  return (
  <div className="sidebar">

    <h2 className="sidebar-title">
      Online Users
    </h2>

    {
      users.map((user, index) => (
        <div
          key={user.id || index}
          className="user-item"
        >
          <span className="online-indicator"></span>
          {user.name}
        </div>
      ))
    }

  </div>
);
}

export default Sidebar;