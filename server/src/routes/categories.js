// ============================================================
// Categories Route
// GET /api/categories — Returns available categories with counts
// ============================================================
import { Router } from 'express';
import Article from '../models/Article.js';

const router = Router();

/**
 * GET /api/categories
 * Returns an array of { _id: 'categoryName', count: N }
 */
router.get('/', async (req, res) => {
  try {
    const categories = await Article.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    res.json(categories);
  } catch (error) {
    console.error('❌ Error fetching categories:', error.message);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

export default router;
