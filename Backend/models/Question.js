
const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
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
        question: {
            type: String,
            required: true,
            trim: true
        },
        answers: [
            {
                name: {
                    type: String,
                    default: "Admin"
                },
                answer: {
                    type: String,
                    required: true
                },
                adminId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Admin"
                },
                createdAt: {
                    type: Date,
                    default: Date.now
                }
            }
        ]
    },
    { timestamps: true }
);

module.exports = mongoose.model("Question", questionSchema);
