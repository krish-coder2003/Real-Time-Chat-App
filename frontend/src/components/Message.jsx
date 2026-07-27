import "./Message.css";
function Message({ text, sender, time, readBy = [] }) {

  const isMyMessage =
    sender === localStorage.getItem("name");

  const formattedTime = time ? new Date(time).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  }) : "";

  return (

    <div
      className={`message-row ${
        isMyMessage
          ? "my-message-row"
          : "other-message-row"
      }`}
    >

      <div
        className={`message-bubble ${
          isMyMessage
            ? "my-message"
            : "other-message"
        }`}
      >

        <div className="message-sender">
          {sender}
        </div>

        <div className="message-text">
          {text}
        </div>

        <div className="message-time">
          {formattedTime}
          {isMyMessage && (
            <span className={`message-status ${readBy.length > 1 ? "read" : "sent"}`}>
              {readBy.length > 1 ? " ✓✓" : " ✓"}
            </span>
          )}
        </div>

      </div>

    </div>

  );
}

export default Message;