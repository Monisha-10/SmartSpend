import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { getGoals, addGoal, updateGoal, deleteGoal } from '../controllers/goalsController.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', getGoals);
router.post('/', addGoal);
router.put('/:id', updateGoal);
router.delete('/:id', deleteGoal);

export default router;
