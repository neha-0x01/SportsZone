
const express = require("express");
const router = express.Router();

const Category = require("../models/Category");
const News = require("../models/News");
const authMiddleware = require("../middleware/authMiddleware");

// GET all categories - Public
router.get("/", async (req, res) => {
    try {
        const categories = await Category.find().sort({ name: 1 });

        res.json({
            success: true,
            data: categories
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ADD category - Admin only
router.post("/", authMiddleware, async (req, res) => {
    try {
        const name = req.body.name?.trim();

        if (!name || name.length < 2 || name.length > 40) {
            return res.status(400).json({
                success: false,
                message: "Category name must be 2 to 40 characters."
            });
        }

        const existing = await Category.findOne({
            name: { $regex: `^${name}$`, $options: "i" }
        });

        if (existing) {
            return res.status(409).json({
                success: false,
                message: "Category already exists."
            });
        }

        const category = await Category.create({ name });

        res.status(201).json({
            success: true,
            message: "Category added successfully.",
            data: category
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// UPDATE category - Admin only
router.put("/:id", authMiddleware, async (req, res) => {
    try {
        const name = req.body.name?.trim();

        if (!name || name.length < 2 || name.length > 40) {
            return res.status(400).json({
                success: false,
                message: "Category name must be 2 to 40 characters."
            });
        }

        const existing = await Category.findOne({
            name: { $regex: `^${name}$`, $options: "i" },
            _id: { $ne: req.params.id }
        });

        if (existing) {
            return res.status(409).json({
                success: false,
                message: "Category already exists."
            });
        }

        const category = await Category.findByIdAndUpdate(
            req.params.id,
            { name },
            { new: true, runValidators: true }
        );

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found."
            });
        }

        res.json({
            success: true,
            message: "Category updated successfully.",
            data: category
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// DELETE category - Admin only
router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found."
            });
        }

        const newsCount = await News.countDocuments({
            category: category.name
        });

        if (newsCount > 0) {
            return res.status(409).json({
                success: false,
                message: `Cannot delete. ${newsCount} news item(s) use this category.`
            });
        }

        await Category.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: "Category deleted successfully."
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
