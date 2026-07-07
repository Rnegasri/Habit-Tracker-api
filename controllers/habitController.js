// controllers/habitController.js
//
// Controllers hold the actual "business logic" for each endpoint: reading
// the request, validating input, talking to the model layer, and sending
// a response. Routes just point a URL + HTTP method at one of these
// functions — they don't contain logic themselves.

const { randomUUID } = require("crypto");
const habitModel = require("../models/habitModel");
const { calculateStreaks } = require("../utils/streakCalculator");
const { AppError } = require("../middleware/errorHandler");

// Small helper to validate the shape of incoming habit data.
// Returns an error message string, or null if the data is valid.
function validateHabitInput(body) {
  if (!body.name || typeof body.name !== "string" || !body.name.trim()) {
    return "Habit 'name' is required and must be a non-empty string.";
  }
  if (body.name.length > 100) {
    return "Habit 'name' must be under 100 characters.";
  }
  if (body.description && typeof body.description !== "string") {
    return "Habit 'description' must be a string.";
  }
  return null;
}

// GET /api/habits
// Returns every habit, each annotated with its current + longest streak.
function getAllHabits(req, res) {
  const habits = habitModel.readHabits();

  const habitsWithStats = habits.map((habit) => ({
    ...habit,
    stats: calculateStreaks(habit.checkIns),
  }));

  res.status(200).json({ success: true, count: habitsWithStats.length, data: habitsWithStats });
}

// GET /api/habits/:id
function getHabit(req, res, next) {
  const habit = habitModel.getHabitById(req.params.id);

  if (!habit) {
    return next(new AppError(`No habit found with id ${req.params.id}`, 404));
  }

  res.status(200).json({
    success: true,
    data: { ...habit, stats: calculateStreaks(habit.checkIns) },
  });
}

// POST /api/habits
// Creates a new habit. Body: { name, description }
function createHabit(req, res, next) {
  const validationError = validateHabitInput(req.body);
  if (validationError) {
    return next(new AppError(validationError, 400));
  }

  const habits = habitModel.readHabits();

  const newHabit = {
    id: randomUUID(),
    name: req.body.name.trim(),
    description: req.body.description ? req.body.description.trim() : "",
    createdAt: new Date().toISOString(),
    checkIns: [],
  };

  habits.push(newHabit);
  const saved = habitModel.writeHabits(habits);

  if (!saved) {
    return next(new AppError("Failed to save the new habit.", 500));
  }

  res.status(201).json({ success: true, data: newHabit });
}

// PUT /api/habits/:id
// Updates name/description of an existing habit.
function updateHabit(req, res, next) {
  const validationError = validateHabitInput(req.body);
  if (validationError) {
    return next(new AppError(validationError, 400));
  }

  const habits = habitModel.readHabits();
  const index = habits.findIndex((h) => h.id === req.params.id);

  if (index === -1) {
    return next(new AppError(`No habit found with id ${req.params.id}`, 404));
  }

  habits[index] = {
    ...habits[index],
    name: req.body.name.trim(),
    description:
      req.body.description !== undefined
        ? req.body.description.trim()
        : habits[index].description,
  };

  const saved = habitModel.writeHabits(habits);
  if (!saved) {
    return next(new AppError("Failed to update the habit.", 500));
  }

  res.status(200).json({ success: true, data: habits[index] });
}

// DELETE /api/habits/:id
function deleteHabit(req, res, next) {
  const habits = habitModel.readHabits();
  const index = habits.findIndex((h) => h.id === req.params.id);

  if (index === -1) {
    return next(new AppError(`No habit found with id ${req.params.id}`, 404));
  }

  const [removed] = habits.splice(index, 1);
  const saved = habitModel.writeHabits(habits);

  if (!saved) {
    return next(new AppError("Failed to delete the habit.", 500));
  }

  res.status(200).json({ success: true, data: removed });
}

// POST /api/habits/:id/checkin
// Marks the habit as "done" for today (or a specific date, if provided).
function checkInHabit(req, res, next) {
  const habits = habitModel.readHabits();
  const index = habits.findIndex((h) => h.id === req.params.id);

  if (index === -1) {
    return next(new AppError(`No habit found with id ${req.params.id}`, 404));
  }

  // Allow an optional { "date": "2026-07-05" } in the body for backfilling
  // a missed check-in. Defaults to today's date if not provided.
  const date = req.body.date || new Date().toISOString().split("T")[0];

  // Basic validation: must look like YYYY-MM-DD
  const isValidDate = /^\d{4}-\d{2}-\d{2}$/.test(date) && !isNaN(Date.parse(date));
  if (!isValidDate) {
    return next(new AppError("date must be in YYYY-MM-DD format.", 400));
  }

  if (habits[index].checkIns.includes(date)) {
    return next(new AppError(`Already checked in for ${date}.`, 409));
  }

  habits[index].checkIns.push(date);
  const saved = habitModel.writeHabits(habits);

  if (!saved) {
    return next(new AppError("Failed to save check-in.", 500));
  }

  res.status(200).json({
    success: true,
    data: { ...habits[index], stats: calculateStreaks(habits[index].checkIns) },
  });
}

// GET /api/habits/:id/stats
function getHabitStats(req, res, next) {
  const habit = habitModel.getHabitById(req.params.id);

  if (!habit) {
    return next(new AppError(`No habit found with id ${req.params.id}`, 404));
  }

  res.status(200).json({
    success: true,
    data: {
      id: habit.id,
      name: habit.name,
      totalCheckIns: habit.checkIns.length,
      ...calculateStreaks(habit.checkIns),
    },
  });
}

module.exports = {
  getAllHabits,
  getHabit,
  createHabit,
  updateHabit,
  deleteHabit,
  checkInHabit,
  getHabitStats,
};
