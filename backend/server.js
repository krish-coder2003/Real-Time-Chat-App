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
app.use("/", require("./routes/users"));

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

const onlineUsers = new Map(); // userId -> { name, sockets: Set }

const getOnlineList = () => {
    return Array.from(onlineUsers.entries()).map(([id, data]) => ({
        id,
        name: data.name
    }));
};

io.on("connection", (socket) => {
    console.log("Connected:", socket.user.name);

    const userId = socket.user.id;
    const userName = socket.user.name;

    if (!onlineUsers.has(userId)) {
        onlineUsers.set(userId, { name: userName, sockets: new Set() });
    }
    onlineUsers.get(userId).sockets.add(socket.id);

    // Broadcast the updated online users list globally
    io.emit("online-users", getOnlineList());

    // Join Room Event
    socket.on("join-room", ({ room }) => {
        if (socket.currentRoom) {
            socket.leave(socket.currentRoom);
        }
        socket.join(room);
        socket.currentRoom = room;
        console.log(`User ${userName} joined room: ${room}`);
    });

    // Send Message Event (Scoped to Room)
    socket.on("send-message", async (data) => {
        const { text, room } = data;
        if (!text || text.trim() === "" || !room) return;

        // Socket message rate limiting (500ms throttle)
        const now = Date.now();
        if (socket.lastMessageTime && now - socket.lastMessageTime < 500) {
            socket.emit("error-message", { error: "Too many messages. Please slow down." });
            return;
        }
        socket.lastMessageTime = now;

        try {
            const newMessage = new Message({
                text: text.trim(),
                sender: userName,
                room,
                time: new Date(),
                readBy: [userId] // Sender has read it
            });
            await newMessage.save();
            io.to(room).emit("receive-message", newMessage);
        } catch (err) {
            console.log("Error saving message:", err);
        }
    });

    // Typing Indicator Event
    socket.on("typing", ({ room, isTyping }) => {
        if (!room) return;
        socket.to(room).emit("user-typing", {
            userId,
            user: userName,
            isTyping
        });
    });

    // Read Receipts Event
    socket.on("read-messages", async ({ room }) => {
        if (!room) return;
        try {
            // Add current user to readBy array for all messages in the room
            await Message.updateMany(
                { room, readBy: { $ne: userId } },
                { $addToSet: { readBy: userId } }
            );
            // Broadcast read receipts event
            io.to(room).emit("messages-read", { room, userId });
        } catch (err) {
            console.log("Error marking messages as read:", err);
        }
    });

    socket.on("disconnect", () => {
        console.log("Disconnected:", socket.user.name);
        if (onlineUsers.has(userId)) {
            const userObj = onlineUsers.get(userId);
            userObj.sockets.delete(socket.id);
            if (userObj.sockets.size === 0) {
                onlineUsers.delete(userId);
            }
        }
        io.emit("online-users", getOnlineList());
    });
});

server.listen(process.env.PORT || 5000, () => {
    console.log("Server running on port 5000");
});