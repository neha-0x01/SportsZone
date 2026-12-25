
const express = require("express");
const router = express.Router();

const HeroText = require("../models/HeroText");
const authMiddleware = require("../middleware/authMiddleware");

// GET Hero Text - Public
router.get("/", async (req, res) => {
  try {
    let heroText = await HeroText.findOne();

    if (!heroText) {
      heroText = await HeroText.create({
        line1: "EVERY GAME.",
        line2: "EVERY MOMENT.",
        line3: "EVERY STORY.",
      });
    }

    res.json({
      success: true,
      data: heroText,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// UPDATE Hero Text - Admin Only
router.put("/", authMiddleware, async (req, res) => {
  try {
    const { line1, line2, line3 } = req.body;

    if (
      ![line1, line2, line3].every(
        (line) =>
          typeof line === "string" &&
          line.trim().length > 0 &&
          line.trim().length <= 60
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "All three lines are required (maximum 60 characters each).",
      });
    }

    const heroText = await HeroText.findOneAndUpdate(
      {},
      {
        line1: line1.trim(),
        line2: line2.trim(),
        line3: line3.trim(),
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    res.json({
      success: true,
      message: "Hero text updated successfully!",
      data: heroText,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;

