
const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
    {
        matchId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Match",
            required: true
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        comment: {
            type: String,
            required: true,
            trim: true
        },
        adminReply: {
            type: String,
            default: ""
        },
        repliedAt: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Comment", commentSchema);
