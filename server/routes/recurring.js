import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { getRecurring, addRecurring, updateRecurring, deleteRecurring, processRecurring } from '../controllers/recurringController.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', getRecurring);
router.post('/', addRecurring);
router.put('/:id', updateRecurring);
router.delete('/:id', deleteRecurring);
router.post('/process', processRecurring);

export default router;
