// routes/habitRoutes.js
//
// This file only maps "HTTP method + URL" combinations to controller
// functions. It intentionally contains ZERO business logic — that keeps
// routes easy to scan, like a table of contents for the whole API.

const express = require("express");
const router = express.Router();

const {
  getAllHabits,
  getHabit,
  createHabit,
  updateHabit,
  deleteHabit,
  checkInHabit,
  getHabitStats,
} = require("../controllers/habitController");

router.get("/", getAllHabits); // GET    /api/habits
router.post("/", createHabit); // POST   /api/habits

router.get("/:id", getHabit); // GET    /api/habits/:id
router.put("/:id", updateHabit); // PUT    /api/habits/:id
router.delete("/:id", deleteHabit); // DELETE /api/habits/:id

router.post("/:id/checkin", checkInHabit); // POST /api/habits/:id/checkin
router.get("/:id/stats", getHabitStats); // GET  /api/habits/:id/stats

module.exports = router;
