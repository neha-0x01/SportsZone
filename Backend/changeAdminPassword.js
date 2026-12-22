
require("dotenv").config();

const mongoose = require("mongoose");
const readline = require("readline/promises");
const Admin = require("./models/Admin");

async function changeAdminPassword() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("MongoDB Connected!");

        const admin = await Admin.findOne({ username: "admin" });

        if (!admin) {
            console.log("Admin account not found!");
            return;
        }

        const newPassword = await rl.question("Enter new password: ");
        const confirmPassword = await rl.question("Confirm new password: ");

        if (newPassword.length < 12) {
            console.log("Password must be at least 12 characters!");
            return;
        }

        if (newPassword !== confirmPassword) {
            console.log("Passwords do not match!");
            return;
        }

        admin.password = newPassword;
        await admin.save();

        console.log("Admin password changed successfully!");

    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        rl.close();
        await mongoose.disconnect();
    }
}

changeAdminPassword();
