import express from "express";
import {
  getBuildings,
  getUpgrades,
  getAchievements,
} from "../controllers/dataController.js";

const router = express.Router();

router.get("/buildings", getBuildings);
router.get("/upgrades", getUpgrades);
router.get("/achievements", getAchievements);

export default router;
