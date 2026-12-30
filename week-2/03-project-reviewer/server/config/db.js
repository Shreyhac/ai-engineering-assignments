import mongoose from "mongoose";

export async function connectDB() {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017";
  // Every app has its own database, so the apps never mix their records.
  await mongoose.connect(uri, { dbName: "project-reviewer", serverSelectionTimeoutMS: 5000 });
  await Promise.all(Object.values(mongoose.models).map((model) => model.init())); // wait until the indexes exist
  console.log("MongoDB connected:", mongoose.connection.name);
}
