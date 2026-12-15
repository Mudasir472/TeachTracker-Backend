
const Lecture = require("../models/Lecture");
const Division = require("../models/Division");
const Subject = require("../models/Subject");
const Topic = require("../models/Topic");
const mongoose = require("mongoose");

// Helper: Validate references and ownership
const validateReferences = async (division, subject, topics, userId) => {

    if (!mongoose.isValidObjectId(division)) {
        return "Invalid division ID";
    }

    if (!mongoose.isValidObjectId(subject)) {
        return "Invalid subject ID";
    }

    // Check division belongs to logged-in user
    const divisionExists = await Division.findOne({
        _id: division,
        user: userId
    });

    if (!divisionExists) {
        return "Division not found";
    }

    // Check subject belongs to logged-in user
    const subjectExists = await Subject.findOne({
        _id: subject,
        user: userId
    });

    if (!subjectExists) {
        return "Subject not found";
    }

    // Validate topics array
    if (!Array.isArray(topics) || topics.length === 0) {
        return "At least one topic is required";
    }

    const uniqueTopics = [...new Set(topics.map(String))];

    if (uniqueTopics.length !== topics.length) {
        return "Duplicate topics are not allowed";
    }

    if (!uniqueTopics.every(id => mongoose.isValidObjectId(id))) {
        return "Invalid topic ID";
    }

    // Check all topics belong to this subject and user
    const validTopics = await Topic.find({
        _id: { $in: uniqueTopics },
        subject: subject,
        user: userId
    });

    if (validTopics.length !== uniqueTopics.length) {
        return "One or more topics do not belong to this subject or user";
    }

    return null;
};


// 1. Add Lecture
const addLecture = async (req, res) => {
    try {
        const {
            division,
            subject,
            topics,
            lectureDate,
            durationMinutes,
            covered,
            homework,
            nextPlan,
            remarks
        } = req.body;

        if (!division || !subject || !topics) {
            return res.status(400).json({
                success: false,
                message: "Division, subject and topics are required"
            });
        }

        const referenceError = await validateReferences(
            division,
            subject,
            topics,
            req.user._id
        );

        if (referenceError) {
            return res.status(400).json({
                success: false,
                message: referenceError
            });
        }

        if (lectureDate && isNaN(Date.parse(lectureDate))) {
            return res.status(400).json({
                success: false,
                message: "Invalid lecture date"
            });
        }

        const lecture = await Lecture.create({
            division,
            subject,
            topics,
            lectureDate,
            durationMinutes,
            covered,
            homework,
            nextPlan,
            remarks,
            user: req.user._id
        });

        res.status(201).json({
            success: true,
            message: "Lecture added successfully",
            data: lecture
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 2. Get All Lectures with optional filters
const getLectures = async (req, res) => {
    try {
        const { division, subject, date } = req.query;

        // Always restrict records to logged-in user
        const filter = {
            user: req.user._id
        };

        if (division) {
            if (!mongoose.isValidObjectId(division)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid division ID"
                });
            }

            filter.division = division;
        }

        if (subject) {
            if (!mongoose.isValidObjectId(subject)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid subject ID"
                });
            }

            filter.subject = subject;
        }

        if (date) {
            const start = new Date(date);

            if (isNaN(start.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid date"
                });
            }

            start.setHours(0, 0, 0, 0);

            const end = new Date(start);
            end.setDate(end.getDate() + 1);

            filter.lectureDate = {
                $gte: start,
                $lt: end
            };
        }

        const lectures = await Lecture.find(filter)
            .populate("division", "name semester department")
            .populate("subject", "name code")
            .populate("topics", "name")
            .sort({ lectureDate: -1 });

        res.status(200).json({
            success: true,
            count: lectures.length,
            data: lectures
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 3. Get Lecture by ID
const getLectureById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid lecture ID"
            });
        }

        const lecture = await Lecture.findOne({
            _id: id,
            user: req.user._id
        })
            .populate("division", "name semester department")
            .populate("subject", "name code")
            .populate("topics", "name");

        if (!lecture) {
            return res.status(404).json({
                success: false,
                message: "Lecture not found"
            });
        }

        res.status(200).json({
            success: true,
            data: lecture
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 4. Update Lecture
const updateLecture = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid lecture ID"
            });
        }

        // Find only the logged-in user's lecture
        const lecture = await Lecture.findOne({
            _id: id,
            user: req.user._id
        });

        if (!lecture) {
            return res.status(404).json({
                success: false,
                message: "Lecture not found"
            });
        }

        const division = req.body.division ?? lecture.division;
        const subject = req.body.subject ?? lecture.subject;
        const topics = req.body.topics ?? lecture.topics;

        const referenceError = await validateReferences(
            division,
            subject,
            topics,
            req.user._id
        );

        if (referenceError) {
            return res.status(400).json({
                success: false,
                message: referenceError
            });
        }

        if (
            req.body.lectureDate !== undefined &&
            isNaN(Date.parse(req.body.lectureDate))
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid lecture date"
            });
        }

        const allowedFields = [
            "division",
            "subject",
            "topics",
            "lectureDate",
            "durationMinutes",
            "covered",
            "homework",
            "nextPlan",
            "remarks"
        ];

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                lecture[field] = req.body[field];
            }
        });

        await lecture.save();

        res.status(200).json({
            success: true,
            message: "Lecture updated successfully",
            data: lecture
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 5. Delete Lecture
const deleteLecture = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid lecture ID"
            });
        }

        const lecture = await Lecture.findOneAndDelete({
            _id: id,
            user: req.user._id
        });

        if (!lecture) {
            return res.status(404).json({
                success: false,
                message: "Lecture not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Lecture deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    addLecture,
    getLectures,
    getLectureById,
    updateLecture,
    deleteLecture
};
