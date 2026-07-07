// models/habitModel.js
//
// This file is our "database layer". Since we're using a JSON file instead of
// a real database, this model is responsible for ALL reading and writing to
// data/habits.json. No other file in the project should touch that file
// directly — they should always go through these functions.
//
// This separation matters: if you ever swap the JSON file for MongoDB or
// PostgreSQL later, you'd only need to rewrite this file. Routes and
// controllers wouldn't need to change at all.

const fs = require("fs");
const path = require("path");

// Absolute path to our "database" file
const DATA_FILE = path.join(__dirname, "..", "data", "habits.json");

// Read all habits from the JSON file
function readHabits() {
  try {
    const rawData = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(rawData);
  } catch (error) {
    // If the file is missing or corrupted, fail safe with an empty array
    // instead of crashing the whole server.
    console.error("Error reading habits.json:", error.message);
    return [];
  }
}

// Overwrite the JSON file with a new array of habits
function writeHabits(habits) {
  try {
    // null, 2 -> pretty-print the JSON with 2-space indentation so the
    // file stays human-readable if you open it manually.
    fs.writeFileSync(DATA_FILE, JSON.stringify(habits, null, 2));
    return true;
  } catch (error) {
    console.error("Error writing habits.json:", error.message);
    return false;
  }
}

// Get a single habit by its id
function getHabitById(id) {
  const habits = readHabits();
  return habits.find((habit) => habit.id === id);
}

module.exports = {
  readHabits,
  writeHabits,
  getHabitById,
};
