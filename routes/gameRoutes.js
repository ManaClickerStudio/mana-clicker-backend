import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  saveGame,
  loadGame,
  getLeaderboard,
  performAscension,
  previewAscension,
  buyRune,
  buyTalent,
  resetTalents,
  claimSurge,
  toggleAutoClicker,
  configureAutoBuyer,
} from "../controllers/gameController.js";

const router = express.Router();

// Core game routes
router.post("/save", protect, saveGame);
router.get("/load", protect, loadGame);
router.get("/leaderboard", getLeaderboard);

// Prestige routes
router.post("/ascend", protect, performAscension);
router.get("/ascend/preview", protect, previewAscension);
router.post("/rune/buy", protect, buyRune);

// Talent routes
router.post("/talent/buy", protect, buyTalent);
router.post("/talent/reset", protect, resetTalents);

// Event routes
router.post("/surge/claim", protect, claimSurge);

// Automation routes
router.post("/autoclicker/toggle", protect, toggleAutoClicker);
router.post("/autobuyer/configure", protect, configureAutoBuyer);

export default router;
