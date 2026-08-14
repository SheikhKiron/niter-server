import { Router } from 'express';
import {
  getOpportunities,
  getOpportunity,
  createOpportunity,
  updateOpportunity,
  deleteOpportunity,
} from '../controllers/opportunityController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.get('/', protect, getOpportunities);
router.get('/:id', protect, getOpportunity);
router.post('/', protect, createOpportunity);
router.put('/:id', protect, updateOpportunity);
router.delete('/:id', protect, deleteOpportunity);

export default router;
