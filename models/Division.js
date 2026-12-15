
const mongoose = require("mongoose");

const divisionSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        semester: {
            type: Number,
            required: true
        },

        department: {
            type: String,
            required: true,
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
divisionSchema.index(
    { user: 1, name: 1 },
    { unique: true }
);
const Division = mongoose.model("Division", divisionSchema);

module.exports = Division;
