// Adds the example rubric and three submissions: npm run seed
import "./config/env.js";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import { complete, rubric, summaryOnly, withInstruction } from "./example-data.js";
import Rubric from "./models/Rubric.js";
import Submission from "./models/Submission.js";

await connectDB();
const { id: rubricId } = await Rubric.create(rubric);
for (const submission of [withInstruction, summaryOnly, complete]) await Submission.create({ ...submission, rubricId });
console.log("Added 1 rubric and 3 submissions");
await mongoose.disconnect();
