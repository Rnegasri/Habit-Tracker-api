// server.js
//
// This is the entry point of the application — the file you run with
// `node server.js`. It wires everything together: middleware, routes,
// and the global error handler.

const express = require("express");
const habitRoutes = require("./routes/habitRoutes");
const { errorHandler } = require("./middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 3000;

// Built-in middleware that parses incoming JSON request bodies into req.body
app.use(express.json());

// Simple request logger — helpful for debugging and demonstrating that you
// understand how Express middleware works (runs on every request).
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
  next();
});

// Serve the frontend (client/index.html, style.css, script.js) as static
// files. Visiting "/" now loads the actual UI instead of a JSON message.
app.use(express.static("client"));

// Moved the old JSON welcome message here so you can still see a quick
// summary of every endpoint without it blocking the frontend from
// loading at "/".
app.get("/api-info", (req, res) => {
  res.status(200).json({
    message: "Welcome to the Habit Tracker API",
    endpoints: {
      "GET /api/habits": "List all habits with streak stats",
      "GET /api/habits/:id": "Get a single habit",
      "POST /api/habits": "Create a new habit",
      "PUT /api/habits/:id": "Update a habit",
      "DELETE /api/habits/:id": "Delete a habit",
      "POST /api/habits/:id/checkin": "Mark a habit done for today",
      "GET /api/habits/:id/stats": "Get streak stats for a habit",
    },
  });
});

// Mount all habit-related routes under /api/habits
app.use("/api/habits", habitRoutes);

// Catch-all for any URL that doesn't match a defined route (404)
app.use((req, res) => {
  res.status(404).json({ success: false, error: `Route ${req.originalUrl} not found` });
});

// Centralized error handler — must be registered LAST, after all routes
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Habit Tracker API running on http://localhost:${PORT}`);
});
