import express from "express";
import {
  getBuildings,
  getUpgrades,
  getAchievements,
  getPermanentRunes,
  getTalents,
  getSurgeTypes,
} from "../controllers/dataController.js";

const router = express.Router();

// Core game data
router.get("/buildings", getBuildings);
router.get("/upgrades", getUpgrades);
router.get("/achievements", getAchievements);

// Prestige data
router.get("/permanentRunes", getPermanentRunes);

// Talent data
router.get("/talents", getTalents);

// Event data
router.get("/surgeTypes", getSurgeTypes);

export default router;
