// import express from "express";

// const app = express();

// // Parse JSON request bodies
// app.use(express.json());

// // Health check - used to verify backend is running
// app.get("/health", (_req, res) => {
//   res.status(200).json({
//     success: true,
//     message: "Vinxa Web backend is running",
//     timestamp: new Date().toISOString(),
//   });
// });

// export default app;

import express from "express";
import cors from "cors";

const app = express();

app.use(cors({
  origin: "http://localhost:3000",
  credentials: true
}));
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ success: true, message: "Vinxa Web backend is running" });
});

export default app;