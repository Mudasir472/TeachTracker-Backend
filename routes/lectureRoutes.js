
const express = require("express");

const router = express.Router();

const {
    addLecture,
    getLectures,
    getLectureById,
    updateLecture,
    deleteLecture
} = require("../controllers/lectureController");

router.post("/", addLecture);
router.get("/", getLectures);
router.get("/:id", getLectureById);
router.put("/:id", updateLecture);
router.delete("/:id", deleteLecture);

module.exports = router;
