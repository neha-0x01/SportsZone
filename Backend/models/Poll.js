
const mongoose = require("mongoose");

const pollSchema = new mongoose.Schema({
    question: {
        type: String,
        required: true,
        trim: true
    },

    options: [
        {
            text: {
                type: String,
                required: true,
                trim: true
            },
            votes: {
                type: Number,
                default: 0
            }
        }
    ],

    voters: {
        type: [String],
        default: []
    },


    pollDate: {
        type: Date,
        required: true
    },

    isActive: {
        type: Boolean,
        default: true
    }

}, { timestamps: true });

module.exports = mongoose.model("Poll", pollSchema);
