import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useSocket } from "../hooks/useSocket";
import Message from "./Message";
import Sidebar from "./Sidebar";
import api from "../api/axios";
import "./ChatBox.css";

function ChatBox() {
    const [message, setMessage] = useState("");
    const [allUsers, setAllUsers] = useState([]);
    const [activeRoom, setActiveRoom] = useState("general");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [hasMore, setHasMore] = useState(true);
    const [isTypingLocal, setIsTypingLocal] = useState(false);
    
    const bottomRef = useRef(null);
    const typingTimeoutRef = useRef(null);
    const navigate = useNavigate();
    
    const username = localStorage.getItem("name");
    const currentUserId = localStorage.getItem("userId");
    
    const {
        messages,
        setMessages,
        sendMessage,
        onlineUsers,
        typingUsers,
        isConnected,
        joinRoom,
        sendTypingStatus,
        markAsRead
    } = useSocket();

    // Auth guard
    useEffect(() => {
        if (!username) navigate("/");
    }, [navigate, username]);

    // Fetch all users for DM list
    useEffect(() => {
        if (!username) return;
        api.get("/users")
            .then((res) => {
                setAllUsers(res.data);
            })
            .catch((err) => {
                console.error("Failed to load users", err);
            });
    }, [username]);

    // Manage room joining and load initial messages
    useEffect(() => {
        if (!username) return;
        setLoading(true);
        setError(null);
        joinRoom(activeRoom);

        api.get(`/messages?room=${activeRoom}&limit=20`)
            .then((res) => {
                setMessages(res.data);
                setHasMore(res.data.length === 20);
                setLoading(false);
                markAsRead(activeRoom);
            })
            .catch(() => {
                setError("Failed to load messages");
                setLoading(false);
            });
    }, [activeRoom, username]);

    // Mark as read when new messages arrive from others
    useEffect(() => {
        if (messages.length > 0) {
            const lastMsg = messages[messages.length - 1];
            if (
                lastMsg.room === activeRoom &&
                lastMsg.sender !== username &&
                (!lastMsg.readBy || !lastMsg.readBy.includes(currentUserId))
            ) {
                markAsRead(activeRoom);
            }
        }
    }, [messages, activeRoom, username, currentUserId]);

    // Auto scroll to bottom
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, typingUsers]);

    const handleSend = () => {
        if (message.trim() === "") return;
        
        // Clear typing status instantly on send
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        setIsTypingLocal(false);
        sendTypingStatus(activeRoom, false);

        sendMessage(message.trim(), activeRoom);
        setMessage("");
    };

    const handleLoadMore = () => {
        if (messages.length === 0) return;
        const cursor = messages[0]._id;
        
        api.get(`/messages?room=${activeRoom}&before=${cursor}&limit=20`)
            .then((res) => {
                setMessages((prev) => [...res.data, ...prev]);
                setHasMore(res.data.length === 20);
            })
            .catch((err) => {
                console.error("Failed to load older messages", err);
            });
    };

    const handleInputChange = (e) => {
        setMessage(e.target.value);

        if (!isTypingLocal) {
            setIsTypingLocal(true);
            sendTypingStatus(activeRoom, true);
        }

        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
            setIsTypingLocal(false);
            sendTypingStatus(activeRoom, false);
        }, 1500);
    };

    const handleLogout = () => {
        api.post("/logout")
            .finally(() => {
                localStorage.removeItem("name");
                localStorage.removeItem("userId");
                navigate("/");
            });
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") handleSend();
    };

    const getRoomDisplayName = () => {
        if (activeRoom.startsWith("dm_")) {
            const otherUserId = activeRoom
                .replace("dm_", "")
                .replace(currentUserId, "")
                .replace("_", "");
            const otherUser = allUsers.find((u) => u._id === otherUserId);
            return otherUser ? `DM with ${otherUser.name}` : "Direct Message";
        }
        return `# ${activeRoom}`;
    };

    return (
        <div className="chat-layout-wrapper">
            <Sidebar
                allUsers={allUsers}
                onlineUsers={onlineUsers}
                activeRoom={activeRoom}
                onSelectRoom={setActiveRoom}
            />
            <div className="chat-container">
                {!isConnected && (
                    <div className="reconnection-banner">
                        Reconnecting to server...
                    </div>
                )}
                
                <div className="chat-header">
                    {getRoomDisplayName()}
                </div>

                <div className="chat-messages">
                    {hasMore && (
                        <button className="load-more-btn" onClick={handleLoadMore}>
                            Load Older Messages
                        </button>
                    )}
                    
                    {loading ? (
                        <p style={{ textAlign: "center", padding: "20px" }}>Loading messages...</p>
                    ) : error ? (
                        <p style={{ textAlign: "center", padding: "20px", color: "red" }}>{error}</p>
                    ) : (
                        messages.map((msg, index) => (
                            <Message
                                key={msg._id || index}
                                text={msg.text}
                                sender={msg.sender}
                                time={msg.time}
                                readBy={msg.readBy}
                            />
                        ))
                    )}
                    
                    {typingUsers.length > 0 && (
                        <div className="typing-indicator-wrapper">
                            <span className="typing-text">
                                {typingUsers.map((u) => u.user).join(", ")}{" "}
                                {typingUsers.length === 1 ? "is" : "are"} typing...
                            </span>
                        </div>
                    )}
                    
                    <div ref={bottomRef} />
                </div>

                <div className="chat-input-area">
                    <input
                        className="chat-input"
                        type="text"
                        placeholder="Type message..."
                        value={message}
                        onChange={handleInputChange}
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