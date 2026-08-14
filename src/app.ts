import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db';
import authRoutes from './routes/authRoutes';
import profileRoutes from './routes/profileRoutes';
import adminRoutes from './routes/adminRoutes';
import alumniRoutes from './routes/alumniRoutes';
import mentorshipRoutes from './routes/mentorshipRoutes';
import opportunityRoutes from './routes/opportunityRoutes';
import notificationRoutes from './routes/notificationRoutes';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
connectDB();

app.use('/api/auth', authRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/alumni', alumniRoutes);
app.use('/api/mentorship', mentorshipRoutes);
app.use('/api/opportunities', opportunityRoutes);
app.use('/api/notifications', notificationRoutes);

app.get('/', (req, res) => res.send('NITER Alumni Connect API'));
app.use((err: any, req: any, res: any, next: any) => {
  res
    .status(err.statusCode || 500)
    .json({ success: false, message: err.message || 'Internal Server Error' });
});
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
