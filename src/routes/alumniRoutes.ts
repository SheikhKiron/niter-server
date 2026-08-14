import { Router } from 'express';
import {
  getAlumniDirectory,
  smartSearch,
  getRecommendations,
} from '../controllers/alumniController';
import { protect } from '../middleware/authMiddleware';
const router = Router();
router.get('/', protect, getAlumniDirectory);
router.post('/search', protect, smartSearch);
router.get('/recommendations', protect, getRecommendations);
export default router;
