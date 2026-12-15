
const express = require("express");

const router = express.Router();

const {
    addTopic,
    getTopics,
    getTopicById,
    updateTopic,
    deleteTopic
} = require("../controllers/topicController");

// Routes
router.post("/", addTopic);
router.get("/", getTopics);
router.get("/:id", getTopicById);
router.put("/:id", updateTopic);
router.delete("/:id", deleteTopic);

module.exports = router;
