


const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Match = require("../models/Match");
const Comment = require("../models/Comment");
const Question = require("../models/Question");
const authMiddleware = require("../middleware/authMiddleware");

// ADMIN: GET ALL COMMENTS AND QUESTIONS

router.get("/admin/all", authMiddleware, async (req, res) => {
    try {
        const comments = await Comment.find()
            .populate("matchId")
            .sort({ createdAt: -1 });

        const questions = await Question.find()
            .populate("matchId")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            comments,
            questions
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// ADMIN: REPLY TO COMMENT

router.post("/admin/comments/:commentId/reply", authMiddleware, async (req, res) => {
    try {
        const { commentId } = req.params;
        const { reply } = req.body;

        if (!mongoose.Types.ObjectId.isValid(commentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid comment ID"
            });
        }

        if (typeof reply !== "string" || !reply.trim()) {
            return res.status(400).json({
                success: false,
                message: "Reply is required"
            });
        }

        const comment = await Comment.findById(commentId);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found"
            });
        }

        comment.adminReply = reply.trim().slice(0, 1000);
        comment.repliedAt = new Date();

        await comment.save();

        res.json({
            success: true,
            message: "Reply added successfully",
            data: comment
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// ADMIN: ANSWER QUESTION

router.post("/admin/questions/:questionId/answer", authMiddleware, async (req, res) => {
    try {
        const { questionId } = req.params;
        const { answer } = req.body;

        if (!mongoose.Types.ObjectId.isValid(questionId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid question ID"
            });
        }

        if (typeof answer !== "string" || !answer.trim()) {
            return res.status(400).json({
                success: false,
                message: "Answer is required"
            });
        }

        const question = await Question.findById(questionId);

        if (!question) {
            return res.status(404).json({
                success: false,
                message: "Question not found"
            });
        }

        question.answers.push({
            name: "Admin",
            answer: answer.trim().slice(0, 1000),
            adminId: req.adminId
        });

        await question.save();

        res.json({
            success: true,
            message: "Answer added successfully",
            data: question
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ADMIN: DELETE COMMENT

router.delete("/admin/comments/:commentId", authMiddleware, async (req, res) => {
    try {
        const { commentId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(commentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid comment ID"
            });
        }

        const comment = await Comment.findByIdAndDelete(commentId);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found"
            });
        }

        res.json({
            success: true,
            message: "Comment deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});



// ADMIN: DELETE QUESTION

router.delete("/admin/questions/:questionId", authMiddleware, async (req, res) => {
    try {
        const { questionId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(questionId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid question ID"
            });
        }

        const question = await Question.findByIdAndDelete(questionId);

        if (!question) {
            return res.status(404).json({
                success: false,
                message: "Question not found"
            });
        }

        res.json({
            success: true,
            message: "Question deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// =====================================
// PUBLIC: GET COMMENTS AND QUESTIONS
// FOR A MATCH
// =====================================
router.get("/:matchId", async (req, res) => {
    try {
        const { matchId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(matchId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid match ID"
            });
        }

        const match = await Match.findById(matchId);

        if (!match) {
            return res.status(404).json({
                success: false,
                message: "Match not found"
            });
        }

        const comments = await Comment.find({ matchId }).sort({ createdAt: -1 });
        const questions = await Question.find({ matchId }).sort({ createdAt: -1 });

        res.json({
            success: true,
            comments,
            questions
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// =====================================
// PUBLIC: ADD COMMENT WITHOUT LOGIN
// =====================================
router.post("/:matchId/comments", async (req, res) => {
    try {
        const { matchId } = req.params;
        const { name, comment } = req.body;

        if (!mongoose.Types.ObjectId.isValid(matchId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid match ID"
            });
        }

        const match = await Match.findById(matchId);

        if (!match) {
            return res.status(404).json({
                success: false,
                message: "Match not found"
            });
        }

        if (
            typeof name !== "string" ||
            typeof comment !== "string" ||
            !name.trim() ||
            !comment.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Name and comment are required"
            });
        }

        const newComment = await Comment.create({
            matchId,
            name: name.trim().slice(0, 50),
            comment: comment.trim().slice(0, 1000)
        });

        res.status(201).json({
            success: true,
            message: "Comment added successfully",
            data: newComment
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// =====================================
// PUBLIC: ASK QUESTION WITHOUT LOGIN
// =====================================
router.post("/:matchId/questions", async (req, res) => {
    try {
        const { matchId } = req.params;
        const { name, question } = req.body;

        if (!mongoose.Types.ObjectId.isValid(matchId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid match ID"
            });
        }

        const match = await Match.findById(matchId);

        if (!match) {
            return res.status(404).json({
                success: false,
                message: "Match not found"
            });
        }

        if (
            typeof name !== "string" ||
            typeof question !== "string" ||
            !name.trim() ||
            !question.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Name and question are required"
            });
        }

        const newQuestion = await Question.create({
            matchId,
            name: name.trim().slice(0, 50),
            question: question.trim().slice(0, 1000)
        });

        res.status(201).json({
            success: true,
            message: "Question added successfully",
            data: newQuestion
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;


