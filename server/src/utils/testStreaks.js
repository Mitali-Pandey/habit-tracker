import { calculateStreaks } from './streaks.js';
import { DateTime } from 'luxon';

// same 3 unique days from the assignment's worked example
const dates = ['2026-03-10', '2026-03-11', '2026-03-12'];
console.log(calculateStreaks(dates, 'Asia/Kolkata'));

// test a broken streak case
const datesWithGap = ['2026-01-01', '2026-01-02', '2026-01-05', '2026-01-06'];
console.log(calculateStreaks(datesWithGap, 'Asia/Kolkata'));

// test with today's actual date, to check currentStreak logic
const today = DateTime.now().setZone('Asia/Kolkata').toISODate();
const yesterday = DateTime.now().setZone('Asia/Kolkata').minus({ days: 1 }).toISODate();
const dayBefore = DateTime.now().setZone('Asia/Kolkata').minus({ days: 2 }).toISODate();

console.log(calculateStreaks([dayBefore, yesterday, today], 'Asia/Kolkata'));