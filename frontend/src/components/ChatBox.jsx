import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useSocket } from "../hooks/useSocket";
import Message from "./Message";
import Sidebar from "./Sidebar";
import api from "../api/axios";
import "./ChatBox.css";

function ChatBox() {
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const bottomRef = useRef(null);
    const navigate = useNavigate();
    const username = localStorage.getItem("name");
    const { messages, setMessages, sendMessage, onlineUsers } = useSocket();

    // Auth guard
    useEffect(() => {
        const username = localStorage.getItem("name");
        if (!username) navigate("/");
    }, [navigate]);

    // Load old messages
    useEffect(() => {
    api.get("/messages")
        .then((res) => {
            setMessages(res.data);
            setLoading(false);
        })
        .catch(() => {
            setError("Failed to load messages");
            setLoading(false);
        });
}, [setMessages]);

    // Auto scroll
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSend = () => {
        if (message.trim() === "") return;
        sendMessage(message.trim());
        setMessage("");
    };

    const handleLogout = async () => {
        try {
            await api.post("/logout");
        } catch (err) {
            console.error("Logout request failed", err);
        }
        localStorage.removeItem("name");
        localStorage.removeItem("userId");
        navigate("/");
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") handleSend();
    };

    if (loading) return <p>Loading messages...</p>;
    if (error) return <p>{error}</p>;

    return (
        <div className="chat-layout-wrapper">
            <Sidebar users={onlineUsers} />
            <div className="chat-container">
               <div className="chat-messages">
                  <div className="chat-header">
                        Real Time Chat
                </div>
                    {messages.map((msg, index) => (
                        <Message
                            key={msg._id || index}
                            text={msg.text}
                            sender={msg.sender}
                            time={msg.time}
                            isOwn={msg.sender === username}
                        />
                    ))}
                    <div ref={bottomRef} />
                </div>

                <div className="chat-input-area">
                    <input
                        className="chat-input"
                        type="text"
                        placeholder="Type message..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyDown={handleKeyDown}
                        style={{ flex: 1, padding: "10px" }}
                    />
                   <button className="send-btn" onClick={handleSend}>Send</button>
                </div>
                <button className="logout-btn" onClick={handleLogout}>Logout</button>
            </div>
        </div>
    );
}

export default ChatBox;