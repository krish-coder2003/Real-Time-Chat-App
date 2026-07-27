const express = require("express");
const router = express.Router();
const User = require("../models/User");
const auth = require("../middleware/auth");

router.get("/users", auth, async (req, res) => {
    try {
        // Fetch all users except the currently logged-in user
        const users = await User.find({ _id: { $ne: req.user.id } })
            .select("name _id")
            .sort({ name: 1 });
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch users" });
    }
});

module.exports = router;
