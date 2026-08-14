import mongoose, { Schema } from 'mongoose';

const mentorshipRequestSchema = new Schema({
  studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  alumnusId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  message: String,
  status: {
    type: String,
    enum: ['pending', 'accepted', 'declined', 'expired'],
    default: 'pending',
  },
  threadId: { type: Schema.Types.ObjectId, ref: 'Thread' },
  createdAt: { type: Date, default: Date.now },
  respondedAt: Date,
});

export const MentorshipRequest = mongoose.model(
  'MentorshipRequest',
  mentorshipRequestSchema,
);
