import pkg from '@prisma/client';
const { PrismaClient } = pkg;
import { PrismaPg } from '@prisma/adapter-pg';
import { getLocalDate } from '../utils/localDay.js';
import { calculateStreaks } from '../utils/streaks.js';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// create a new habit for the logged-in user
async function createHabit(req, res) {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Habit name is required' });
    }

    const habit = await prisma.habit.create({
      data: {
        name,
        description: description || null,
        ownerId: req.userId, // comes from our auth middleware
      },
    });

    res.status(201).json(habit);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Something went wrong creating the habit' });
  }
}

// get all habits belonging to the logged-in user
async function getHabits(req, res) {
  try {
    const habits = await prisma.habit.findMany({
      where: { ownerId: req.userId },
    });

    const user = await prisma.user.findUnique({ where: { id: req.userId } });

    // for each habit, fetch its check-ins and calculate streaks
    const habitsWithStreaks = await Promise.all(
      habits.map(async (habit) => {
        const checkIns = await prisma.checkIn.findMany({ where: { habitId: habit.id } });
        const localDates = checkIns.map(c => getLocalDate(c.utcInstant, user.timezone));
        const streaks = calculateStreaks(localDates, user.timezone);

        return { ...habit, ...streaks };
      })
    );

    res.status(200).json(habitsWithStreaks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Something went wrong fetching habits' });
  }
}
// delete a habit - only if it belongs to the logged-in user
async function deleteHabit(req, res) {
  try {
    const { id } = req.params;

    const habit = await prisma.habit.findUnique({ where: { id } });

    if (!habit) {
      return res.status(404).json({ error: 'Habit not found' });
    }

    if (habit.ownerId !== req.userId) {
      return res.status(403).json({ error: 'You do not own this habit' });
    }

    await prisma.habit.delete({ where: { id } });

    res.status(200).json({ message: 'Habit deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Something went wrong deleting the habit' });
  }
}

export { createHabit, getHabits, deleteHabit };