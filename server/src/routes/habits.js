import express from 'express';
import { requireAuth } from "../middleware/authMiddleware.js";
import { createHabit, getHabits, deleteHabit } from '../controllers/habitController.js';
import { checkIn, getHistory } from '../controllers/checkinController.js';

const router = express.Router();

// every route here requires user login
router.post('/', requireAuth, createHabit);
router.get('/', requireAuth, getHabits);

router.delete('/:id', requireAuth, deleteHabit);

router.post('/:habitId/checkin', requireAuth, checkIn);
router.get('/:habitId/history', requireAuth, getHistory);

export default router;