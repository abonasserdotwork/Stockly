
const User = require("../models/user.model");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const fs = require("fs");
const path = require("path");
const { avatarDirectory } = require("../utils/uploadPaths");

const publicUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    isAdmin: user.isAdmin,
    avatarUrl: user.avatarUrl || "",
});

const hashCode = (code) => {
    return crypto
        .createHash("sha256")
        .update(
            `${code}:${process.env.EMAIL_VERIFICATION_SECRET || process.env.ACCESS_TOKEN_SECRET}`
        )
        .digest("hex");
};

const getMailer = () => {
    const {
        SMTP_HOST,
        SMTP_PORT,
        SMTP_USER,
        SMTP_PASS,
        SMTP_FROM,
    } = process.env;

    if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS || !SMTP_FROM) {
        return null;
    }

    const transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: Number(SMTP_PORT),
        secure: String(process.env.SMTP_SECURE).toLowerCase() === "true",
        auth: {
            user: SMTP_USER,
            pass: SMTP_PASS,
        },
    });

    return { transporter, from: SMTP_FROM };
};

// ==========================================
// UPDATE PROFILE NAME
// PATCH /api/profile
// ==========================================

const updateProfile = async (req, res) => {
    const name = typeof req.body.name === "string"
        ? req.body.name.trim()
        : "";

    if (name.length < 3 || name.length > 80) {
        return res.status(400).json({
            success: false,
            message: "Name must be between 3 and 80 characters.",
        });
    }

    const user = await User.findByIdAndUpdate(
        req.user._id,
        { $set: { name } },
        {
            new: true,
            runValidators: true,
        }
    );

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found.",
        });
    }

    return res.status(200).json({
        success: true,
        message: "Profile updated successfully.",
        user: publicUser(user),
    });
};

// ==========================================
// REQUEST EMAIL CHANGE
// POST /api/profile/email/request
// ==========================================

const requestEmailChange = async (req, res) => {
    const email = typeof req.body.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({
            success: false,
            message: "Enter a valid email address.",
        });
    }

    if (email === req.user.email.toLowerCase()) {
        return res.status(400).json({
            success: false,
            message: "This is already your current email address.",
        });
    }

    const mailer = getMailer();

    if (!mailer) {
        return res.status(503).json({
            success: false,
            message: "Email verification is not configured.",
        });
    }

    const existingUser = await User.findOne({ email }).select("_id");

    if (existingUser) {
        return res.status(409).json({
            success: false,
            message: "This email address is already in use.",
        });
    }

    const user = await User.findById(req.user._id)
        .select("+emailVerificationLastSentAt");

    const now = Date.now();
    const cooldown = 60 * 1000;

    if (
        user.emailVerificationLastSentAt &&
        now - user.emailVerificationLastSentAt.getTime() < cooldown
    ) {
        return res.status(429).json({
            success: false,
            message: "Please wait before requesting another code.",
        });
    }

    const code = String(crypto.randomInt(100000, 1000000));

    try {
        await mailer.transporter.sendMail({
            from: mailer.from,
            to: email,
            subject: "Stockly - Verify your new email",
            text: `Your Stockly verification code is ${code}. It expires in 10 minutes.`,
            html: `
                <div style="font-family:Arial,sans-serif;max-width:500px;margin:auto">
                    <h2>Verify your new email address</h2>
                    <p>Enter this code in your Stockly account:</p>
                    <h1 style="letter-spacing:8px">${code}</h1>
                    <p>This code expires in 10 minutes.</p>
                    <p>If you didn't request this change, ignore this email.</p>
                </div>
            `,
        });
    } catch (error) {
        console.error("Verification email error:", error.message);

        return res.status(502).json({
            success: false,
            message: "Unable to send verification email. Please try again.",
        });
    }

    user.pendingEmail = email;
    user.emailVerificationCodeHash = hashCode(code);
    user.emailVerificationExpiresAt = new Date(now + 10 * 60 * 1000);
    user.emailVerificationLastSentAt = new Date(now);
    user.emailVerificationAttempts = 0;

    await user.save();

    return res.status(200).json({
        success: true,
        message: `A verification code was sent to ${email}.`,
    });
};

// ==========================================
// VERIFY NEW EMAIL
// POST /api/profile/email/verify
// ==========================================

