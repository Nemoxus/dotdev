// ============================================================
// Article Model
// - TTL index on scrapedAt (auto-delete after 7 days)
// - Unique index on url (deduplication)
// - Categories for filtering
// ============================================================
import mongoose from 'mongoose';

const articleSchema = new mongoose.Schema(
  {
    // Core content
    title: {
      type: String,
      required: true,
      trim: true,
    },
    url: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    thumbnail: {
      type: String,
      default: '',
    },

    // Source metadata
    source: {
      type: String,
      required: true,
      enum: [
        'hackernews',
        'reddit',
        'devto',
        'github',
        'techcrunch',
        'theverge',
        'arstechnica',
        'wired',
        'lobsters',
        'remotive',
      ],
    },
    sourceIcon: {
      type: String,
      default: '',
    },
    author: {
      type: String,
      default: 'Unknown',
    },

    // Categorization
    category: {
      type: String,
      required: true,
      enum: ['ai', 'webdev', 'startup', 'jobs', 'science', 'mobile', 'security', 'general'],
      default: 'general',
    },

    // Engagement metrics (optional, scraped where available)
    score: {
      type: Number,
      default: 0,
    },
    commentCount: {
      type: Number,
      default: 0,
    },
    commentUrl: {
      type: String,
      default: '',
    },

    // User reactions (aggregate counts)
    reactions: {
      fire: { type: Number, default: 0 },
      mindblown: { type: Number, default: 0 },
      lightbulb: { type: Number, default: 0 },
      eyes: { type: Number, default: 0 },
      funny: { type: Number, default: 0 },
    },

    // Timestamps
    publishedAt: {
      type: Date,
      default: Date.now,
    },
    scrapedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true, // adds createdAt, updatedAt
  }
);

// ── Indexes ─────────────────────────────────────────────────
// TTL index: auto-delete documents 7 days after scrapedAt
articleSchema.index({ scrapedAt: 1 }, { expireAfterSeconds: 604800 });

// Compound index for common queries
articleSchema.index({ category: 1, publishedAt: -1 });
articleSchema.index({ source: 1, publishedAt: -1 });

// Text index for search
articleSchema.index({ title: 'text', description: 'text' });

const Article = mongoose.model('Article', articleSchema);

export default Article;
