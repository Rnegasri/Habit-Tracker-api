// utils/streakCalculator.js
//
// This is the "brain" of the project. Instead of just storing a list of
// check-in dates, we calculate two useful stats from them:
//   1. currentStreak  -> how many consecutive days (ending today or
//                        yesterday) the habit has been checked in
//   2. longestStreak  -> the best streak this habit has ever had
//
// Keeping this logic in its own file (instead of cramming it into the
// controller) makes it easy to test on its own and easy to explain in an
// interview: "this one function has one job — turn dates into streak stats."

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// Converts "2026-07-05" into a Date object set to midnight, so we can safely
// compare days without worrying about hours/minutes/timezones.
function toDateOnly(dateStr) {
  const d = new Date(dateStr);
  d.setHours(0, 0, 0, 0);
  return d;
}

function calculateStreaks(checkIns) {
  if (!checkIns || checkIns.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  // Sort dates chronologically and remove duplicates, just in case someone
  // checks in twice on the same day.
  const sortedDates = [...new Set(checkIns)]
    .map(toDateOnly)
    .sort((a, b) => a - b);

  let longestStreak = 1;
  let currentRun = 1;

  // Walk through the sorted dates and count consecutive-day runs.
  for (let i = 1; i < sortedDates.length; i++) {
    const diffInDays = (sortedDates[i] - sortedDates[i - 1]) / ONE_DAY_MS;

    if (diffInDays === 1) {
      // Consecutive day -> extend the current run
      currentRun += 1;
    } else if (diffInDays > 1) {
      // Gap found -> the run breaks, start counting again
      currentRun = 1;
    }
    // diffInDays === 0 can't happen because we removed duplicates above

    longestStreak = Math.max(longestStreak, currentRun);
  }

  // Now figure out the CURRENT streak: it only counts if the most recent
  // check-in was today or yesterday. If the last check-in was 3 days ago,
  // the streak is considered broken (currentStreak = 0), even though
  // longestStreak still remembers the best run ever achieved.
  const today = toDateOnly(new Date());
  const lastCheckIn = sortedDates[sortedDates.length - 1];
  const daysSinceLastCheckIn = (today - lastCheckIn) / ONE_DAY_MS;

  let currentStreak = 0;
  if (daysSinceLastCheckIn <= 1) {
    // Recompute the run that ends at the last check-in
    currentStreak = 1;
    for (let i = sortedDates.length - 1; i > 0; i--) {
      const diff = (sortedDates[i] - sortedDates[i - 1]) / ONE_DAY_MS;
      if (diff === 1) {
        currentStreak += 1;
      } else {
        break;
      }
    }
  }

  return { currentStreak, longestStreak };
}

module.exports = { calculateStreaks };
