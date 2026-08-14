import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { MentorshipRequest } from '../models/MentorshipRequest';
import { Notification } from '../models/Notification';

export const createRequest = async (req: AuthRequest, res: Response) => {
  try {
    const { alumnusId, message } = req.body;
    if (!alumnusId || !message)
      return res.status(400).json({ message: 'Missing fields.' });
    // Check duplicate pending request
    const existing = await MentorshipRequest.findOne({
      studentId: req.user?.id,
      alumnusId,
      status: 'pending',
    });
    if (existing)
      return res.status(409).json({ message: 'Request already pending.' });
    const request = await MentorshipRequest.create({
      studentId: req.user?.id,
      alumnusId,
      message,
    });
    await Notification.create({
      recipient: alumnusId,
      type: 'mentorship',
      title: 'New mentorship request',
      message: `You have a new request from student ${req.user?.name}`,
    });
    res.status(201).json({ message: 'Request sent.', request });
  } catch (error) {
    res.status(400).json({ message: 'Failed to send request.' });
  }
};

export const respondToRequest = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // accepted or declined
    const request = await MentorshipRequest.findById(id);
    if (!request)
      return res.status(404).json({ message: 'Request not found.' });
    if (request.alumnusId.toString() !== req.user?.id)
      return res.status(403).json({ message: 'Forbidden.' });
    if (status === 'accepted') {
      request.status = 'accepted';
      // Could create thread here
    } else if (status === 'declined') {
      request.status = 'declined';
    } else {
      return res.status(400).json({ message: 'Invalid status.' });
    }
    request.respondedAt = new Date();
    await request.save();
    await Notification.create({
      recipient: request.studentId,
      type: 'mentorship',
      title: 'Request updated',
      message: `Your request was ${status}.`,
    });
    res.status(200).json({ message: 'Request updated.', request });
  } catch (error) {
    res.status(500).json({ message: 'Failed to respond.' });
  }
};
