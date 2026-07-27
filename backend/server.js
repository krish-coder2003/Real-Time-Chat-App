require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
const Message = require("./models/Message");
const User = require("./models/User");

const app = express();
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
}));
app.use(cookieParser());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch((err) => console.log("DB Error:", err));

app.use("/", require("./routes/auth"));
app.use("/", require("./routes/messages"));

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: process.env.CLIENT_URL || "http://localhost:5173",
        credentials: true
    }
});

// Helper function to parse cookies
const parseCookies = (cookieStr) => {
    if (!cookieStr) return {};
    return cookieStr.split(";").reduce((acc, c) => {
        const [key, val] = c.trim().split("=");
        if (key && val) {
            acc[key] = decodeURIComponent(val);
        }
        return acc;
    }, {});
};

io.use(async (socket, next) => {
    try {
        const cookieHeader = socket.request.headers.cookie;
        if (!cookieHeader) return next(new Error("Unauthorized"));

        const cookies = parseCookies(cookieHeader);
        const token = cookies.token;
        if (!token) return next(new Error("Unauthorized"));

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Verify token version to handle revocation (logout check)
        const user = await User.findById(decoded.id);
        if (!user || user.tokenVersion !== decoded.tokenVersion) {
            return next(new Error("Unauthorized"));
        }

        socket.user = decoded;
        next();
    } catch {
        next(new Error("Invalid token"));
    }
});

io.on("connection", (socket) => {
    console.log("Connected:", socket.user.name);

    socket.on("send-message", async (data) => {
        if (!data.text || data.text.trim() === "") return;

        // Socket message rate limiting (500ms throttle)
        const now = Date.now();
        if (socket.lastMessageTime && now - socket.lastMessageTime < 500) {
            socket.emit("error-message", { error: "Too many messages. Please slow down." });
            return;
        }
        socket.lastMessageTime = now;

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