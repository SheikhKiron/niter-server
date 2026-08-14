import { Response } from 'express';
import { z } from 'zod';
import { AuthRequest } from '../middleware/authMiddleware';
import { Opportunity } from '../models/Opportunity';
import { Profile } from '../models/Profile';

// Validation schemas
const createOpportunitySchema = z.object({
  type: z.enum(['internship', 'job', 'training', 'workshop']),
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  company: z.string().optional(),
  applyLink: z.string().url('Invalid URL').optional(),
  contactInfo: z.string().optional(),
  expiresAt: z.string().optional(),
});

const updateOpportunitySchema = createOpportunitySchema.partial(); // All fields optional for update

export const getOpportunities = async (req: AuthRequest, res: Response) => {
  try {
    const filter: any = { status: 'active' };
    if (req.query.type) filter.type = req.query.type;
    const opportunities = await Opportunity.find(filter).sort({ postedAt: -1 });
    res.status(200).json(opportunities);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch opportunities' });
  }
};

export const getOpportunity = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const opportunity = await Opportunity.findById(id);
    if (!opportunity)
      return res.status(404).json({ message: 'Opportunity not found.' });
    res.status(200).json(opportunity);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch opportunity.' });
  }
};

export const createOpportunity = async (req: AuthRequest, res: Response) => {
  try {
    const validatedData = createOpportunitySchema.parse(req.body);

    if (req.user?.role !== 'alumnus') {
      return res
        .status(403)
        .json({ message: 'Only alumni can post opportunities' });
    }

    const profile = await Profile.findOne({ user: req.user?.id });
    if (!profile || profile.verificationStatus !== 'verified') {
      return res
        .status(403)
        .json({ message: 'You must be a verified alumnus to post' });
    }

    const opportunity = await Opportunity.create({
      postedByAlumnusId: req.user?.id,
      ...validatedData,
    });

    res
      .status(201)
      .json({ message: 'Opportunity created successfully', opportunity });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res
        .status(400)
        .json({
          message: 'Validation failed',
          errors: error.errors.map(e => e.message),
        });
    }
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const updateOpportunity = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const validatedData = updateOpportunitySchema.parse(req.body);

    const opportunity = await Opportunity.findById(id);
    if (!opportunity)
      return res.status(404).json({ message: 'Opportunity not found.' });

    // Check if the user is the owner
    if (opportunity.postedByAlumnusId.toString() !== req.user?.id) {
      return res
        .status(403)
        .json({ message: 'You can only edit your own posts' });
    }

    // Optionally, ensure only verified alumni can update (but since it's already posted, they are verified)
    const updatedOpportunity = await Opportunity.findByIdAndUpdate(
      id,
      { ...validatedData },
      { new: true },
    );

    res
      .status(200)
      .json({
        message: 'Opportunity updated successfully',
        opportunity: updatedOpportunity,
      });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res
        .status(400)
        .json({
          message: 'Validation failed',
          errors: error.errors.map(e => e.message),
        });
    }
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const deleteOpportunity = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const opportunity = await Opportunity.findById(id);
    if (!opportunity)
      return res.status(404).json({ message: 'Opportunity not found.' });

    // Check if the user is the owner
    if (opportunity.postedByAlumnusId.toString() !== req.user?.id) {
      return res
        .status(403)
        .json({ message: 'You can only delete your own posts' });
    }

    await Opportunity.findByIdAndDelete(id);
    res.status(200).json({ message: 'Opportunity deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};
