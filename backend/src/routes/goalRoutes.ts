import { Router } from 'express';
import { createGoal, getActiveGoal } from '../controllers/goalController';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

router.use(authenticateJWT);

router.post('/', createGoal);
router.get('/active', getActiveGoal);

export default router;
