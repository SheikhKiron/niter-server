import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { Profile } from '../models/Profile';
import { User } from '../models/User';

export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.params;
    const profile = await Profile.findOne({ user: userId }).populate(
      'user',
      'name email role',
    );
    if (!profile)
      return res.status(404).json({ message: 'Profile not found.' });
    res.status(200).json(profile);
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

export const upsertProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const profileData = req.body;
    if (req.user?.role === 'alumnus') {
      profileData.verificationStatus = 'pending';
      await User.findByIdAndUpdate(userId, { isVerified: false });
    }
    let profile = await Profile.findOne({ user: userId });
    if (profile) {
      profile = await Profile.findOneAndUpdate({ user: userId }, profileData, {
        new: true,
      });
    } else {
      profile = await Profile.create({ ...profileData, user: userId });
    }
    res.status(200).json({ message: 'Profile saved.', profile });
  } catch (error) {
    res.status(400).json({ message: 'Failed to save profile.' });
  }
};
