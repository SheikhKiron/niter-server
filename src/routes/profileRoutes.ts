import { Router } from 'express';
import { getProfile, upsertProfile } from '../controllers/profileController';
import { protect } from '../middleware/authMiddleware';
const router = Router();
router.get('/:userId', protect, getProfile);
router.put('/', protect, upsertProfile);
export default router;
