import { useState, useEffect } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000", {
    auth: { token: localStorage.getItem("token") }
});

export function useSocket() {
    const [messages, setMessages] = useState([]);

    useEffect(() => {
        socket.on("receive-message", (data) => {
            setMessages((prev) => [...prev, data]);
        });
        return () => socket.off("receive-message");
    }, []);

    const sendMessage = (text) => {
        socket.emit("send-message", { text });
    };

    return { messages, setMessages, sendMessage };
}