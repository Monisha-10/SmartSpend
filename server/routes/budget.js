import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { getBudget, createOrUpdateBudget, updateBudget } from '../controllers/budgetController.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', getBudget);
router.post('/', createOrUpdateBudget);
router.put('/:id', updateBudget);

export default router;
