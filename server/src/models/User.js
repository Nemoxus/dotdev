// ============================================================
// User Model
// - Links Firebase UID to MongoDB user document
// - Stores display info and category preferences
// ============================================================
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    firebaseUid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    displayName: {
      type: String,
      default: '',
      trim: true,
    },
    photoUrl: {
      type: String,
      default: '',
    },

    // User preferences
    preferences: {
      categories: {
        type: [String],
        enum: ['ai', 'webdev', 'startup', 'jobs', 'science', 'mobile', 'security', 'general'],
        default: ['ai', 'webdev', 'startup', 'jobs', 'science', 'mobile', 'security', 'general'],
      },
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model('User', userSchema);

export default User;
