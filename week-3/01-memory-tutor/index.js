import "./config/env.js";
import express from "express";
import { chat, clearConversation } from "./controllers/tutor.js";
import { stageName } from "./services/memory/index.js";

const app = express();
app.use(express.json());

app.post("/api/tutor/chat", chat);
app.delete("/api/tutor/conversations/:id", clearConversation);
app.use((req, res) => res.status(404).json({ error: "Route not found" }));

// Express calls this when the request body is not valid JSON, or if something unexpected happens.
app.use((err, req, res, next) => {
  if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ error: "The request is not valid" });
  console.error("Server error:", err.name);
  res.status(500).json({ error: "Server error" });
});

const PORT = process.env.PORT || 8082;
app.listen(PORT, (err) => {
  if (err) throw err; // for example: the port is already in use
  console.log(`Coding tutor (memory: ${stageName}): http://localhost:${PORT}`);
});
