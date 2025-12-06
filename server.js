import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";
import gameRoutes from "./routes/gameRoutes.js";
import dataRoutes from "./routes/dataRoutes.js";

// Load Environment Variables
dotenv.config();

// Create Express App
const app = express();

// Port and MongoDB Connection String
const PORT = process.env.PORT || 4000;
const MONGODB_URI = process.env.MONGODB_URI;

// JSON Body Parser Middleware
app.use(express.json());

// CORS Middleware
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
  })
);

// Connect to MongoDB
mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("✅ Connected to MongoDB");
  })
  .catch((err) => {
    console.error("❌ MongoDB Connection Error:", err);
  });

// Root Route
app.get("/", (req, res) => {
  res.status(200).json({ message: "Mana Clicker Backend is running" });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/game", gameRoutes);
app.use("/api/data", dataRoutes);

// Start the Server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`🔗 Your local address: http://localhost:${PORT}`);
});
