import { Router } from 'express';
import { runCronManually, getCronStatus } from '../controllers/cronController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// GET /api/cron/status - Get cron job status (protected)
router.get('/status', authenticate, getCronStatus);

// POST /api/cron/run - Manually trigger cron job (protected)
router.post('/run', authenticate, runCronManually);

export default router;
