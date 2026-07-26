// ============================================================
// Users Routes (all require auth)
// POST /api/users/sync        — Create or update user from Firebase
// PUT  /api/users/preferences — Update category preferences
// GET  /api/users/me          — Get current user profile
// ============================================================
import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import User from '../models/User.js';

const router = Router();

// All user routes require authentication
router.use(requireAuth);

/**
 * POST /api/users/sync
 * Creates or updates the MongoDB user from Firebase auth data.
 * Body: { email, displayName, photoUrl }
 */
router.post('/sync', async (req, res) => {
  try {
    const { email, displayName, photoUrl } = req.body;
    const firebaseUid = req.user.uid;

    const user = await User.findOneAndUpdate(
      { firebaseUid },
      {
        $set: {
          email: email || req.user.email || '',
          displayName: displayName || req.user.name || '',
          photoUrl: photoUrl || req.user.picture || '',
        },
        $setOnInsert: {
          firebaseUid,
          preferences: {
            categories: ['ai', 'webdev', 'startup', 'jobs', 'science', 'mobile', 'security', 'general'],
          },
        },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
      }
    );

    res.json(user);
  } catch (error) {
    console.error('❌ Error syncing user:', error.message);
    res.status(500).json({ error: 'Failed to sync user' });
  }
});

/**
 * PUT /api/users/preferences
 * Updates the user's category preferences.
 * Body: { categories: ['ai', 'webdev', ...] }
 */
router.put('/preferences', async (req, res) => {
  try {
    const { categories } = req.body;

    if (!Array.isArray(categories)) {
      return res.status(400).json({ error: 'categories must be an array' });
    }

    const validCategories = ['ai', 'webdev', 'startup', 'jobs', 'science', 'mobile', 'security', 'general'];
    const filtered = categories.filter((c) => validCategories.includes(c));

    const user = await User.findOneAndUpdate(
      { firebaseUid: req.user.uid },
      { $set: { 'preferences.categories': filtered } },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found. Please sync your profile first.' });
    }

    res.json(user);
  } catch (error) {
    console.error('❌ Error updating preferences:', error.message);
    res.status(500).json({ error: 'Failed to update preferences' });
  }
});

/**
 * GET /api/users/me
 * Returns the current user's profile.
 */
router.get('/me', async (req, res) => {
  try {
    const user = await User.findOne({ firebaseUid: req.user.uid }).lean();

    if (!user) {
      return res.status(404).json({ error: 'User not found. Please sync your profile first.' });
    }

    res.json(user);
  } catch (error) {
    console.error('❌ Error fetching user:', error.message);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

export default router;
