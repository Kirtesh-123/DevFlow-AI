const mongoose = require("mongoose");
const dns = require("dns");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const connectDB = require("../config/db");
require("dotenv").config();

// USE GOOGLE DNS
dns.setServers(["8.8.8.8", "8.8.4.4"]);

// CREATE OR UPDATE OWNER
const createOwner = async () => {
  try {
    const email = process.env.OWNER_EMAIL;
    const password = process.env.OWNER_PASSWORD;

    if (!email || !password) {
      throw new Error("Owner details missing in .env");
    }

    if (password.length < 12) {
      throw new Error("Owner password must be at least 12 characters");
    }

    await connectDB();

    const ownerEmail = email.trim().toLowerCase();

    const owner = await User.findOne({ role: "owner" });

    if (owner && owner.email !== ownerEmail) {
      throw new Error("Another owner account already exists");
    }

    const user = await User.findOne({ email: ownerEmail });

    const hashedPassword = await bcrypt.hash(password, 12);

    if (user) {
      user.role = "owner";
      user.password = hashedPassword;

      await user.save();

      console.log("Owner account updated successfully");
    } else {
      await User.create({
        name: "Owner",
        email: ownerEmail,
        password: hashedPassword,
        role: "owner",
      });

      console.log("New Owner account created successfully");
    }
  } catch (error) {
    console.log("Owner Creation Error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createOwner();
