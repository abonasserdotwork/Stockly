require("dotenv").config();

const mongoose = require("mongoose");
const { randomUUID } = require("crypto");
const { connectDB } = require("../config/db.config");
const User = require("../models/user.model");

const firstNames = [
    "Alex", "Avery", "Cameron", "Jordan", "Morgan",
    "Riley", "Sam", "Taylor", "Casey", "Jamie",
];
const lastNames = [
    "Anderson", "Bennett", "Carter", "Davis", "Ellis",
    "Foster", "Garcia", "Hayes", "Jackson", "Morgan",
];

function getUserCount() {
    const count = process.argv[2] === undefined ? 10 : Number(process.argv[2]);

    if (!Number.isSafeInteger(count) || count < 1) {
        throw new Error("User count must be a positive whole number.");
    }

    return count;
}

async function seedUsers() {
    const count = getUserCount();

    if (process.env.NODE_ENV === "production") {
        throw new Error("Refusing to seed users in production.");
    }

    const password = process.env.SEED_USER_PASSWORD || "Stocky123!";
    await connectDB();

    try {
        const users = Array.from({ length: count }, () => {
            const name = `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;

            return {
                name,
                email: `user-${randomUUID()}@example.com`,
                password,
                isAdmin: false,
                isEmailVerified: true,
            };
        });

        const createdUsers = await User.create(users);

        console.log(`Created ${createdUsers.length} users:`);
        console.table(createdUsers.map(({ name, email }) => ({ name, email })));
    } finally {
        await mongoose.disconnect();
    }
}

seedUsers().catch((error) => {
    console.error("User seeding failed:", error);
    process.exitCode = 1;
});
