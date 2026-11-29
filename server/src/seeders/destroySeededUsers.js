require("dotenv").config();

const mongoose = require("mongoose");
const { connectDB } = require("../config/db.config");
const User = require("../models/user.model");

const seededUserEmailPattern =
    /^user-[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}@example\.com$/i;

async function destroySeededUsers() {
    if (process.env.NODE_ENV === "production") {
        throw new Error("Refusing to delete seeded users in production.");
    }

    await connectDB();

    try {
        const result = await User.deleteMany({
            email: seededUserEmailPattern,
            isAdmin: false,
        });

        console.log(`Deleted ${result.deletedCount} seeded users.`);
    } finally {
        await mongoose.disconnect();
    }
}

destroySeededUsers().catch((error) => {
    console.error("Seeded user cleanup failed:", error);
    process.exitCode = 1;
});
