import User from "../models/User.js";

// Save Game
export async function saveGame(req, res) {
  const userId = req.user._id;

  const {
    mana,
    totalManaEarned,
    baseManaPerClick,
    buildings,
    upgrades,
    achievements,
  } = req.body;

  try {
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        mana,
        totalManaEarned,
        baseManaPerClick,
        buildings,
        upgrades,
        achievements,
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

// Load Game
export async function loadGame(req, res) {
  const userState = req.user;

  try {
    res.status(200).json({
      id: userState._id,
      username: userState.username,
      mana: userState.mana,
      totalManaEarned: userState.totalManaEarned,
      baseManaPerClick: userState.baseManaPerClick,
      buildings: userState.buildings,
      upgrades: userState.upgrades,
      achievements: userState.achievements,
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

// Get Leaderboard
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
