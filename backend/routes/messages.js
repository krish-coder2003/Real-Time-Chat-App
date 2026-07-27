const express = require("express");
const router = express.Router();
const Message = require("../models/Message");
const auth = require("../middleware/auth");

router.get("/messages", auth, async (req, res) => {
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