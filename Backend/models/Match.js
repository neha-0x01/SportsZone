const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema(
    {
        sport: {
            type: String,
            enum: ["Cricket", "Football"],
            required: true
        },

        team1Name: {
            type: String,
            required: true,
            trim: true
        },

        team2Name: {
            type: String,
            required: true,
            trim: true
        },

        team1Score: {
            type: String,
            required: true,
            trim: true
        },

        team2Score: {
            type: String,
            required: true,
            trim: true
        },

        matchTime: {
            type: String,
            default: ""
        },

        status: {
            type: String,
            enum: ["LIVE", "UPCOMING", "FINISHED"],
            default: "LIVE"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Match", matchSchema);