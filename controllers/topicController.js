
const Topic = require("../models/Topic");
const Subject = require("../models/Subject");
const Lecture = require("../models/Lecture");
const mongoose = require("mongoose");

// 1. Add Topic
const addTopic = async (req, res) => {
    try {
        const { name, subject, description } = req.body;
        const userId = req.user._id;

        if (typeof name !== "string" || !name.trim() || !subject) {
            return res.status(400).json({
                success: false,
                message: "Topic name and subject are required"
            });
        }

        if (!mongoose.isValidObjectId(subject)) {
            return res.status(400).json({
                success: false,
                message: "Invalid subject ID"
            });
        }

        // Verify that the subject belongs to this user
        const subjectExists = await Subject.findOne({
            _id: subject,
            user: userId
        });

        if (!subjectExists) {
            return res.status(404).json({
                success: false,
                message: "Subject not found"
            });
        }

        // Check duplicate topic within this user's subject
        const existingTopic = await Topic.findOne({
            name: name.trim(),
            subject,
            user: userId
        });

        if (existingTopic) {
            return res.status(409).json({
                success: false,
                message: "Topic already exists in this subject"
            });
        }

        const topic = await Topic.create({
            name: name.trim(),
            subject,
            description,
            user: userId
        });

        return res.status(201).json({
            success: true,
            message: "Topic added successfully",
            data: topic
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Topic already exists in this subject"
            });
        }

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 2. Get All Topics
const getTopics = async (req, res) => {
    try {
        const filter = {
            user: req.user._id
        };

        // Optional subject filter
        if (req.query.subject) {
            if (!mongoose.isValidObjectId(req.query.subject)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid subject ID"
                });
            }

            // Verify subject ownership
            const subjectExists = await Subject.exists({
                _id: req.query.subject,
                user: req.user._id
            });

            if (!subjectExists) {
                return res.status(404).json({
                    success: false,
                    message: "Subject not found"
                });
            }

            filter.subject = req.query.subject;
        }

        const topics = await Topic.find(filter)
            .populate("subject", "name code")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: topics.length,
            data: topics
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 3. Get Topic By ID
const getTopicById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid topic ID"
            });
        }

        const topic = await Topic.findOne({
            _id: id,
            user: req.user._id
        }).populate("subject", "name code");

        if (!topic) {
            return res.status(404).json({
                success: false,
                message: "Topic not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: topic
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 4. Update Topic
const updateTopic = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, subject, description, isActive } = req.body;
        const userId = req.user._id;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid topic ID"
            });
        }

        // Find only the current user's topic
        const topic = await Topic.findOne({
            _id: id,
            user: userId
        });

        if (!topic) {
            return res.status(404).json({
                success: false,
                message: "Topic not found"
            });
        }

        // Validate updated name
        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Topic name cannot be empty"
                });
            }
        }

        // Validate updated subject ownership
        if (subject !== undefined) {
            if (!mongoose.isValidObjectId(subject)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid subject ID"
                });
            }

            const subjectExists = await Subject.findOne({
                _id: subject,
                user: userId
            });

            if (!subjectExists) {
                return res.status(404).json({
                    success: false,
                    message: "Subject not found"
                });
            }
        }

        if (description !== undefined && typeof description !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid topic description"
            });
        }

        if (isActive !== undefined && typeof isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isActive must be a boolean"
            });
        }

        const updatedName = name !== undefined
            ? name.trim()
            : topic.name;

        const updatedSubject = subject !== undefined
            ? subject
            : topic.subject;

        // Check duplicate within current user's subjects
        const duplicateTopic = await Topic.findOne({
            _id: { $ne: id },
            name: updatedName,
            subject: updatedSubject,
            user: userId
        });

        if (duplicateTopic) {
            return res.status(409).json({
                success: false,
                message: "Topic already exists in this subject"
            });
        }

        if (name !== undefined) topic.name = name.trim();
        if (subject !== undefined) topic.subject = subject;
        if (description !== undefined) topic.description = description;
        if (isActive !== undefined) topic.isActive = isActive;

        await topic.save();

        return res.status(200).json({
            success: true,
            message: "Topic updated successfully",
            data: topic
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Topic already exists in this subject"
            });
        }

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 5. Delete Topic
const deleteTopic = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid topic ID"
            });
        }

        // Find only the current user's topic
        const topic = await Topic.findOne({
            _id: id,
            user: userId
        });

        if (!topic) {
            return res.status(404).json({
                success: false,
                message: "Topic not found"
            });
        }

        // Prevent deletion if topic is linked to lectures
        const linkedLecture = await Lecture.exists({
            topics: id,
            user: userId
        });

        if (linkedLecture) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete topic because it is linked to a lecture"
            });
        }

        await Topic.findOneAndDelete({
            _id: id,
            user: userId
        });

        return res.status(200).json({
            success: true,
            message: "Topic deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    addTopic,
    getTopics,
    getTopicById,
    updateTopic,
    deleteTopic
};
