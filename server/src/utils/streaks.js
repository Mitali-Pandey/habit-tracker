import { DateTime } from 'luxon';

// dates = array of local date strings like ["2026-03-10", "2026-03-11"]
// timezone = user's IANA timezone (needed to know what "today" means for them)
function calculateStreaks(dates, timezone) {
  if (dates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  // sort + remove duplicates, just to be safe
  const sortedDates = [...new Set(dates)].sort();

  // find longest streak ever
  let longestStreak = 1;
  let currentRun = 1;

  for (let i = 1; i < sortedDates.length; i++) {
    const prevDate = DateTime.fromISO(sortedDates[i - 1]);
    const currDate = DateTime.fromISO(sortedDates[i]);
    const dayDifference = currDate.diff(prevDate, 'days').days;

    if (dayDifference === 1) {
      // back to back day, streak continues
      currentRun++;
    } else {
      // gap in dates, streak resets
      currentRun = 1;
    }

    if (currentRun > longestStreak) {
      longestStreak = currentRun;
    }
  }

  // now find current streak (the one still "alive")
  const today = DateTime.now().setZone(timezone).toISODate();
  const yesterday = DateTime.now().setZone(timezone).minus({ days: 1 }).toISODate();

  const mostRecentDate = sortedDates[sortedDates.length - 1];

  // if last check-in isn't today or yesterday, streak is dead
  if (mostRecentDate !== today && mostRecentDate !== yesterday) {
    return { currentStreak: 0, longestStreak };
  }

  // walk backwards from the last date and count how far the streak goes
  let currentStreak = 1;
  for (let i = sortedDates.length - 1; i > 0; i--) {
    const laterDate = DateTime.fromISO(sortedDates[i]);
    const earlierDate = DateTime.fromISO(sortedDates[i - 1]);
    const dayDifference = laterDate.diff(earlierDate, 'days').days;

    if (dayDifference === 1) {
      currentStreak++;
    } else {
      break; // streak stops here
    }
  }

  return { currentStreak, longestStreak };
}

export { calculateStreaks };