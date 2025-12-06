import fs from "fs/promises";
import path from "path";

// Global variable representing the path to the current directory
const __dirname = path.resolve();

// Paths to data files
const BUILDINGS_PATH = path.join(__dirname, "data", "buildings.json");
const UPGRADES_PATH = path.join(__dirname, "data", "upgrades.json");
const ACHIEVEMENTS_PATH = path.join(__dirname, "data", "achievements.json");

// Load the list of buildings
export async function getBuildings(req, res) {
  try {
    const data = await fs.readFile(BUILDINGS_PATH, "utf-8");
    res.status(200).json(JSON.parse(data));
  } catch (error) {
    console.error("Error loading buildings data:", error);
    res.status(500).json({ message: "Cannot load buildings data." });
  }
}

// Load the list of upgrades
export async function getUpgrades(req, res) {
  try {
    const data = await fs.readFile(UPGRADES_PATH, "utf-8");
    res.status(200).json(JSON.parse(data));
  } catch (error) {
    console.error("Error loading upgrades data:", error);
    res.status(500).json({ message: "Cannot load upgrades data." });
  }
}

// Load the list of achievements
export async function getAchievements(req, res) {
  try {
    const data = await fs.readFile(ACHIEVEMENTS_PATH, "utf-8");
    res.status(200).json(JSON.parse(data));
  } catch (error) {
    console.error("Error loading achievements data:", error);
    res.status(500).json({ message: "Cannot load achievements data." });
  }
}
