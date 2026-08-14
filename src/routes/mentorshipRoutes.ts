import { Router } from 'express';
import {
  createRequest,
  respondToRequest,
} from '../controllers/mentorshipController';
import { protect, authorize } from '../middleware/authMiddleware';
const router = Router();
router.post('/request', protect, authorize('student'), createRequest);
router.patch('/:id/respond', protect, authorize('alumnus'), respondToRequest);
export default router;
