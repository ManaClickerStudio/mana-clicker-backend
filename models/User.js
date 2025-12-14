import mongoose from "mongoose";

const Schema = mongoose.Schema;

// User Schema - stores player game data
const userSchema = new Schema(
  {
    // === AUTH ===
    clerkId: {
      type: String,
      required: true,
      unique: true,
    },
    username: {
      type: String,
      required: false,
    },

    // === CORE STATS ===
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
    clickCount: {
      type: Number,
      default: 0,
    },

    // === COLLECTIONS ===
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

    // === PRESTIGE SYSTEM ===
    ascensionCount: {
      type: Number,
      default: 0,
    },
    totalEssenceEarned: {
      type: Number,
      default: 0,
    },
    currentEssence: {
      type: Number,
      default: 0,
    },
    permanentRunes: {
      type: [String],
      default: [],
    },
    ascensionHistory: [
      {
        date: { type: Date, default: Date.now },
        manaAtAscension: { type: Number, default: 0 },
        essenceGained: { type: Number, default: 0 },
      },
    ],

    // === TALENTS ===
    talents: {
      type: [String],
      default: [],
    },

    // === ARTIFACTS ===
    artifacts: {
      type: [
        {
          id: String,
          name: String,
          rarity: String,
          bonuses: [
            {
              type: String,
              value: Number,
            },
          ],
        },
      ],
      default: [],
    },
    equippedArtifacts: {
      type: [String],
      default: [],
    },

    // === ACTIVE EVENTS / BOOSTS ===
    activeBoosts: {
      type: [
        {
          type: String,
          multiplier: Number,
          expiresAt: Date,
          target: String,
        },
      ],
      default: [],
    },
    surgeStats: {
      totalCaught: { type: Number, default: 0 },
      goldenOrbsCaught: { type: Number, default: 0 },
      clickFrenziesCaught: { type: Number, default: 0 },
      buildingBoostsCaught: { type: Number, default: 0 },
      luckyDropsCaught: { type: Number, default: 0 },
      missedSurges: { type: Number, default: 0 },
    },

    // === AUTOMATION ===
    autoClicker: {
      unlocked: { type: Boolean, default: false },
      enabled: { type: Boolean, default: false },
      level: { type: Number, default: 1 },
    },
    autoBuyer: {
      unlocked: { type: Boolean, default: false },
      enabled: { type: Boolean, default: false },
      mode: { type: String, default: "cheapest" },
      targetBuilding: { type: String, default: null },
      maxSpendPercent: { type: Number, default: 10 },
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;
