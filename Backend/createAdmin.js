
require("dotenv").config();

const mongoose = require("mongoose");
const Admin = require("./models/Admin");

async function createAdmin() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("MongoDB Connected!");

        const existingAdmin = await Admin.findOne({
            username: "admin"
        });

        if (existingAdmin) {
            console.log("Admin account already exists!");
        } else {
            const admin = new Admin({
                username: "admin",
                password: "SportsZone@2026"
            });

            await admin.save();
            console.log("Admin account created successfully!");
        }

    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

createAdmin();
