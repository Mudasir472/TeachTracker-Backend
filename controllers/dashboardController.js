
const Division = require("../models/Division");
const Subject = require("../models/Subject");
const Topic = require("../models/Topic");
const Lecture = require("../models/Lecture");

// Get Dashboard Statistics
const getDashboardStats = async (req, res) => {
    try {
        const userId = req.user._id;

        const [
            totalDivisions,
            totalSubjects,
            totalTopics,
            totalLectures,
            recentLectures,
            upcomingPlans,
            divisionStats,
            subjectStats
        ] = await Promise.all([

            // Total counts
            Division.countDocuments({ user: userId }),
            Subject.countDocuments({ user: userId }),
            Topic.countDocuments({ user: userId }),
            Lecture.countDocuments({ user: userId }),

            // Recent 5 lectures
            Lecture.find({ user: userId })
                .populate("division", "name semester department")
                .populate("subject", "name code")
                .populate("topics", "name")
                .sort({ lectureDate: -1, createdAt: -1 })
                .limit(5),

            // Latest lecture plan for each Division + Subject
            Lecture.aggregate([
                {
                    $match: { user: userId }
                },
                {
                    $sort: {
                        lectureDate: -1,
                        createdAt: -1
                    }
                },
                {
                    $group: {
                        _id: {
                            division: "$division",
                            subject: "$subject"
                        },
                        latestLecture: { $first: "$$ROOT" }
                    }
                },
                {
                    $replaceRoot: {
                        newRoot: "$latestLecture"
                    }
                },
                {
                    $match: {
                        nextPlan: {
                            $exists: true,
                            $nin: ["", null]
                        }
                    }
                },
                {
                    $lookup: {
                        from: "divisions",
                        let: { divisionId: "$division" },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $eq: ["$_id", "$$divisionId"] },
                                            { $eq: ["$user", userId] }
                                        ]
                                    }
                                }
                            },
                            {
                                $project: {
                                    name: 1,
                                    semester: 1,
                                    department: 1
                                }
                            }
                        ],
                        as: "division"
                    }
                },
                {
                    $unwind: "$division"
                },
                {
                    $lookup: {
                        from: "subjects",
                        let: { subjectId: "$subject" },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $eq: ["$_id", "$$subjectId"] },
                                            { $eq: ["$user", userId] }
                                        ]
                                    }
                                }
                            },
                            {
                                $project: {
                                    name: 1,
                                    code: 1
                                }
                            }
                        ],
                        as: "subject"
                    }
                },
                {
                    $unwind: "$subject"
                },
                {
                    $lookup: {
                        from: "topics",
                        let: { topicIds: "$topics" },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $in: ["$_id", "$$topicIds"] },
                                            { $eq: ["$user", userId] }
                                        ]
                                    }
                                }
                            },
                            {
                                $project: {
                                    name: 1
                                }
                            }
                        ],
                        as: "topics"
                    }
                },
                {
                    $sort: {
                        lectureDate: -1
                    }
                },
                {
                    $project: {
                        division: 1,
                        subject: 1,
                        topics: 1,
                        lectureDate: 1,
                        nextPlan: 1,
                        covered: 1
                    }
                }
            ]),

            // Division-wise lecture count
            Lecture.aggregate([
                {
                    $match: { user: userId }
                },
                {
                    $group: {
                        _id: "$division",
                        totalLectures: { $sum: 1 }
                    }
                },
                {
                    $lookup: {
                        from: "divisions",
                        let: { divisionId: "$_id" },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $eq: ["$_id", "$$divisionId"] },
                                            { $eq: ["$user", userId] }
                                        ]
                                    }
                                }
                            }
                        ],
                        as: "division"
                    }
                },
                { $unwind: "$division" },
                {
                    $project: {
                        _id: 0,
                        divisionId: "$division._id",
                        divisionName: "$division.name",
                        totalLectures: 1
                    }
                },
                { $sort: { totalLectures: -1 } }
            ]),

            // Subject-wise lecture count
            Lecture.aggregate([
                {
                    $match: { user: userId }
                },
                {
                    $group: {
                        _id: "$subject",
                        totalLectures: { $sum: 1 }
                    }
                },
                {
                    $lookup: {
                        from: "subjects",
                        let: { subjectId: "$_id" },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $eq: ["$_id", "$$subjectId"] },
                                            { $eq: ["$user", userId] }
                                        ]
                                    }
                                }
                            }
                        ],
                        as: "subject"
                    }
                },
                { $unwind: "$subject" },
                {
                    $project: {
                        _id: 0,
                        subjectId: "$subject._id",
                        subjectName: "$subject.name",
                        subjectCode: "$subject.code",
                        totalLectures: 1
                    }
                },
                { $sort: { totalLectures: -1 } }
            ])
        ]);

        return res.status(200).json({
            success: true,
            data: {
                totals: {
                    divisions: totalDivisions,
                    subjects: totalSubjects,
                    topics: totalTopics,
                    lectures: totalLectures
                },
                recentLectures,
                upcomingPlans,
                divisionStats,
                subjectStats
            }
        });

    } catch (error) {
        console.error("Dashboard error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = { getDashboardStats };
