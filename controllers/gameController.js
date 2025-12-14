import User from "../models/User.js";
import fs from "fs/promises";
import path from "path";

const __dirname = path.resolve();
const RUNES_PATH = path.join(__dirname, "data", "permanentRunes.json");

// Helper: Calculate Essence from total mana earned
function calculateEssenceGain(totalManaEarned, runeMultiplier = 1) {
  if (totalManaEarned < 1000000) return 0; // Minimum 1M mana required
  const baseEssence = Math.floor(Math.pow(Math.log10(totalManaEarned), 2.5));
  return Math.floor(baseEssence * runeMultiplier);
}

// Helper: Get rune multiplier for essence gain
function getEssenceMultiplier(permanentRunes) {
  let multiplier = 1;
  const wisdomCount = permanentRunes.filter((r) => r === "RuneOfWisdom").length;
  multiplier *= Math.pow(1.1, wisdomCount);
  return multiplier;
}

// Saves user game state
export async function saveGame(req, res) {
  const userId = req.user._id;

  const {
    mana,
    totalManaEarned,
    baseManaPerClick,
    clickCount,
    buildings,
    upgrades,
    achievements,
    activeBoosts,
    surgeStats,
    autoClicker,
    autoBuyer,
  } = req.body;

  try {
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        mana,
        totalManaEarned,
        baseManaPerClick,
        clickCount,
        buildings,
        upgrades,
        achievements,
        activeBoosts,
        surgeStats,
        autoClicker,
        autoBuyer,
      },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found." });
    }

    res.status(200).json({
      message: "Game saved successfully.",
      mana: updatedUser.mana,
      totalManaEarned: updatedUser.totalManaEarned,
    });
  } catch (error) {
    console.error("Error saving game:", error);
    res
      .status(500)
      .json({ message: "Internal server error while saving game." });
  }
}

// Loads user game state
export async function loadGame(req, res) {
  const userState = req.user;

  try {
    res.status(200).json({
      id: userState._id,
      username: userState.username,
      // Core stats
      mana: userState.mana,
      totalManaEarned: userState.totalManaEarned,
      baseManaPerClick: userState.baseManaPerClick,
      clickCount: userState.clickCount || 0,
      // Collections
      buildings: userState.buildings,
      upgrades: userState.upgrades,
      achievements: userState.achievements,
      // Prestige
      ascensionCount: userState.ascensionCount || 0,
      totalEssenceEarned: userState.totalEssenceEarned || 0,
      currentEssence: userState.currentEssence || 0,
      permanentRunes: userState.permanentRunes || [],
      ascensionHistory: userState.ascensionHistory || [],
      // Talents
      talents: userState.talents || [],
      // Artifacts
      artifacts: userState.artifacts || [],
      equippedArtifacts: userState.equippedArtifacts || [],
      // Active boosts
      activeBoosts: userState.activeBoosts || [],
      surgeStats: userState.surgeStats || {
        totalCaught: 0,
        goldenOrbsCaught: 0,
        clickFrenziesCaught: 0,
        buildingBoostsCaught: 0,
        luckyDropsCaught: 0,
        missedSurges: 0,
      },
      // Automation
      autoClicker: userState.autoClicker || {
        unlocked: false,
        enabled: false,
        level: 1,
      },
      autoBuyer: userState.autoBuyer || {
        unlocked: false,
        enabled: false,
        mode: "cheapest",
        targetBuilding: null,
        maxSpendPercent: 10,
      },
      // Meta
      lastPlayed: userState.updatedAt,
      createdAt: userState.createdAt,
    });
  } catch (error) {
    console.error("Error loading game:", error);
    res
      .status(500)
      .json({ message: "Internal server error while loading game." });
  }
}

