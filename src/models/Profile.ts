import mongoose, { Schema } from 'mongoose';

const profileSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    bio: String,
    skills: [String],
    graduationYear: Number,
    currentCompany: String,
    designation: String,
    industry: String,
    experienceYears: Number,
    expertiseAreas: [String],
    linkedinUrl: String,
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
    batchYear: Number,
    careerInterests: [String],
    desiredIndustry: String,
  },
  { timestamps: true },
);

export const Profile = mongoose.model('Profile', profileSchema);
