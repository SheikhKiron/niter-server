import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { Profile } from '../models/Profile';
import { User } from '../models/User';
import { Notification } from '../models/Notification';
import { MentorshipRequest } from '../models/MentorshipRequest';
import { Opportunity } from '../models/Opportunity';

export const getPendingVerifications = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    const pending = await Profile.find({
      verificationStatus: 'pending',
    }).populate('user', 'name email');
    res.status(200).json(pending);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch verifications.' });
  }
};

export const verifyAlumnus = async (req: AuthRequest, res: Response) => {
  try {
    const { alumnusId } = req.params;
    const { status } = req.body;
    if (!['verified', 'rejected'].includes(status))
      return res.status(400).json({ message: 'Invalid status.' });
    const profile = await Profile.findOneAndUpdate(
      { user: alumnusId },
      { verificationStatus: status },
      { new: true },
    );
    if (!profile)
      return res.status(404).json({ message: 'Profile not found.' });
    if (status === 'verified') {
      await User.findByIdAndUpdate(alumnusId, { isVerified: true });
    } else {
      await User.findByIdAndUpdate(alumnusId, { isVerified: false });
    }
    res.status(200).json({ message: 'Verification updated.', profile });
  } catch (error) {
    res.status(500).json({ message: 'Verification failed.' });
  }
};

// নতুন: সব অ্যালুমনাই তালিকা (ভেরিফাইড/পেন্ডিং/রিজেক্টেড সহ)
export const getAllAlumni = async (req: AuthRequest, res: Response) => {
  try {
    const alumni = await Profile.find()
      .populate('user', 'name email role')
      .sort({ createdAt: -1 });
    res.status(200).json(alumni);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch alumni.' });
  }
};

// নতুন: ইউজার ডিলিট (প্রোফাইল সহ)
export const deleteUser = async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.params;

    // Check if target user exists
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    // Delete associated data
    await Profile.findOneAndDelete({ user: userId });
    await MentorshipRequest.deleteMany({ studentId: userId });
    await MentorshipRequest.deleteMany({ alumnusId: userId });
    await Opportunity.deleteMany({ postedByAlumnusId: userId });
    await Notification.deleteMany({ recipient: userId });

    // Delete the user itself
    await User.findByIdAndDelete(userId);

    res
      .status(200)
      .json({ message: 'User and all associated data deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete user.' });
  }
};