// Performs ascension - resets progress in exchange for essence
export async function performAscension(req, res) {
  const userId = req.user._id;
  const userState = req.user;

  try {
    // Check minimum requirement
    if (userState.totalManaEarned < 1000000) {
      return res.status(400).json({
        message: "You need at least 1,000,000 total mana earned to ascend.",
      });
    }

    // Calculate essence gain
    const runeMultiplier = getEssenceMultiplier(userState.permanentRunes || []);
    const essenceGained = calculateEssenceGain(
      userState.totalManaEarned,
      runeMultiplier
    );

    // Load runes data for starting bonuses
    const runesData = JSON.parse(await fs.readFile(RUNES_PATH, "utf-8"));

    // Calculate starting mana from runes
    let startingMana = 0;
    const beginningsCount = (userState.permanentRunes || []).filter(
      (r) => r === "RuneOfBeginnings"
    ).length;
    if (beginningsCount > 0) {
      const beginningsRune = runesData.find((r) => r.id === "RuneOfBeginnings");
      if (beginningsRune) {
        startingMana = beginningsRune.effect.value * beginningsCount;
      }
    }

    // Calculate retained buildings from RuneOfMemory
    let retainedBuildings = {};
    const memoryCount = (userState.permanentRunes || []).filter(
      (r) => r === "RuneOfMemory"
    ).length;
    if (memoryCount > 0 && userState.buildings) {
      const retentionRate = 0.1 * memoryCount; // 10% per rune
      for (const [buildingId, count] of Object.entries(userState.buildings)) {
        const retained = Math.floor(count * retentionRate);
        if (retained > 0) {
          retainedBuildings[buildingId] = retained;
        }
      }
    }

    // Create ascension history entry
    const ascensionEntry = {
      date: new Date(),
      manaAtAscension: userState.totalManaEarned,
      essenceGained: essenceGained,
    };

    // Check if auto-clicker should be unlocked
    const hasAutomationRune = (userState.permanentRunes || []).includes(
      "RuneOfAutomation"
    );

    // Check if auto-buyer should be unlocked
    const hasWealthRune = (userState.permanentRunes || []).includes(
      "RuneOfWealth"
    );
    const meetsAscensionRequirement = (userState.ascensionCount || 0) >= 4; // Will be 5 after this ascension

    // Update user with reset state
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        mana: startingMana,
        totalManaEarned: 0,
        clickCount: 0,
        buildings: retainedBuildings,
        upgrades: [],
        $inc: {
          ascensionCount: 1,
          totalEssenceEarned: essenceGained,
          currentEssence: essenceGained,
        },
        $push: { ascensionHistory: ascensionEntry },
        activeBoosts: [],
        "autoClicker.unlocked": hasAutomationRune,
        "autoClicker.enabled": false,
        "autoBuyer.unlocked": hasWealthRune && meetsAscensionRequirement,
        "autoBuyer.enabled": false,
      },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found." });
    }

    // Return full user state (same format as loadGame)
    res.status(200).json({
      id: updatedUser._id,
      username: updatedUser.username,
      mana: updatedUser.mana,
      totalManaEarned: updatedUser.totalManaEarned,
      baseManaPerClick: updatedUser.baseManaPerClick,
      clickCount: updatedUser.clickCount || 0,
      buildings: updatedUser.buildings,
      upgrades: updatedUser.upgrades,
      achievements: updatedUser.achievements,
      ascensionCount: updatedUser.ascensionCount || 0,
      totalEssenceEarned: updatedUser.totalEssenceEarned || 0,
      currentEssence: updatedUser.currentEssence || 0,
      permanentRunes: updatedUser.permanentRunes || [],
      ascensionHistory: updatedUser.ascensionHistory || [],
      talents: updatedUser.talents || [],
      artifacts: updatedUser.artifacts || [],
      equippedArtifacts: updatedUser.equippedArtifacts || [],
      activeBoosts: updatedUser.activeBoosts || [],
      surgeStats: updatedUser.surgeStats || {
        totalCaught: 0,
        goldenOrbsCaught: 0,
        clickFrenziesCaught: 0,
        buildingBoostsCaught: 0,
        luckyDropsCaught: 0,
        missedSurges: 0,
      },
      autoClicker: updatedUser.autoClicker || {
        unlocked: false,
        enabled: false,
        level: 1,
      },
      autoBuyer: updatedUser.autoBuyer || {
        unlocked: false,
        enabled: false,
        mode: "cheapest",
        targetBuilding: null,
        maxSpendPercent: 10,
      },
      lastPlayed: updatedUser.updatedAt,
      createdAt: updatedUser.createdAt,
    });
  } catch (error) {
    console.error("Error performing ascension:", error);
    res
      .status(500)
      .json({ message: "Internal server error during ascension." });
  }
}

