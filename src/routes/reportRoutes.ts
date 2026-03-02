import { Router } from 'express';
import { getReports } from '../controllers/reportController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.get('/', authMiddleware, getReports);

export default router;
