
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const Match = require("../models/Match");

// Get all matches (Public)
router.get("/", async (req, res) => {
  try {
    const matches = await Match.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: matches,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Add new match (Admin only)
router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      sport,
      team1Name,
      team2Name,
      team1Score,
      team2Score,
      team1Overs,
      team2Overs,
      matchMinute,
      matchPeriod,
      matchDateTime,
      matchTime,
      status,
    } = req.body;

    const newMatch = new Match({
      sport,
      team1Name,
      team2Name,
      team1Score,
      team2Score,
      team1Overs,
      team2Overs,
      matchMinute,
      matchPeriod,
      matchDateTime,
      matchTime,
      status,
    });

    const savedMatch = await newMatch.save();

    res.status(201).json({
      success: true,
      message: "Match added successfully!",
      data: savedMatch,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Update match (Admin only)
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const allowedFields = [
      "sport",
      "team1Name",
      "team2Name",
      "team1Score",
      "team2Score",
      "team1Overs",
      "team2Overs",
      "matchMinute",
      "matchPeriod",
      "matchDateTime",
      "matchTime",
      "status",
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updateData[field] = req.body[field];
      }
    });

    const updatedMatch = await Match.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true },
    );

    if (!updatedMatch) {
      return res.status(404).json({
        success: false,
        message: "Match not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Match updated successfully!",
      data: updatedMatch,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Delete match (Admin only)
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const deletedMatch = await Match.findByIdAndDelete(req.params.id);

    if (!deletedMatch) {
      return res.status(404).json({
        success: false,
        message: "Match not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Match deleted successfully!",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
