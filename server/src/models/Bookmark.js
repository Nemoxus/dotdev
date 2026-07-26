// ============================================================
// Bookmark Model
// - userId + articleId compound unique index
// - References User and Article collections
// ============================================================
import mongoose from 'mongoose';

const bookmarkSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    articleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Article',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound unique index — a user can bookmark an article only once
bookmarkSchema.index({ userId: 1, articleId: 1 }, { unique: true });

// Index for fast user bookmark lookups
bookmarkSchema.index({ userId: 1, createdAt: -1 });

const Bookmark = mongoose.model('Bookmark', bookmarkSchema);

export default Bookmark;
