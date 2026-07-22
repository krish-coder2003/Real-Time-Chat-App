const mongoose = require("mongoose");

const MessageSchema = new mongoose.Schema({
    text: { type: String, required: true, maxlength: 1000 },
    sender: { type: String, required: true },
    room: { type: String, default: "global" },   // ← only this line is new
    time: String
}, { timestamps: true });

module.exports = mongoose.model("Message", MessageSchema);