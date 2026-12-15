
const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            trim: true,
        },

        code: {
            type: String,
            trim: true,
            uppercase: true,
            sparse: true
        },

        description: {
            type: String,
            trim: true
        },

        isActive: {
            type: Boolean,
            default: true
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
subjectSchema.index(
    { user: 1, name: 1 },
    { unique: true }
);

subjectSchema.index(
    { user: 1, code: 1 },
    {
        unique: true,
        partialFilterExpression: {
            code: { $type: "string" }
        }
    }
);
const Subject = mongoose.model("Subject", subjectSchema);

module.exports = Subject;
