import { Router } from 'express';
import { getDashboardMetrics, getAdvancedAnalytics } from '../controllers/analyticsController';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

router.use(authenticateJWT);

router.get('/dashboard', getDashboardMetrics);
router.get('/advanced', getAdvancedAnalytics);

export default router;
