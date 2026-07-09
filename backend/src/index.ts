import express, { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

// Routes
import authRoutes from './routes/authRoutes';
import tradeRoutes from './routes/tradeRoutes';
import goalRoutes from './routes/goalRoutes';
import analyticsRoutes from './routes/analyticsRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/trading-journal';

// Middlewares
app.use(cors({
  origin: '*', // In production, replace with frontend URL
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure uploads folder is served statically
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'OK', message: 'AI Trading Journal Server is healthy' });
});

app.get('/', (req: Request, res: Response) => {
  res.send('Welcome to Aura Trading Journal API Server. Active and healthy!');
});

app.get('/api', (req: Request, res: Response) => {
  res.send('Welcome to Aura Trading Journal API Server. Active and healthy!');
});

// Mounting API Routes
app.use('/api/auth', authRoutes);
app.use('/api/trades', tradeRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/analytics', analyticsRoutes);

// 404 Route handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handling middleware
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error'
  });
});

// Database connection & Server Startup
console.log('Connecting to MongoDB at:', MONGO_URI);
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Successfully connected to MongoDB.');
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('MongoDB connection failed:', err);
    console.log('Attempting to start server anyway (with mock DB fallback or waiting for DB reconnect)...');
    
    // In local environments, if MongoDB is not running, we still want the backend to start up 
    // so the frontend doesn't crash on initial load and can display clear setup instructions.
    app.listen(PORT, () => {
      console.log(`Server started in offline/no-db mode on port ${PORT}. Please check database connection!`);
    });
  });
