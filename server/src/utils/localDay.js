// This function figures out what "local calendar day" a UTC timestamp
// falls on, for a given user's timezone.
//
// We need this because a check-in happens at some exact moment (UTC),
// but the user only cares about which day it counts for in THEIR timezone.
// Example: 9:30 PM UTC could be "today" for one user and "tomorrow" for
// another user in a different timezone.

import { DateTime } from 'luxon';

function getLocalDate(utcInstant, timezone) {
  // utcInstant is a JS Date object and imezone is a string like Asia/Kolkata
  
  const localDateTime = DateTime.fromJSDate(new Date(utcInstant), { zone: 'utc' })
    .setZone(timezone);
 
  return localDateTime.toISODate(); // We only care about the date part (year-month-day), not the time
}

export {getLocalDate}