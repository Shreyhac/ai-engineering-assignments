import mongoose from "mongoose";

export async function connectDB() {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017";
  await mongoose.connect(uri, {
    dbName: "coding-tutor",
    serverSelectionTimeoutMS: 5000,
    bufferCommands: false, // if the database is gone later, report an error at once instead of keeping queries waiting
  });
  await Promise.all(Object.values(mongoose.models).map((model) => model.init())); // wait until the indexes exist
  console.log("MongoDB connected:", mongoose.connection.name);
}
