// Adds one example goal: npm run seed. Synthetic data only.
import "./config/env.js";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import StudyGoal from "./models/StudyGoal.js";

await connectDB();
const goal = await StudyGoal.create({
  subject: "React",
  topics: ["Hooks", "Routing", "Redux"],
  deadline: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10), // four days after today
  hoursPerDay: 1.5,
  proficiency: "Beginner",
});
console.log(`Added the goal "${goal.subject}" with the ID ${goal.id}`);
await mongoose.disconnect();
