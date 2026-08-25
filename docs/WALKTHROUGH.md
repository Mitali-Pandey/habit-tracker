# Walkthrough — Local-Day and Streak Logic

This document explains the single most important design decision in this project: how a "local day" is determined, and how streaks are calculated from it.

## The core problem

A streak must be measured in the **user's own local day**, not in elapsed hours or the server's timezone. Two check-ins 20 hours apart may or may not fall on different calendar days, depending on the user's timezone. Only one check-in per habit per local day should ever count.

## Where the logic lives

All timezone-sensitive logic is isolated in two small, pure functions — no dependency on Express or the database — so they can be tested independently of the rest of the app:

- **`server/src/utils/localDay.js`**
- **`server/src/utils/streaks.js`**

### `getLocalDate(utcInstant, timezone)`

```js
import { DateTime } from 'luxon';

function getLocalDate(utcInstant, timezone) {
  const localDateTime = DateTime.fromJSDate(new Date(utcInstant), { zone: 'utc' })
    .setZone(timezone);

  return localDateTime.toISODate();
}
```

This takes a UTC timestamp and an IANA timezone string (e.g. `Asia/Kolkata`) and returns the calendar date that instant falls on **in that timezone**, as a `YYYY-MM-DD` string.

We use `luxon` rather than manual offset math because:
- Daylight Saving Time changes aren't predictable with simple arithmetic and vary by region and by year.
- Not every timezone is a whole-hour offset — India is `+05:30`, Nepal is `+05:45`.
- `luxon` (like other maintained date libraries) is backed by the IANA timezone database, which tracks historical and current rules for every region.

### `calculateStreaks(dates, timezone)`

Takes an array of local date strings and returns `{ currentStreak, longestStreak }`.

- **`longestStreak`** — the dates are sorted and deduplicated, then walked through comparing each date to the previous one. If the gap is exactly one day, the running streak extends; otherwise it resets. The maximum value seen is the longest streak.
- **`currentStreak`** — implements the rule "consecutive days ending today, or yesterday if today isn't logged." `today` and `yesterday` are computed **in the user's timezone**, not the server's. If the most recent check-in is neither today nor yesterday, the streak is `0`. Otherwise, we walk backward from the most recent date counting consecutive days until a gap is found.

Both functions were manually verified against the assignment's own worked example before being wired into any API:

| Check-in | UTC time | Local time (Asia/Kolkata) | Result |
|---|---|---|---|
| A | 2026-03-10T14:30Z | 2026-03-10 20:00 | streak = 1 |
| B | 2026-03-11T10:30Z | 2026-03-11 16:00 | new local day, streak = 2 |
| C | 2026-03-11T21:30Z | 2026-03-12 03:00 | new local day, streak = 3 |
| D | 2026-03-12T17:30Z | 2026-03-12 23:00 | same local day as C, rejected as duplicate |

## How storage works

Every check-in row stores **two** things:
- `utcInstant` — the exact moment the check-in happened, in UTC.
- `localDate` — the calendar date that moment falls on, in the user's timezone, as a `DATE` column (`@db.Date` in Prisma — no time component).

The database has a **unique constraint** on `(habitId, localDate)`:

```prisma
model CheckIn {
  ...
  @@unique([habitId, localDate])
}
```

This means "one check-in per habit per local day" is enforced by Postgres itself, not just by application-level checks — a duplicate insert is rejected at the database level even if application code somehow tried to allow it. When this happens, Prisma throws an error with code `P2002` ("unique constraint violated"), which the check-in controller catches and turns into a clean `400` response.

## The check-in endpoint

`server/src/controllers/checkinController.js` is where everything connects:

1. Confirm the habit exists and belongs to the logged-in user.
2. Look up the user's timezone.
3. Determine the UTC instant — either a given `date` (for backfilling a past day) or the current moment (for "check in today"). Both cases run through the exact same logic from this point on.
4. Convert that instant to a local date string.
5. Reject if the local date is in the future, or before the habit's creation date (both comparisons are done on the `YYYY-MM-DD` strings directly, which sort/compare correctly as plain strings).
6. Attempt the insert; catch `P2002` for the duplicate-day case.
7. On success, re-fetch **all** check-ins for the habit and recompute both streaks from scratch.

Because backfilling and "check in today" share one code path, backfilling a date in the middle of an existing streak correctly recalculates both `currentStreak` and `longestStreak` — there's no special-case logic that could get out of sync.

## Frontend never decides streak state

The frontend only ever displays `currentStreak` / `longestStreak` exactly as returned by `GET /api/habits` (which computes them per-habit server-side) or by the check-in/backfill response. No streak math happens in React — this matches the assignment's explicit requirement that the frontend must never decide if a streak is alive.