// Preview Essence gain without actually ascending
export async function previewAscension(req, res) {
  const userState = req.user;

  try {
    const runeMultiplier = getEssenceMultiplier(userState.permanentRunes || []);
    const essenceGained = calculateEssenceGain(
      userState.totalManaEarned,
      runeMultiplier
    );

    const canAscend = userState.totalManaEarned >= 1000000;

    res.status(200).json({
      canAscend,
      essenceGained,
      currentTotalMana: userState.totalManaEarned,
      minimumRequired: 1000000,
      currentEssence: userState.currentEssence || 0,
      ascensionCount: userState.ascensionCount || 0,
    });
  } catch (error) {
    console.error("Error previewing ascension:", error);
    res.status(500).json({ message: "Internal server error." });
  }
}

// Buy a Permanent Rune with Essence
export async function buyRune(req, res) {
  const userId = req.user._id;
  const userState = req.user;
  const { runeId } = req.body;

  if (!runeId) {
    return res.status(400).json({ message: "Rune ID is required." });
  }

  try {
    // Load runes data
    const runesData = JSON.parse(await fs.readFile(RUNES_PATH, "utf-8"));
    const rune = runesData.find((r) => r.id === runeId);

    if (!rune) {
      return res.status(404).json({ message: "Rune not found." });
    }

    // Check ascension requirement
    if (
      rune.requiredAscensions &&
      (userState.ascensionCount || 0) < rune.requiredAscensions
    ) {
      return res.status(400).json({
        message: `This rune requires ${rune.requiredAscensions} ascensions.`,
      });
    }

    // Check if already at max level
    const currentCount = (userState.permanentRunes || []).filter(
      (r) => r === runeId
    ).length;
    if (currentCount >= rune.maxLevel) {
      return res
        .status(400)
        .json({ message: "This rune is already at maximum level." });
    }

    // Check if user has enough essence
    const currentEssence = userState.currentEssence || 0;
    if (currentEssence < rune.cost) {
      return res.status(400).json({
        message: `Not enough Essence. Need ${rune.cost}, have ${currentEssence}.`,
      });
    }

    // Purchase the rune
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        $inc: { currentEssence: -rune.cost },
        $push: { permanentRunes: runeId },
      },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found." });
    }

    res.status(200).json({
      message: `Successfully purchased ${rune.name}!`,
      currentEssence: updatedUser.currentEssence,
      permanentRunes: updatedUser.permanentRunes,
    });
  } catch (error) {
    console.error("Error buying rune:", error);
    res
      .status(500)
      .json({ message: "Internal server error while buying rune." });
  }
}

// Buy a Talent with Essence
export async function buyTalent(req, res) {
  const userId = req.user._id;
  const userState = req.user;
  const { talentId } = req.body;

  if (!talentId) {
    return res.status(400).json({ message: "Talent ID is required." });
  }

  try {
    // Load talents data
    const talentsPath = path.join(__dirname, "data", "talents.json");
    const talentsData = JSON.parse(await fs.readFile(talentsPath, "utf-8"));
    const talent = talentsData.find((t) => t.id === talentId);

    if (!talent) {
      return res.status(404).json({ message: "Talent not found." });
    }

    // Check if already owned
    if ((userState.talents || []).includes(talentId)) {
      return res.status(400).json({ message: "Talent already owned." });
    }

    // Check prerequisites
    if (talent.requires && talent.requires.length > 0) {
      const userTalents = userState.talents || [];
      const missingReqs = talent.requires.filter(
        (req) => !userTalents.includes(req)
      );
      if (missingReqs.length > 0) {
        return res.status(400).json({
          message: `Missing prerequisite talents: ${missingReqs.join(", ")}`,
        });
      }
    }

    // Check essence cost
    const currentEssence = userState.currentEssence || 0;
    if (currentEssence < talent.essenceCost) {
      return res.status(400).json({
        message: `Not enough Essence. Need ${talent.essenceCost}, have ${currentEssence}.`,
      });
    }

    // Purchase talent
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        $inc: { currentEssence: -talent.essenceCost },
        $push: { talents: talentId },
      },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found." });
    }

    res.status(200).json({
      message: `Successfully learned ${talent.name}!`,
      currentEssence: updatedUser.currentEssence,
      talents: updatedUser.talents,
    });
  } catch (error) {
    console.error("Error buying talent:", error);
    res
      .status(500)
      .json({ message: "Internal server error while buying talent." });
  }
}

