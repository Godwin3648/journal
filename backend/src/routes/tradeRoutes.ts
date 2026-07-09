import { Router } from 'express';
import { createTrade, getTrades, getTradeById, updateTrade, deleteTrade } from '../controllers/tradeController';
import { authenticateJWT } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

const uploadFields = upload.fields([
  { name: 'beforeImage', maxCount: 1 },
  { name: 'duringImage', maxCount: 1 },
  { name: 'afterImage', maxCount: 1 }
]);

router.use(authenticateJWT);

router.post('/', uploadFields, createTrade);
router.get('/', getTrades);
router.get('/:id', getTradeById);
router.put('/:id', uploadFields, updateTrade);
router.delete('/:id', deleteTrade);

export default router;
