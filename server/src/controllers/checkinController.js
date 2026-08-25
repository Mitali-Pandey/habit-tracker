import pkg from '@prisma/client';
const { PrismaClient } = pkg;
import { PrismaPg } from '@prisma/adapter-pg';
import { getLocalDate } from '../utils/localDay.js';
import { calculateStreaks } from '../utils/streaks.js';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function checkIn(req, res) {
  try {
    const { habitId } = req.params;
    const { date } = req.body || {} ; // optional - if not given, use today (UTC now)

    const habit = await prisma.habit.findUnique({ where: { id: habitId } });
    if (!habit) {
      return res.status(404).json({ error: 'Habit not found' });
    }
    if (habit.ownerId !== req.userId) {
      return res.status(403).json({ error: 'You do not own this habit' });
    }

    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    const timezone = user.timezone;

    // if a date wasn't given, use the current moment
    const utcInstant = date ? new Date(date) : new Date();

    // figure out what LOCAL day this check-in counts for
    const localDateStr = getLocalDate(utcInstant, timezone);
    const localDate = new Date(localDateStr); // Prisma needs a Date object for @db.Date

    // reject future dates (in the user's local time)
    const todayLocal = getLocalDate(new Date(), timezone);
    if (localDateStr > todayLocal) {
      return res.status(400).json({ error: 'Cannot check in for a future date' });
    }

    // reject dates before the habit was created
    const habitCreatedLocal = getLocalDate(habit.createdAt, timezone);
    if (localDateStr < habitCreatedLocal) {
      return res.status(400).json({ error: 'Cannot check in before the habit was created' });
    }

    // try to create the check-in - DB unique constraint blocks duplicates
    try {
      await prisma.checkIn.create({
        data: {
          habitId,
          utcInstant,
          localDate,
        },
      });
    } catch (dbError) {
      if (dbError.code === 'P2002') {
        // this is Prisma's code for "unique constraint violated"
        return res.status(400).json({ error: 'Already checked in for this day' });
      }
      throw dbError;
    }

    // recompute streaks with the new check-in included
    const allCheckIns = await prisma.checkIn.findMany({ where: { habitId } });
    const localDates = allCheckIns.map(c => getLocalDate(c.utcInstant, timezone));
    const streaks = calculateStreaks(localDates, timezone);

    res.status(201).json({ message: 'Checked in', ...streaks });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Something went wrong during check-in' });
  }
}

// get all check-in dates for a habit (history view)
async function getHistory(req, res) {
  try {
    const { habitId } = req.params;

    const habit = await prisma.habit.findUnique({ where: { id: habitId } });
    if (!habit) {
      return res.status(404).json({ error: 'Habit not found' });
    }
    if (habit.ownerId !== req.userId) {
      return res.status(403).json({ error: 'You do not own this habit' });
    }

    const checkIns = await prisma.checkIn.findMany({
      where: { habitId },
      orderBy: { localDate: 'desc' },
    });

    res.status(200).json(checkIns);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Something went wrong fetching history' });
  }
}

export { checkIn, getHistory };