// script.js
//
// Plain vanilla JS — no framework. This file's only job is to talk to our
// own REST API (the one built with Express) using the browser's built-in
// fetch() function, and update the DOM based on the response.

// Because we serve this file FROM the same Express app (see server.js),
// we can use a relative path here. If this frontend were hosted somewhere
// else, we'd need the full URL like "http://localhost:3000/api/habits".
const API_BASE = "/api/habits";

const habitForm = document.getElementById("habit-form");
const nameInput = document.getElementById("habit-name");
const descriptionInput = document.getElementById("habit-description");
const habitList = document.getElementById("habit-list");
const emptyState = document.getElementById("empty-state");
const errorBanner = document.getElementById("error-banner");

// Shows an error message at the top of the page for a few seconds
function showError(message) {
  errorBanner.textContent = message;
  errorBanner.classList.remove("hidden");
  setTimeout(() => errorBanner.classList.add("hidden"), 4000);
}

// Returns today's date as "YYYY-MM-DD", matching what the API expects
function todayStr() {
  return new Date().toISOString().split("T")[0];
}

// Fetches all habits from the API and renders them
async function loadHabits() {
  try {
    const res = await fetch(API_BASE);
    const json = await res.json();

    if (!json.success) {
      showError(json.error || "Failed to load habits.");
      return;
    }

    renderHabits(json.data);
  } catch (err) {
    // This usually means the server isn't running, or a network issue
    showError("Could not reach the server. Is it running on port 3000?");
  }
}

// Renders the array of habits into the page
function renderHabits(habits) {
  habitList.innerHTML = "";

  if (habits.length === 0) {
    emptyState.textContent = "No habits yet — add one above to get started.";
    habitList.appendChild(emptyState);
    return;
  }

  habits.forEach((habit) => {
    const alreadyCheckedInToday = habit.checkIns.includes(todayStr());

    const card = document.createElement("div");
    card.className = "habit-card";

    card.innerHTML = `
      <div class="habit-card-top">
        <div class="habit-info">
          <h3>${escapeHtml(habit.name)}</h3>
          <p>${escapeHtml(habit.description || "No description")}</p>
        </div>
        <div class="habit-actions">
          <button class="btn-checkin" data-id="${habit.id}" ${alreadyCheckedInToday ? "disabled" : ""}>
            ${alreadyCheckedInToday ? "Done today" : "Check in"}
          </button>
          <button class="btn-delete" data-id="${habit.id}">Delete</button>
        </div>
      </div>
      <div class="streak-row">
        <span class="streak-pill">Current streak: <strong>${habit.stats.currentStreak}</strong> ${habit.stats.currentStreak === 1 ? "day" : "days"}</span>
        <span class="streak-pill">Longest streak: <strong>${habit.stats.longestStreak}</strong> ${habit.stats.longestStreak === 1 ? "day" : "days"}</span>
      </div>
    `;

    habitList.appendChild(card);
  });

  // Wire up buttons after they're added to the DOM
  document.querySelectorAll(".btn-checkin").forEach((btn) => {
    btn.addEventListener("click", () => checkInHabit(btn.dataset.id));
  });
  document.querySelectorAll(".btn-delete").forEach((btn) => {
    btn.addEventListener("click", () => deleteHabit(btn.dataset.id));
  });
}

// Escapes basic HTML characters so a habit name/description can't break
// the page layout or inject markup (basic defensive coding practice)
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// Handles the "Add Habit" form submission
habitForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = nameInput.value.trim();
  const description = descriptionInput.value.trim();

  if (!name) {
    showError("Please enter a habit name.");
    return;
  }

  try {
    const res = await fetch(API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description }),
    });
    const json = await res.json();

    if (!json.success) {
      showError(json.error || "Failed to create habit.");
      return;
    }

    nameInput.value = "";
    descriptionInput.value = "";
    loadHabits(); // refresh the list
  } catch (err) {
    showError("Could not reach the server.");
  }
});

// Marks a habit as done for today
async function checkInHabit(id) {
  try {
    const res = await fetch(`${API_BASE}/${id}/checkin`, { method: "POST" });
    const json = await res.json();

    if (!json.success) {
      showError(json.error || "Failed to check in.");
      return;
    }

    loadHabits();
  } catch (err) {
    showError("Could not reach the server.");
  }
}

// Deletes a habit after a confirmation prompt
async function deleteHabit(id) {
  if (!confirm("Delete this habit? This cannot be undone.")) return;

  try {
    const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
    const json = await res.json();

    if (!json.success) {
      showError(json.error || "Failed to delete habit.");
      return;
    }

    loadHabits();
  } catch (err) {
    showError("Could not reach the server.");
  }
}

// Load habits as soon as the page opens
loadHabits();
