
import dotenv from "dotenv";
import mongoose from "mongoose";
import dns from "node:dns";
import User from "../models/User.js";

dotenv.config();

// Use the DNS servers that worked for your backend
dns.setServers(["8.8.8.8", "1.1.1.1"]);

async function promoteAdmin() {
    try {
        const email = process.argv[2]?.trim().toLowerCase();

        if (!email) {
            throw new Error("Please provide the account email.");
        }

        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 15000
        });

        const user = await User.findOneAndUpdate(
            { email },
            { $set: { role: "admin" } },
            { new: true }
        ).select("name email role");

        if (!user) {
            console.log("No account found with that email.");
            return;
        }

        console.log("Account updated successfully:");
        console.log(user);

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

promoteAdmin();
JSON.parse(localStorage.getItem("user"))