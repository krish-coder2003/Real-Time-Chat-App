const express = require("express");
const router = express.Router();
const Message = require("../models/Message");

router.get("/messages", async (req, res) => {
    try {
        const messages = await Message.find()
            .sort({ _id: 1 })
            .limit(50);
        res.json(messages);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch messages" });
    }
});

module.exports = router;