
const express = require("express");
const router = express.Router();

const {
    addDivision,
    getDivisions,
    getDivisionById,
    updateDivision,
    deleteDivision
} = require("../controllers/divisionController");

router.post("/", addDivision);
router.get("/", getDivisions);
router.get("/:id", getDivisionById);
router.put("/:id", updateDivision);
router.delete("/:id", deleteDivision);

module.exports = router;
