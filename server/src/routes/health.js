// ============================================================
// Health Check Route
// GET /api/health — Returns server status, timestamp, and uptime
// ============================================================
import { Router } from 'express';

const router = Router();

/**
 * GET /api/health
 */
router.get('/', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: `${Math.floor(process.uptime())}s`,
  });
});

export default router;
