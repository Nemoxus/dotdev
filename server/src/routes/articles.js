// ============================================================
// Articles Routes
// GET /api/articles      — Paginated, filterable, searchable
// GET /api/articles/:id  — Single article by ID
// ============================================================
import { Router } from 'express';
import Article from '../models/Article.js';

const router = Router();

/**
 * GET /api/articles
 *
 * Query params:
 *   page     — Page number (default 1)
 *   limit    — Items per page (default 20, max 100)
 *   category — Filter by category
 *   source   — Filter by source
 *   search   — Text search query
 *   sort     — Sort field (default: publishedAt)
 */
router.get('/', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    // Build filter object
    const filter = {};

    if (req.query.category) {
      filter.category = req.query.category;
    }

    if (req.query.source) {
      filter.source = req.query.source;
    }

    if (req.query.search) {
      filter.$text = { $search: req.query.search };
    }

    // Execute query with pagination
    const [articles, total] = await Promise.all([
      Article.find(filter)
        .sort({ publishedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Article.countDocuments(filter),
    ]);

    res.json({
      articles,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    console.error('❌ Error fetching articles:', error.message);
    res.status(500).json({ error: 'Failed to fetch articles' });
  }
});

/**
 * GET /api/articles/:id
 */
router.get('/:id', async (req, res) => {
  try {
    const article = await Article.findById(req.params.id).lean();

    if (!article) {
      return res.status(404).json({ error: 'Article not found' });
    }

    res.json(article);
  } catch (error) {
    console.error('❌ Error fetching article:', error.message);
    res.status(500).json({ error: 'Failed to fetch article' });
  }
});

export default router;
