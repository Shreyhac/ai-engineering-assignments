// Adds two example profiles: npm run seed. Synthetic data only.
import "./config/env.js";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import InterviewProfile from "./models/InterviewProfile.js";

await connectDB();
const profiles = await InterviewProfile.create([
  { role: "Frontend Developer", experienceLevel: "Intermediate", topics: ["JavaScript", "React", "browser APIs"] },
  { role: "Backend Developer", experienceLevel: "Beginner", topics: ["Node.js", "Express", "MongoDB"] },
]);
profiles.forEach((profile) => console.log(`Added "${profile.role}" (${profile.experienceLevel}) with the ID ${profile.id}`));
await mongoose.disconnect();
