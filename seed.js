import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.js";

dotenv.config();

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteOne({ email: "admin@qr.com" });
  await User.create({
    name: "Admin",
    email: "admin@qr.com",
    password: "Admin123!",
    role: "admin",
  });
  console.log("Admin seeded: admin@qr.com / Admin123!");
  await mongoose.disconnect();
}

seed().catch(console.error);
