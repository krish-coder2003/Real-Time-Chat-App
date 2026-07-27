const mongoose = require("mongoose");

const MessageSchema = new mongoose.Schema({
    text: { type: String, required: true, maxlength: 1000 },
    sender: { type: String, required: true },
    time: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model("Message", MessageSchema);