import { clerkClient } from "@clerk/clerk-sdk-node";
import User from "../models/User.js";

// Protect Route with Clerk
export const protect = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res
        .status(401)
        .json({ message: "Unauthorized, no token provided." });
    }

    if (!process.env.CLERK_SECRET_KEY) {
      console.error("CRITICAL: CLERK_SECRET_KEY is missing!");
    }

    const decodedToken = await clerkClient.verifyToken(token);
    const clerkId = decodedToken.sub;

    // Find user in MongoDB
    let user = await User.findOne({ clerkId });

    // Auto-Sync: Create user if not exists
    if (!user) {
      try {
        const clerkUser = await clerkClient.users.getUser(clerkId);
        const username =
          clerkUser.username ||
          clerkUser.firstName ||
          `Player-${clerkId.substr(0, 8)}`;

        user = await User.create({
          clerkId,
          username,
        });
      } catch (err) {
        console.error("Error syncing user from Clerk:", err);
        // Fallback
        const timestamp = Date.now();
        user = await User.create({
          clerkId,
          username: `Player-${clerkId.substr(0, 5)}-${timestamp}`,
        });
      }
    }

    req.user = user;
    req.auth = decodedToken;
    next();
  } catch (error) {
    console.error("Authorization error:", error);
    return res.status(401).json({ message: "Unauthorized, invalid token." });
  }
};
