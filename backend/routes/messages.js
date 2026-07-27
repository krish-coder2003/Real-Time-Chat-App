const express = require("express");
const router = express.Router();
const Message = require("../models/Message");
const auth = require("../middleware/auth");

router.get("/messages", auth, async (req, res) => {
    try {
        const { room, limit = 20, before } = req.query;
        if (!room) {
            return res.status(400).json({ error: "Room parameter is required" });
        }

        const query = { room };
        if (before) {
            query._id = { $lt: before };
        }

        // Fetch latest messages in descending order (newest first)
        const messages = await Message.find(query)
            .sort({ _id: -1 })
            .limit(parseInt(limit, 10));

        // Return them reversed back to chronological order (oldest first)
        res.json(messages.reverse());
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch messages" });
    }
});

module.exports = router;