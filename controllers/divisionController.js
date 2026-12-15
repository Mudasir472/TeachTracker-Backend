
const Division = require("../models/Division");

// Add a new division
const addDivision = async (req, res) => {
    try {
        const { name, semester, department } = req.body;

        if (!name || !semester || !department) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const existingDivision = await Division.findOne({
            name: name.trim(),
            user: req.user._id
        });

        if (existingDivision) {
            return res.status(409).json({
                success: false,
                message: "Division already exists"
            });
        }

        const division = await Division.create({
            name,
            semester,
            department,
            user: req.user._id
        });
        console.log("Division added:", division);

        res.status(201).json({
            success: true,
            message: "Division added successfully",
            data: division
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get all divisions
const getDivisions = async (req, res) => {
    try {
        const divisions = await Division.find({
            user: req.user._id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: divisions
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get division by ID
const getDivisionById = async (req, res) => {
    try {
        const division = await Division.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!division) {
            return res.status(404).json({
                success: false,
                message: "Division not found"
            });
        }

        res.status(200).json({
            success: true,
            data: division
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update division
const updateDivision = async (req, res) => {
    try {
        const { name, semester, department } = req.body;

        const division = await Division.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            { name, semester, department },
            { new: true, runValidators: true }
        );

        if (!division) {
            return res.status(404).json({
                success: false,
                message: "Division not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Division updated successfully",
            data: division
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Delete division
const deleteDivision = async (req, res) => {
    try {
        const division = await Division.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!division) {
            return res.status(404).json({
                success: false,
                message: "Division not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Division deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    addDivision,
    getDivisions,
    getDivisionById,
    updateDivision,
    deleteDivision
};
