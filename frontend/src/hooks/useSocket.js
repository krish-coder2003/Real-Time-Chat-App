import { useState, useEffect } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000", {
    autoConnect: false
});

export function useSocket() {
    const [messages, setMessages] = useState([]);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            socket.auth = { token };
            socket.connect();
        }

        socket.on("receive-message", (data) => {
            setMessages((prev) => [...prev, data]);
        });

        return () => {
            socket.off("receive-message");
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