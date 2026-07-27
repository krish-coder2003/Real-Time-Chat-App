import { useState, useEffect } from "react";
import { io } from "socket.io-client";

const socket = io(import.meta.env.VITE_API_URL || "http://localhost:5000", {
    autoConnect: false,
    withCredentials: true
});

export function useSocket() {
    const [messages, setMessages] = useState([]);
    const [onlineUsers, setOnlineUsers] = useState([]);
    const [typingUsers, setTypingUsers] = useState([]);
    const [isConnected, setIsConnected] = useState(socket.connected);

    useEffect(() => {
        const username = localStorage.getItem("name");
        if (username) {
            socket.connect();
        }

        const handleConnect = () => {
            setIsConnected(true);
            const currentRoom = sessionStorage.getItem("currentRoom") || "general";
            socket.emit("join-room", { room: currentRoom });
        };

        const handleDisconnect = () => {
            setIsConnected(false);
            setTypingUsers([]); // Clear typing indicators on disconnect
        };

        socket.on("connect", handleConnect);
        socket.on("disconnect", handleDisconnect);

        socket.on("receive-message", (data) => {
            setMessages((prev) => [...prev, data]);
        });

        socket.on("online-users", (users) => {
            setOnlineUsers(users);
        });

        socket.on("user-typing", ({ userId, user, isTyping }) => {
            setTypingUsers((prev) => {
                if (isTyping) {
                    if (prev.some((u) => u.userId === userId)) return prev;
                    return [...prev, { userId, user }];
                } else {
                    return prev.filter((u) => u.userId !== userId);
                }
            });
        });

        socket.on("messages-read", ({ userId }) => {
            setMessages((prev) =>
                prev.map((msg) => {
                    if (msg.readBy && !msg.readBy.includes(userId)) {
                        return { ...msg, readBy: [...msg.readBy, userId] };
                    }
                    return msg;
                })
            );
        });

        socket.on("error-message", (data) => {
            alert(data.error || "A socket error occurred");
        });

        return () => {
            socket.off("connect", handleConnect);
            socket.off("disconnect", handleDisconnect);
            socket.off("receive-message");
            socket.off("online-users");
            socket.off("user-typing");
            socket.off("messages-read");
            socket.off("error-message");
            socket.disconnect();
        };
    }, []);

    const sendMessage = (text, room) => {
        if (socket.connected) {
            socket.emit("send-message", { text, room });
        } else {
            console.warn("Socket not connected. Message not sent.");
        }
    };

    const joinRoom = (room) => {
        sessionStorage.setItem("currentRoom", room);
        if (socket.connected) {
            socket.emit("join-room", { room });
        }
        setTypingUsers([]); // Reset typing indicators when switching rooms
    };

    const sendTypingStatus = (room, isTyping) => {
        if (socket.connected) {
            socket.emit("typing", { room, isTyping });
        }
    };

    const markAsRead = (room) => {
        if (socket.connected) {
            socket.emit("read-messages", { room });
        }
    };

    return {
        messages,
        setMessages,
        sendMessage,
        onlineUsers,
        typingUsers,
        isConnected,
        joinRoom,
        sendTypingStatus,
        markAsRead
    };
}