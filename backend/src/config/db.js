
import mongoose from "mongoose";

async function connectDB(uri) {
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is missing.");
  }

  try {
    await mongoose.connect(uri);
    console.log("Database connection successful!");
  } catch (error) {
    console.error("Database connection failed:", error.message);
    throw error;
  }
}

export default connectDB;
