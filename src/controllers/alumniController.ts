import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { Profile } from '../models/Profile';

export const getAlumniDirectory = async (req: AuthRequest, res: Response) => {
  try {
    const { department, graduationYear, industry, company, skills } = req.query;
    const filter: any = { verificationStatus: 'verified' };
    if (department) filter['user.department'] = department; // If user has department field
    if (graduationYear) filter.graduationYear = Number(graduationYear);
    if (industry) filter.industry = { $regex: industry, $options: 'i' };
    if (company) filter.currentCompany = { $regex: company, $options: 'i' };
    if (skills) filter.skills = { $in: skills.toString().split(',') };

    // Populate user
    const alumni = await Profile.find(filter).populate('user', 'name email');
    res.status(200).json(alumni);
  } catch (error) {
    res.status(500).json({ message: 'Search failed.' });
  }
};

export const smartSearch = async (req: AuthRequest, res: Response) => {
  try {
    const { query } = req.body;
    if (!query) return res.status(400).json({ message: 'Query required.' });
    // Basic parsing: extract keywords, industry, experience
    const searchRegex = new RegExp(query, 'i');
    const filter: any = { verificationStatus: 'verified' };
    // Simple heuristic: check if query contains "experience" to set min experience
    const experienceMatch = query.match(/(\d+)\+?\s*years?/i);
    if (experienceMatch)
      filter.experienceYears = { $gte: Number(experienceMatch[1]) };
    // For other fields just search text in bio, skills, designation, currentCompany
    filter.$or = [
      { designation: searchRegex },
      { currentCompany: searchRegex },
      { skills: searchRegex },
      { industry: searchRegex },
      { expertiseAreas: searchRegex },
    ];
    const results = await Profile.find(filter).populate('user', 'name email');
    res.status(200).json({ results, detectedFilters: filter });
  } catch (error) {
    res.status(500).json({ message: 'Smart search failed.' });
  }
};

export const getRecommendations = async (req: AuthRequest, res: Response) => {
  try {
    // Rule-based: match student profile with alumni based on skills, industry, department
    const studentProfile = await Profile.findOne({ user: req.user?.id });
    if (!studentProfile)
      return res.status(404).json({ message: 'Student profile not found.' });
    const { skills = [], desiredIndustry } = studentProfile;
    const alumni = await Profile.find({
      verificationStatus: 'verified',
    }).populate('user', 'name email');
    // Score by skill overlap and industry match
    const scored = alumni
      .map(profile => {
        let score = 0;
        if (
          desiredIndustry &&
          profile.industry?.toLowerCase() === desiredIndustry.toLowerCase()
        )
          score += 3;
        if (skills.length > 0 && profile.skills) {
          const overlap = profile.skills.filter(s => skills.includes(s)).length;
          score += overlap * 2;
        }
        if (profile.experienceYears)
          score += Math.min(profile.experienceYears, 5);
        return { profile, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map(item => item.profile);
    res.status(200).json(scored);
  } catch (error) {
    res.status(500).json({ message: 'Recommendation failed.' });
  }
};