const verifyEmailChange = async (req, res) => {
    const code = typeof req.body.code === "string"
        ? req.body.code.trim()
        : "";

    if (!/^\d{6}$/.test(code)) {
        return res.status(400).json({
            success: false,
            message: "Enter a valid six-digit code.",
        });
    }

    const user = await User.findById(req.user._id).select(
        "+pendingEmail " +
        "+emailVerificationCodeHash " +
        "+emailVerificationExpiresAt " +
        "+emailVerificationAttempts"
    );

    if (
        !user.pendingEmail ||
        !user.emailVerificationCodeHash ||
        !user.emailVerificationExpiresAt
    ) {
        return res.status(400).json({
            success: false,
            message: "No pending email verification was found.",
        });
    }

    if (user.emailVerificationExpiresAt.getTime() < Date.now()) {
        user.pendingEmail = null;
        user.emailVerificationCodeHash = null;
        user.emailVerificationExpiresAt = null;
        user.emailVerificationAttempts = 0;

        await user.save();

        return res.status(400).json({
            success: false,
            message: "Verification code expired. Request a new one.",
        });
    }

    if (user.emailVerificationAttempts >= 5) {
        return res.status(429).json({
            success: false,
            message: "Too many incorrect attempts. Request a new code.",
        });
    }

    const expected = Buffer.from(user.emailVerificationCodeHash, "hex");
    const submitted = Buffer.from(hashCode(code), "hex");

    const matches =
        expected.length === submitted.length &&
        crypto.timingSafeEqual(expected, submitted);

    if (!matches) {
        user.emailVerificationAttempts += 1;
        await user.save();

        return res.status(400).json({
            success: false,
            message: "Incorrect verification code.",
        });
    }

    const duplicate = await User.findOne({
        email: user.pendingEmail,
        _id: { $ne: user._id },
    }).select("_id");

    if (duplicate) {
        return res.status(409).json({
            success: false,
            message: "This email address is already in use.",
        });
    }

    user.email = user.pendingEmail;
    user.pendingEmail = null;
    user.emailVerificationCodeHash = null;
    user.emailVerificationExpiresAt = null;
    user.emailVerificationLastSentAt = null;
    user.emailVerificationAttempts = 0;

    await user.save();

    return res.status(200).json({
        success: true,
        message: "Email address verified and updated successfully.",
        user: publicUser(user),
    });
};

// ==========================================
// REMOVE PREVIOUS LOCAL AVATAR
// ==========================================

const removePreviousAvatar = (avatarUrl) => {
    if (!avatarUrl || !avatarUrl.startsWith("/uploads/avatars/")) {
        return;
    }

    const filename = path.basename(avatarUrl);
    const filePath = path.join(avatarDirectory, filename);

    fs.unlink(filePath, (error) => {
        if (error && error.code !== "ENOENT") {
            console.error("Avatar removal error:", error.message);
        }
    });
};

// ==========================================
// UPLOAD PROFILE IMAGE
// POST /api/profile/avatar
// ==========================================

const uploadAvatar = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({
            success: false,
            message: "Please select an image.",
        });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
        fs.unlink(req.file.path, () => {});
        return res.status(404).json({
            success: false,
            message: "User not found.",
        });
    }

    const previousAvatar = user.avatarUrl;

    user.avatarUrl = `/uploads/avatars/${req.file.filename}`;

    await user.save();

    removePreviousAvatar(previousAvatar);

    return res.status(200).json({
        success: true,
        message: "Profile picture updated successfully.",
        user: publicUser(user),
    });
};

// ==========================================
// DELETE PROFILE IMAGE
// DELETE /api/profile/avatar
// ==========================================

const deleteAvatar = async (req, res) => {
    const user = await User.findById(req.user._id);

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found.",
        });
    }

    const previousAvatar = user.avatarUrl;

    user.avatarUrl = "";

    await user.save();

    removePreviousAvatar(previousAvatar);

    return res.status(200).json({
        success: true,
        message: "Profile picture removed successfully.",
        user: publicUser(user),
    });
};

const getNotifications = async (req, res) => {
    const user = await User.findById(req.user._id).select(
        "notificationPreferences"
    );

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found.",
        });
    }

    const defaults = {
        emailNotifications: true,
        lowStockAlerts: true,
        stockActivity: true,
        salesActivity: true,
    };

    return res.status(200).json({
        success: true,
        preferences: {
            ...defaults,
            ...(user.notificationPreferences?.toObject?.() ||
                user.notificationPreferences ||
                {}),
        },
    });
};


const updateNotifications = async (req, res) => {
    const allowedKeys = [
        "emailNotifications",
        "lowStockAlerts",
        "stockActivity",
        "salesActivity",
    ];

    const updates = {};

    for (const key of allowedKeys) {
        if (typeof req.body[key] === "boolean") {
            updates[`notificationPreferences.${key}`] = req.body[key];
        }
    }

    if (Object.keys(updates).length === 0) {
        return res.status(400).json({
            success: false,
            message: "No valid notification preferences were supplied.",
        });
    }

    const user = await User.findByIdAndUpdate(
        req.user._id,
        { $set: updates },
        { new: true, runValidators: true }
    );

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found.",
        });
    }

    const defaults = {
        emailNotifications: true,
        lowStockAlerts: true,
        stockActivity: true,
        salesActivity: true,
    };

    return res.status(200).json({
        success: true,
        message: "Notification preferences saved.",
        preferences: {
            ...defaults,
            ...(user.notificationPreferences?.toObject?.() ||
                user.notificationPreferences ||
                {}),
        },
    });
};


const changePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    if (
        typeof currentPassword !== "string" ||
        typeof newPassword !== "string"
    ) {
        return res.status(400).json({
            success: false,
            message: "Both password fields are required.",
        });
    }

    if (newPassword.length < 6) {
        return res.status(400).json({
            success: false,
            message: "New password must contain at least 6 characters.",
        });
    }

    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found.",
        });
    }

    const matches = await user.matchPassword(currentPassword);

    if (!matches) {
        return res.status(400).json({
            success: false,
            message: "Your current password is incorrect.",
        });
    }

    user.password = newPassword;

    // Invalidate the stored refresh token. The user must sign in again.
    user.refreshToken = null;

    await user.save();

    return res.status(200).json({
        success: true,
        message: "Password changed successfully. Please sign in again.",
    });
};

module.exports = {
    updateProfile,
    requestEmailChange,
    verifyEmailChange,
    uploadAvatar,
    deleteAvatar,
    getNotifications,
    updateNotifications,
    changePassword
};
