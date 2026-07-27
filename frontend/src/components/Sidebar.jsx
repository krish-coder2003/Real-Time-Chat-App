import "./Sidebar.css";

function Sidebar({ allUsers = [], onlineUsers = [], activeRoom, onSelectRoom }) {
  const currentUserId = localStorage.getItem("userId");

  const channels = [
    { id: "general", name: "# general" },
    { id: "random", name: "# random" }
  ];

  const getDMId = (userId1, userId2) => {
    const ids = [userId1, userId2].sort();
    return `dm_${ids[0]}_${ids[1]}`;
  };

  const isOnline = (otherUserId) => {
    return onlineUsers.some((u) => u.id === otherUserId);
  };

  return (
    <div className="sidebar">
      <h2 className="sidebar-title">Real-Time Chat</h2>

      <div className="sidebar-section">
        <h3 className="section-title">Channels</h3>
        {channels.map((ch) => (
          <div
            key={ch.id}
            className={`sidebar-item ${activeRoom === ch.id ? "active-item" : ""}`}
            onClick={() => onSelectRoom(ch.id)}
          >
            {ch.name}
          </div>
        ))}
      </div>

      <div className="sidebar-section" style={{ marginTop: "20px" }}>
        <h3 className="section-title">Direct Messages</h3>
        {allUsers.map((u) => {
          const roomID = getDMId(currentUserId, u._id);
          const online = isOnline(u._id);
          return (
            <div
              key={u._id}
              className={`sidebar-item ${activeRoom === roomID ? "active-item" : ""}`}
              onClick={() => onSelectRoom(roomID)}
            >
              <span className={`status-dot ${online ? "online" : "offline"}`}></span>
              {u.name}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Sidebar;