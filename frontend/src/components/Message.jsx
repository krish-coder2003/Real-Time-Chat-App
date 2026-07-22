import "./Message.css";
function Message({ text, sender, time }) {

  const isMyMessage =
    sender === localStorage.getItem("name");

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
          {time}
        </div>

      </div>

    </div>

  );
}

export default Message;