require("dotenv").config();

const mongoose = require("mongoose");
const { randomBytes } = require("crypto");
const { connectDB } = require("../config/db.config");
const User = require("../models/user.model");

async function seedAdmin() {
    if (process.env.NODE_ENV === "production") {
        throw new Error("Refusing to seed an admin in production.");
    }

    const email = (process.env.SEED_ADMIN_EMAIL || "admin@example.com").trim().toLowerCase();
    await connectDB();

    try {
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            if (!existingUser.isAdmin) {
                throw new Error(`Cannot seed admin: ${email} is already registered as a non-admin user.`);
            }

            console.log(`Admin already exists: ${email}. No credentials were changed; use its existing password.`);
            return;
        }

        const password = `Aa1!${randomBytes(24).toString("hex")}`;
        await User.create({
            name: "Stockly Admin",
            email,
            password,
            isAdmin: true,
            isEmailVerified: true,
        });

        console.log("Admin account created. Save this password; it will not be shown again:");
        console.log(`Email: ${email}`);
        console.log(`Password: ${password}`);
    } finally {
        await mongoose.disconnect();
    }
}

seedAdmin().catch((error) => {
    console.error("Admin seeding failed:", error);
    process.exitCode = 1;
});
