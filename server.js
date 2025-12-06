import express from "express";
import cors from "cors";
import dotenv from "dotenv";

// Environment variables
dotenv.config();

// Express app
const app = express();

// Port and MongoDB URI
const PORT = process.env.PORT || 3000;

// JSON Middleware
app.use(express.json());

// CORS
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
  })
);

// Server Start
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`🔗 Your local address: http://localhost:${PORT}`);
});
