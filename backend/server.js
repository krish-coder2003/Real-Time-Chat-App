require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const Message = require("./models/Message");

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch((err) => console.log("DB Error:", err));

app.use("/", require("./routes/auth"));
app.use("/", require("./routes/messages"));

const server = http.createServer(app);

const io = new Server(server, {
    cors: { origin: "http://localhost:5173" }
});

io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error("Unauthorized"));
    try {
        socket.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch {
        next(new Error("Invalid token"));
    }
});

io.on("connection", (socket) => {
    console.log("Connected:", socket.user.name);

    socket.on("send-message", async (data) => {
        if (!data.text || data.text.trim() === "") return;
        try {
            const newMessage = new Message({
                text: data.text.trim(),
                sender: socket.user.name,
                time: new Date().toLocaleTimeString()
            });
            await newMessage.save();
            io.emit("receive-message", newMessage);
        } catch (err) {
            console.log("Error saving message:", err);
        }
    });

    socket.on("disconnect", () => {
        console.log("Disconnected:", socket.user.name);
    });
});

server.listen(process.env.PORT || 5000, () => {
    console.log("Server running on port 5000");
});