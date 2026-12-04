import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db";
import authRoutes from "./routes/auth";
import meetingsRoutes from "./routes/meetings";
import transcriptionRoutes from "./routes/transcription";

dotenv.config();

const app = express();

app.use(cors({
  origin: ["http://localhost:3000", "http://localhost:3001"],
  credentials: true
}));
app.use(express.json());

// MongoDB connect
connectDB();

app.get("/health", (req, res) => {
  res.json({ success: true, message: "Vinxa Web backend is running" });
});

// Auth routes
app.use("/api/auth", authRoutes);
app.use("/api/meetings", meetingsRoutes);
app.use("/api/transcription", transcriptionRoutes);

export default app;