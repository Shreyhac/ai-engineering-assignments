import "./config/env.js";
import express from "express";
import { connectDB } from "./config/db.js";
import { chat, getConversations, getMessages } from "./controllers/tutor.js";

const app = express();
app.use(express.json());

app.post("/api/tutor/chat", chat);
app.get("/api/conversations", getConversations);
app.get("/api/conversations/:id/messages", getMessages);
app.use((req, res) => res.status(404).json({ error: "Route not found" }));

// Express 5 sends every error of a controller here, also from async functions such as database queries.
app.use((err, req, res, next) => {
  if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ error: "The request is not valid" });
  console.error("Server error:", err.name);
  res.status(500).json({ error: "The conversation could not be loaded or saved. Please try again." });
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
  console.log(`Coding tutor (memory: MongoDB): http://localhost:${PORT}`);
});
