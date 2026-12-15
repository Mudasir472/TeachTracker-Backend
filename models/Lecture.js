
const mongoose = require("mongoose");

const lectureSchema = new mongoose.Schema(
    {
        division: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Division",
            required: true
        },

        subject: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Subject",
            required: true
        },

        topics: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Topic",
                required: true
            }
        ],

        lectureDate: {
            type: Date,
            required: true,
            default: Date.now
        },

        durationMinutes: {
            type: Number,
            min: 1
        },

        covered: {
            type: String,
            trim: true
        },

        homework: {
            type: String,
            trim: true
        },

        nextPlan: {
            type: String,
            trim: true
        },

        remarks: {
            type: String,
            trim: true
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        }
    },
    {
        timestamps: true
    }
);

const Lecture = mongoose.model("Lecture", lectureSchema);

module.exports = Lecture;
