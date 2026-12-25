
const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema(
  {
    sport: {
      type: String,
      enum: ["Cricket", "Football"],
      required: true,
    },

    team1Name: {
      type: String,
      required: true,
      trim: true,
    },

    team2Name: {
      type: String,
      required: true,
      trim: true,
    },

    team1Score: {
      type: String,
      required: true,
      trim: true,
    },

    team2Score: {
      type: String,
      required: true,
      trim: true,
    },

    // Cricket details
    team1Overs: {
      type: String,
      default: "",
      trim: true,
    },

    team2Overs: {
      type: String,
      default: "",
      trim: true,
    },

    // Football details
    matchMinute: {
      type: String,
      default: "",
      trim: true,
    },

    matchPeriod: {
      type: String,
      enum: [
        "",
        "First Half",
        "Half Time",
        "Second Half",
        "Extra Time",
        "Penalties",
        "Full Time",
      ],
      default: "",
    },

    // Match date and time
    matchDateTime: {
      type: Date,
      default: null,
    },

    // Old field retained for existing match records
    matchTime: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["LIVE", "UPCOMING", "FINISHED"],
      default: "UPCOMING",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Match", matchSchema);
