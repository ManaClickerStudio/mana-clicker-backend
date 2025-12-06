import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  saveGame,
  loadGame,
  getLeaderboard,
} from "../controllers/gameController.js";

const router = express.Router();

router.post("/save", protect, saveGame);
router.get("/load", protect, loadGame);
router.get("/leaderboard", getLeaderboard);

export default router;
