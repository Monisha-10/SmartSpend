import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { getIncome, addIncome, updateIncome, deleteIncome } from '../controllers/incomeController.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', getIncome);
router.post('/', addIncome);
router.put('/:id', updateIncome);
router.delete('/:id', deleteIncome);

export default router;
