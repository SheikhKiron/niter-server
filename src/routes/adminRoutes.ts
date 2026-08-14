import { Router } from 'express';
import {
  getPendingVerifications,
  verifyAlumnus,
  getAllAlumni,
  deleteUser,
} from '../controllers/adminController';
import { protect, authorize } from '../middleware/authMiddleware';

const router = Router();

router.get(
  '/verifications',
  protect,
  authorize('admin'),
  getPendingVerifications,
);
router.patch('/verify/:alumnusId', protect, authorize('admin'), verifyAlumnus);

// নতুন endpoints
router.get('/all-alumni', protect, authorize('admin'), getAllAlumni);
router.delete('/delete-user/:userId', protect, authorize('admin'), deleteUser);

export default router;
