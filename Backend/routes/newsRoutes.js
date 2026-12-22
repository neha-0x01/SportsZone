const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const News = require("../models/News");

// Get all news
router.get("/", async (req, res) => {
    try {
        const news = await News.find().sort({ date: -1 });
        res.status(200).json({
            success: true,
            data: news
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});
  
// Add new news
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { title, category, image, description } = req.body;

        const newNews = new News({
            title,
            category,
            image,
            description
        });

        const savedNews = await newNews.save();

        res.status(201).json({
            success: true,
            message: "News added successfully!",
            data: savedNews
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Update news
router.put("/:id", authMiddleware, async (req, res) => {
    console.log("PUT ROUTE HIT");
    try {
        const updatedNews = await News.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedNews) {
            return res.status(404).json({
                success: false,
                message: "News not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "News updated successfully!",
            data: updatedNews
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// Delete news
router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        const deletedNews = await News.findByIdAndDelete(req.params.id);

        if (!deletedNews) {
            return res.status(404).json({
                success: false,
                message: "News not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "News deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Get single news
router.get("/:id", async (req, res) => {
    try {
        const news = await News.findById(req.params.id);

        if (!news) {
            return res.status(404).json({
                success: false,
                message: "News not found"
            });
        }

        res.status(200).json({
            success: true,
            data: news
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});
module.exports = router;