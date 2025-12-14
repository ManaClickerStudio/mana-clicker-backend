import fs from "fs/promises";
import path from "path";

const __dirname = path.resolve();

// Data file paths
const BUILDINGS_PATH = path.join(__dirname, "data", "buildings.json");
const UPGRADES_PATH = path.join(__dirname, "data", "upgrades.json");
const ACHIEVEMENTS_PATH = path.join(__dirname, "data", "achievements.json");
const RUNES_PATH = path.join(__dirname, "data", "permanentRunes.json");
const TALENTS_PATH = path.join(__dirname, "data", "talents.json");
const SURGE_TYPES_PATH = path.join(__dirname, "data", "surgeTypes.json");

// Get list of buildings
export async function getBuildings(req, res) {
  try {
    const data = await fs.readFile(BUILDINGS_PATH, "utf-8");
    res.status(200).json(JSON.parse(data));
  } catch (error) {
    console.error("Error loading buildings data:", error);
    res.status(500).json({ message: "Cannot load buildings data." });
  }
}

// Get list of upgrades
export async function getUpgrades(req, res) {
  try {
    const data = await fs.readFile(UPGRADES_PATH, "utf-8");
    res.status(200).json(JSON.parse(data));
  } catch (error) {
    console.error("Error loading upgrades data:", error);
    res.status(500).json({ message: "Cannot load upgrades data." });
  }
}

// Get list of achievements
export async function getAchievements(req, res) {
  try {
    const data = await fs.readFile(ACHIEVEMENTS_PATH, "utf-8");
    res.status(200).json(JSON.parse(data));
  } catch (error) {
    console.error("Error loading achievements data:", error);
    res.status(500).json({ message: "Cannot load achievements data." });
  }
}

// Get list of Permanent Runes
export async function getPermanentRunes(req, res) {
  try {
    const data = await fs.readFile(RUNES_PATH, "utf-8");
    res.status(200).json(JSON.parse(data));
  } catch (error) {
    console.error("Error loading permanent runes data:", error);
    res.status(500).json({ message: "Cannot load permanent runes data." });
  }
}

// Get list of Talents
export async function getTalents(req, res) {
  try {
    const data = await fs.readFile(TALENTS_PATH, "utf-8");
    res.status(200).json(JSON.parse(data));
  } catch (error) {
    console.error("Error loading talents data:", error);
    res.status(500).json({ message: "Cannot load talents data." });
  }
}

// Get list of Mana Surge types
export async function getSurgeTypes(req, res) {
  try {
    const data = await fs.readFile(SURGE_TYPES_PATH, "utf-8");
    res.status(200).json(JSON.parse(data));
  } catch (error) {
    console.error("Error loading surge types data:", error);
    res.status(500).json({ message: "Cannot load surge types data." });
  }
}
