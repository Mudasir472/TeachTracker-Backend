
const Subject = require("../models/Subject");
const Topic = require("../models/Topic");
const Lecture = require("../models/Lecture");
const mongoose = require("mongoose");

// 1. Add Subject
const addSubject = async (req, res) => {
    try {
        const { name, code, description } = req.body;
        const userId = req.user._id;

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Subject name is required"
            });
        }

        const subjectData = {
            name: name.trim(),
            description,
            user: userId
        };

        if (code !== undefined && code !== null && code.trim()) {
            subjectData.code = code.trim().toUpperCase();
        }

        // Check duplicates only for this user
        const duplicateConditions = [
            { name: subjectData.name }
        ];

        if (subjectData.code) {
            duplicateConditions.push({ code: subjectData.code });
        }

        const existingSubject = await Subject.findOne({
            user: userId,
            $or: duplicateConditions
        });

        if (existingSubject) {
            return res.status(409).json({
                success: false,
                message: "Subject name or code already exists"
            });
        }

        const subject = await Subject.create(subjectData);

        return res.status(201).json({
            success: true,
            message: "Subject added successfully",
            data: subject
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Subject name or code already exists"
            });
        }

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 2. Get All Subjects
const getSubjects = async (req, res) => {
    try {
        const subjects = await Subject.find({
            user: req.user._id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: subjects.length,
            data: subjects
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 3. Get Subject By ID
const getSubjectById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid subject ID"
            });
        }

        const subject = await Subject.findOne({
            _id: id,
            user: req.user._id
        });

        if (!subject) {
            return res.status(404).json({
                success: false,
                message: "Subject not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: subject
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 4. Update Subject
const updateSubject = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, code, description, isActive } = req.body;
        const userId = req.user._id;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid subject ID"
            });
        }

        const subject = await Subject.findOne({
            _id: id,
            user: userId
        });

        if (!subject) {
            return res.status(404).json({
                success: false,
                message: "Subject not found"
            });
        }

        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Subject name cannot be empty"
                });
            }

            subject.name = name.trim();
        }

        if (code !== undefined) {
            if (typeof code !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid subject code"
                });
            }

            subject.code = code.trim()
                ? code.trim().toUpperCase()
                : undefined;
        }

        if (description !== undefined) {
            if (typeof description !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid subject description"
                });
            }

            subject.description = description;
        }

        if (isActive !== undefined) {
            if (typeof isActive !== "boolean") {
                return res.status(400).json({
                    success: false,
                    message: "isActive must be a boolean"
                });
            }

            subject.isActive = isActive;
        }

        // Check duplicates within the current user's subjects
        const duplicateConditions = [
            { name: subject.name }
        ];

        if (subject.code) {
            duplicateConditions.push({ code: subject.code });
        }

        const duplicate = await Subject.findOne({
            _id: { $ne: id },
            user: userId,
            $or: duplicateConditions
        });

        if (duplicate) {
            return res.status(409).json({
                success: false,
                message: "Subject name or code already exists"
            });
        }

        await subject.save();

        return res.status(200).json({
            success: true,
            message: "Subject updated successfully",
            data: subject
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Subject name or code already exists"
            });
        }

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 5. Delete Subject
const deleteSubject = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid subject ID"
            });
        }

        const subject = await Subject.findOne({
            _id: id,
            user: userId
        });

        if (!subject) {
            return res.status(404).json({
                success: false,
                message: "Subject not found"
            });
        }

        // Prevent deletion if this subject has topics
        const linkedTopics = await Topic.exists({
            subject: id,
            user: userId
        });

        if (linkedTopics) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete subject because topics are linked to it"
            });
        }

        // Additional protection for linked lectures
        const linkedLectures = await Lecture.exists({
            subject: id,
            user: userId
        });

        if (linkedLectures) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete subject because lectures are linked to it"
            });
        }

        await Subject.findOneAndDelete({
            _id: id,
            user: userId
        });

        return res.status(200).json({
            success: true,
            message: "Subject deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    addSubject,
    getSubjects,
    getSubjectById,
    updateSubject,
    deleteSubject
};
