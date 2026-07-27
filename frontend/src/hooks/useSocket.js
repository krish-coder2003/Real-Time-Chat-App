import { useState, useEffect } from "react";
import { io } from "socket.io-client";

const socket = io(import.meta.env.VITE_BACKEND_URL || "http://localhost:5000", {
    autoConnect: false,
    withCredentials: true
});

export function useSocket() {
    const [messages, setMessages] = useState([]);

    useEffect(() => {
        const username = localStorage.getItem("name");
        if (username) {
            socket.connect();
        }

        socket.on("receive-message", (data) => {
            setMessages((prev) => [...prev, data]);
        });

        socket.on("error-message", (data) => {
            alert(data.error || "A socket error occurred");
        });

        return () => {
            socket.off("receive-message");
            socket.off("error-message");
            socket.disconnect();
        };
    }, []);

    const sendMessage = (text) => {
        if (socket.connected) {
            socket.emit("send-message", { text });
        } else {
            console.warn("Socket not connected. Message not sent.");
        }
    };

    return { messages, setMessages, sendMessage };
}