import mongoose from "mongoose";

const Schema = mongoose.Schema;

const userSchema = new Schema(
  {
    // Auth
    clerkId: {
      type: String,
      required: true,
      unique: true,
    },
    username: {
      type: String,
      // Username is now managed by Clerk/Frontend display, but we'll keep it for leaderboards
      required: false,
    },
    // User Stats
    mana: {
      type: Number,
      default: 0,
    },
    totalManaEarned: {
      type: Number,
      default: 0,
    },
    baseManaPerClick: {
      type: Number,
      default: 1,
    },
    // User Data
    buildings: {
      type: Object,
      default: {},
    },
    upgrades: {
      type: [String],
      default: [],
    },
    achievements: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;
