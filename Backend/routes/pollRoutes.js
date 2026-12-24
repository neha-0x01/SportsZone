
const express = require("express");
const router = express.Router();

const Poll = require("../models/Poll");
const authMiddleware = require("../middleware/authMiddleware");

// 1. Create Poll (Admin Only)
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { question, options, pollDate } = req.body;

        if (
            typeof question !== "string" ||
            !question.trim() ||
            !Array.isArray(options) ||
            options.length < 2 ||
            !pollDate ||
            isNaN(Date.parse(pollDate))
        ) {
            return res.status(400).json({
                success: false,
                message: "Question, at least 2 options and valid poll date are required."
            });
        }

        const cleanedOptions = options
            .filter(option => typeof option === "string")
            .map(option => option.trim())
            .filter(option => option.length > 0)
            .map(text => ({ text, votes: 0 }));

        if (cleanedOptions.length < 2) {
            return res.status(400).json({
                success: false,
                message: "Please provide at least 2 valid options."
            });
        }

        const poll = await Poll.create({
            question: question.trim(),
            options: cleanedOptions,
            pollDate: new Date(pollDate)
        });

        res.status(201).json({
            success: true,
            message: "Poll created successfully!",
            data: poll
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// 2. Get All Polls (Public)
router.get("/", async (req, res) => {
    try {
        const polls = await Poll.find().sort({ createdAt: -1 });

        res.json({
            success: true,
            data: polls
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// 3. Vote in Poll (Public)
router.post("/:pollId/vote", async (req, res) => {
    try {
        const { optionId, voterId } = req.body;

        if (
            typeof voterId !== "string" ||
            !/^[a-f0-9-]{36}$/i.test(voterId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid voter ID is required."
            });
        }

        const poll = await Poll.findById(req.params.pollId);

        if (!poll || !poll.isActive) {
            return res.status(404).json({
                success: false,
                message: "Poll not found or inactive."
            });
        }

        if (poll.voters.includes(voterId)) {
            return res.status(409).json({
                success: false,
                message: "You have already voted in this poll."
            });
        }

        const option = poll.options.id(optionId);

        if (!option) {
            return res.status(400).json({
                success: false,
                message: "Invalid voting option."
            });
        }

        poll.voters.push(voterId);
        option.votes += 1;

        await poll.save();

        res.json({
            success: true,
            message: "Vote submitted successfully!",
            data: poll
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// 4. Delete Poll (Admin Only)
router.delete("/:pollId", authMiddleware, async (req, res) => {
    try {
        const poll = await Poll.findByIdAndDelete(req.params.pollId);

        if (!poll) {
            return res.status(404).json({
                success: false,
                message: "Poll not found."
            });
        }

        res.json({
            success: true,
            message: "Poll deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
