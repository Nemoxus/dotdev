// ============================================================
// DotDev Server — Entry Point
//
// Initializes Express, MongoDB, Firebase, CORS,
// mounts all routes, starts cron scheduler,
// and handles graceful shutdown.
// ============================================================
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';

import connectDB from './config/db.js';
import initFirebase from './config/firebase.js';
import { startScheduler } from './cron/scheduler.js';

// Route imports
import healthRoutes from './routes/health.js';
import articleRoutes from './routes/articles.js';
import categoryRoutes from './routes/categories.js';
import sourceRoutes from './routes/sources.js';
import bookmarkRoutes from './routes/bookmarks.js';
import userRoutes from './routes/users.js';

// ── App Setup ────────────────────────────────────────────────
const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ────────────────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

// ── Routes ───────────────────────────────────────────────────
app.use('/api/health', healthRoutes);
app.use('/api/articles', articleRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/sources', sourceRoutes);
app.use('/api/bookmarks', bookmarkRoutes);
app.use('/api/users', userRoutes);

// Root route
app.get('/', (_req, res) => {
  res.json({
    name: 'DotDev API',
    version: '1.0.0',
    docs: '/api/health',
  });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('💥 Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// ── Start Server ─────────────────────────────────────────────
async function start() {
  try {
    // 1. Connect to MongoDB
    await connectDB();

    // 2. Initialize Firebase Admin
    initFirebase();

    // 3. Start Express server
    const server = app.listen(PORT, () => {
      console.log(`\n🚀 DotDev server running on port ${PORT}`);
      console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 http://localhost:${PORT}\n`);
    });

    // 4. Start cron scheduler
    startScheduler();

    // ── Graceful Shutdown ──────────────────────────────────────
    const shutdown = async (signal) => {
      console.log(`\n🛑 Received ${signal}. Shutting down gracefully...`);

      server.close(() => {
        console.log('🔌 HTTP server closed');
      });

      try {
        await mongoose.connection.close();
        console.log('🗄️  MongoDB connection closed');
      } catch (err) {
        console.error('❌ Error closing MongoDB connection:', err.message);
      }

      process.exit(0);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    console.error('💥 Failed to start server:', error);
    process.exit(1);
  }
}

start();
