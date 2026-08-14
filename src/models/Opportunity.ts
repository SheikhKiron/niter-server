import mongoose, { Schema } from 'mongoose';

const opportunitySchema = new Schema({
  postedByAlumnusId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: ['internship', 'job', 'training', 'workshop'],
    required: true,
  },
  title: { type: String, required: true },
  description: { type: String, required: true },
  company: String,
  applyLink: String,
  contactInfo: String,
  postedAt: { type: Date, default: Date.now },
  expiresAt: Date,
  status: {
    type: String,
    enum: ['active', 'closed', 'removed'],
    default: 'active',
  },
});

export const Opportunity = mongoose.model('Opportunity', opportunitySchema);