// Reset talents (refund partial essence)
export async function resetTalents(req, res) {
  const userId = req.user._id;
  const userState = req.user;

  try {
    if (!userState.talents || userState.talents.length === 0) {
      return res.status(400).json({ message: "No talents to reset." });
    }

    // Load talents data to calculate refund
    const talentsPath = path.join(__dirname, "data", "talents.json");
    const talentsData = JSON.parse(await fs.readFile(talentsPath, "utf-8"));

    let totalRefund = 0;
    for (const talentId of userState.talents) {
      const talent = talentsData.find((t) => t.id === talentId);
      if (talent) {
        totalRefund += Math.floor(talent.essenceCost * 0.75); // 75% refund
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        $inc: { currentEssence: totalRefund },
        talents: [],
      },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found." });
    }

    res.status(200).json({
      message: `Talents reset! Refunded ${totalRefund} Essence (75%).`,
      currentEssence: updatedUser.currentEssence,
      talents: updatedUser.talents,
    });
  } catch (error) {
    console.error("Error resetting talents:", error);
    res.status(500).json({ message: "Internal server error." });
  }
}

// Claim a Mana Surge reward
export async function claimSurge(req, res) {
  const userId = req.user._id;
  const { surgeType, reward } = req.body;

  if (!surgeType) {
    return res.status(400).json({ message: "Surge type is required." });
  }

  try {
    // Update surge stats based on type
    const statsUpdate = { "surgeStats.totalCaught": 1 };
    switch (surgeType) {
      case "GoldenOrb":
        statsUpdate["surgeStats.goldenOrbsCaught"] = 1;
        break;
      case "ClickFrenzy":
        statsUpdate["surgeStats.clickFrenziesCaught"] = 1;
        break;
      case "BuildingBoost":
        statsUpdate["surgeStats.buildingBoostsCaught"] = 1;
        break;
      case "LuckyDrop":
        statsUpdate["surgeStats.luckyDropsCaught"] = 1;
        break;
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $inc: statsUpdate },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found." });
    }

    res.status(200).json({
      message: `${surgeType} claimed!`,
      surgeStats: updatedUser.surgeStats,
    });
  } catch (error) {
    console.error("Error claiming surge:", error);
    res.status(500).json({ message: "Internal server error." });
  }
}

// Toggle Auto-Clicker
export async function toggleAutoClicker(req, res) {
  const userId = req.user._id;
  const userState = req.user;
  const { enabled } = req.body;

  try {
    if (!userState.autoClicker?.unlocked) {
      return res.status(400).json({ message: "Auto-Clicker not unlocked." });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { "autoClicker.enabled": enabled },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      message: `Auto-Clicker ${enabled ? "enabled" : "disabled"}.`,
      autoClicker: updatedUser.autoClicker,
    });
  } catch (error) {
    console.error("Error toggling auto-clicker:", error);
    res.status(500).json({ message: "Internal server error." });
  }
}

// Configure Auto-Buyer
export async function configureAutoBuyer(req, res) {
  const userId = req.user._id;
  const userState = req.user;
  const { enabled, mode, targetBuilding, maxSpendPercent } = req.body;

  try {
    if (!userState.autoBuyer?.unlocked) {
      return res.status(400).json({ message: "Auto-Buyer not unlocked." });
    }

    const updateFields = {};
    if (enabled !== undefined) updateFields["autoBuyer.enabled"] = enabled;
    if (mode) updateFields["autoBuyer.mode"] = mode;
    if (targetBuilding !== undefined)
      updateFields["autoBuyer.targetBuilding"] = targetBuilding;
    if (maxSpendPercent !== undefined)
      updateFields["autoBuyer.maxSpendPercent"] = Math.min(
        100,
        Math.max(1, maxSpendPercent)
      );

    const updatedUser = await User.findByIdAndUpdate(userId, updateFields, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      message: "Auto-Buyer configured.",
      autoBuyer: updatedUser.autoBuyer,
    });
  } catch (error) {
    console.error("Error configuring auto-buyer:", error);
    res.status(500).json({ message: "Internal server error." });
  }
}

// Gets leaderboard data
export async function getLeaderboard(req, res) {
  try {
    const topPlayers = await User.find()
      .sort({ totalManaEarned: -1 })
      .limit(100)
      .select("username totalManaEarned -_id");

    res.status(200).json(topPlayers);
  } catch (error) {
    console.error("Error getting leaderboard:", error);
    res
      .status(500)
      .json({ message: "Internal server error while getting leaderboard." });
  }
}
