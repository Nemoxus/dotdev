// ============================================================
// Bookmarks Routes (all require auth)
// POST   /api/bookmarks           — Add bookmark
// GET    /api/bookmarks           — List user's bookmarks
// DELETE /api/bookmarks/:articleId — Remove bookmark
// ============================================================
import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import Bookmark from '../models/Bookmark.js';
import User from '../models/User.js';

const router = Router();

// All bookmark routes require authentication
router.use(requireAuth);

/**
 * POST /api/bookmarks
 * Body: { articleId }
 */
router.post('/', async (req, res) => {
  try {
    const { articleId } = req.body;

    if (!articleId) {
      return res.status(400).json({ error: 'articleId is required' });
    }

    // Look up the MongoDB user by Firebase UID
    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (!user) {
      return res.status(404).json({ error: 'User not found. Please sync your profile first.' });
    }

    const bookmark = await Bookmark.create({
      userId: user._id,
      articleId,
    });

    res.status(201).json(bookmark);
  } catch (error) {
    // Duplicate bookmark
    if (error.code === 11000) {
      return res.status(409).json({ error: 'Article already bookmarked' });
    }
    console.error('❌ Error creating bookmark:', error.message);
    res.status(500).json({ error: 'Failed to create bookmark' });
  }
});

/**
 * GET /api/bookmarks
 * Returns user's bookmarks with populated article data.
 */
router.get('/', async (req, res) => {
  try {
    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const bookmarks = await Bookmark.find({ userId: user._id })
      .populate('articleId')
      .sort({ createdAt: -1 })
      .lean();

    // Filter out bookmarks whose articles have been TTL-deleted
    const validBookmarks = bookmarks.filter((b) => b.articleId !== null);

    res.json(validBookmarks);
  } catch (error) {
    console.error('❌ Error fetching bookmarks:', error.message);
    res.status(500).json({ error: 'Failed to fetch bookmarks' });
  }
});

/**
 * DELETE /api/bookmarks/:articleId
 */
router.delete('/:articleId', async (req, res) => {
  try {
    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const result = await Bookmark.findOneAndDelete({
      userId: user._id,
      articleId: req.params.articleId,
    });

    if (!result) {
      return res.status(404).json({ error: 'Bookmark not found' });
    }

    res.json({ message: 'Bookmark removed' });
  } catch (error) {
    console.error('❌ Error deleting bookmark:', error.message);
    res.status(500).json({ error: 'Failed to delete bookmark' });
  }
});

export default router;
