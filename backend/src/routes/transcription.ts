import express from "express";
import { auth } from "../middlewares/auth";

const router = express.Router();

router.get("/token", auth, async (_req, res) => {
  try {
    console.log("KEY EXISTS?", !!process.env.ASSEMBLYAI_API_KEY);

    const response = await fetch(
      "https://streaming.assemblyai.com/v3/token?expires_in_seconds=300",
      {
        method: "GET",
            headers: {
            Authorization: process.env.ASSEMBLYAI_API_KEY || "",
            },
      }
    );

    const data: any = await response.json();
    console.log("ASSEMBLYAI RESPONSE:", response.status, data);

    if (!response.ok) {
      return res.status(500).json({ message: "Failed to get token", error: data });
    }
    res.json({ token: data.token });
  } catch (err) {
    console.error("TOKEN ERROR:", err);
    res.status(500).json({ message: "Token error" });
  }
});

export default router;