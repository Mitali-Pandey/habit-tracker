import { getLocalDate } from './localDay.js';

console.log('A:', getLocalDate('2026-03-10T14:30:00Z', 'Asia/Kolkata'));

console.log('B:', getLocalDate('2026-03-11T10:30:00Z', 'Asia/Kolkata'));

console.log('C:', getLocalDate('2026-03-11T21:30:00Z', 'Asia/Kolkata'));

console.log('D:', getLocalDate('2026-03-12T17:30:00Z', 'Asia/Kolkata'));