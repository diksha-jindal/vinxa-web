import express from "express";
import Meeting from "../models/Meeting";
import { auth, AuthRequest } from "../middlewares/auth";

const router = express.Router();

// POST /api/meetings - Nayi meeting banao
router.post("/", auth, async (req: AuthRequest, res) => {
  try {
    const meeting = await Meeting.create({
      userId: req.userId,
      title: req.body.title || "Untitled Meeting",
      recordingSource: req.body.recordingSource || "mic",
      status: "created",
    });
    res.status(201).json(meeting);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/meetings - Meri saari meetings
router.get("/", auth, async (req: AuthRequest, res) => {
  const meetings = await Meeting.find({ userId: req.userId }).sort({ createdAt: -1 });
  res.json(meetings);
});

// GET /api/meetings/:id - Ek meeting
router.get("/:id", auth, async (req: AuthRequest, res) => {
  const meeting = await Meeting.findOne({ _id: req.params.id, userId: req.userId });
  if (!meeting) return res.status(404).json({ message: "Meeting not found" });
  res.json(meeting);
});

export default router;