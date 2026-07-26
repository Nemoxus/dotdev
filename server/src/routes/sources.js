// ============================================================
// Sources Route
// GET /api/sources — Returns available sources with counts
// ============================================================
import { Router } from 'express';
import Article from '../models/Article.js';

const router = Router();

/**
 * GET /api/sources
 * Returns an array of { _id: 'sourceName', count: N }
 */
router.get('/', async (req, res) => {
  try {
    const sources = await Article.aggregate([
      {
        $group: {
          _id: '$source',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    res.json(sources);
  } catch (error) {
    console.error('❌ Error fetching sources:', error.message);
    res.status(500).json({ error: 'Failed to fetch sources' });
  }
});

export default router;
