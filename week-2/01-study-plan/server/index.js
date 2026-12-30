import "./config/env.js";
import express from "express";
import { connectDB } from "./config/db.js";
import goals from "./routes/goals.js";
import plans from "./routes/plans.js";

const app = express();
app.use(express.json({ limit: "300kb" })); // a plan can have 50,000 characters, and some need more than one byte

app.get("/", (req, res) => res.json({ message: "StudyPilot API is running" }));
app.use("/api/goals", goals);
app.use("/api/plans", plans);
app.use((req, res) => res.status(404).json({ error: "Route not found" }));

// Express 5 sends every error of a controller here, also from async functions.
app.use((err, req, res, next) => {
  if (err.name === "ValidationError" || err.name === "CastError") return res.status(400).json({ error: err.message });
  if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ error: "The request body is not valid" });
  console.error("Server error:", err.name);
  res.status(500).json({ error: "Server error" });
});

try {
  await connectDB();
} catch (err) {
  console.error("Database startup failed:", err.message);
  process.exit(1);
}

const PORT = process.env.PORT || 8082;
app.listen(PORT, (err) => {
  if (err) throw err; // for example: the port is already in use
  console.log(`StudyPilot API: http://localhost:${PORT}`);
});
