import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { getAnalysis } from '../controllers/analysisController.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', getAnalysis);

export default router;
