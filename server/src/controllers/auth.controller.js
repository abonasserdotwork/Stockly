const User = require("../models/user.model.js");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { getMailer, hashOtp } = require("../utils/emailOtp");

const OTP_LIFETIME_MS = 10 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000;

const otpMatches = (storedHash, code, purpose) => {
    const expected = Buffer.from(storedHash, "hex");
    const submitted = Buffer.from(hashOtp(code, purpose), "hex");

    return expected.length === submitted.length &&
        crypto.timingSafeEqual(expected, submitted);
};

const sendOtpEmail = async (mailer, email, code, purpose) => {
    const isPasswordReset = purpose === "password-reset";
    const title = isPasswordReset ? "Reset your Stockly password" : "Verify your Stockly email";
    const instruction = isPasswordReset
        ? "Use this code to reset your Stockly password:"
        : "Use this code to verify your Stockly email address:";

    try {
        await mailer.transporter.sendMail({
            from: mailer.from,
            to: email,
            subject: title,
            text: `${instruction} ${code}. It expires in 10 minutes.`,
            html: `
                <div style="font-family:Arial,sans-serif;max-width:500px;margin:auto">
                    <h2>${title}</h2>
                    <p>${instruction}</p>
                    <h1 style="letter-spacing:8px">${code}</h1>
                    <p>This code expires in 10 minutes.</p>
                    <p>If you didn't request this, you can ignore this email.</p>
                </div>
            `,
        });
        return true;
    } catch (error) {
        console.error("Authentication OTP email error:", error.message);
        return false;
    }
};

const sendEmailVerificationCode = async (user, mailer) => {
    const now = Date.now();

    if (
        user.emailVerificationLastSentAt &&
        now - user.emailVerificationLastSentAt.getTime() < OTP_RESEND_COOLDOWN_MS
    ) {
        return {
            status: 429,
            message: "Please wait before requesting another verification code.",
        };
    }

    const code = String(crypto.randomInt(100000, 1000000));
    user.emailVerificationCodeHash = hashOtp(code, "email-verification");
    user.emailVerificationExpiresAt = new Date(now + OTP_LIFETIME_MS);
    user.emailVerificationLastSentAt = new Date(now);
    user.emailVerificationAttempts = 0;
    await user.save();

    if (!await sendOtpEmail(mailer, user.email, code, "email-verification")) {
        user.emailVerificationCodeHash = null;
        user.emailVerificationExpiresAt = null;
        user.emailVerificationLastSentAt = null;
        user.emailVerificationAttempts = 0;
        await user.save();
        return {
            status: 502,
            message: "Unable to send the verification email. Please try again later.",
        };
    }

    return null;
};

const saveRefreshToken = async (refreshToken, user) => {
    user.refreshToken = crypto.createHash("sha256").update(refreshToken).digest("hex");
    await user.save();
}

const registerUser = async (req, res) => {

    const { name, email, password } = req.body;

    const normalizedEmail = email.trim().toLowerCase();
    const mailer = getMailer();

    if (!mailer) {
        return res.status(503).json({
            success: false,
            message: "Email delivery is not configured. Please contact the administrator.",
        });
    }

    let user = await User.findOne({ email: normalizedEmail })
        .select("+emailVerificationLastSentAt");

    if (user && user.isEmailVerified) {
        return res.status(400).json({ success: false, message: "User already exists" });
    }

    if (!user) {
        user = new User({
            name,
            email: normalizedEmail,
            password,
            isAdmin: false,
            isEmailVerified: false,
        });
    }

    const isNewUser = user.isNew;
    const sendError = await sendEmailVerificationCode(user, mailer);
    if (sendError) {
        return res.status(sendError.status).json({
            success: false,
            message: sendError.message,
        });
    }

    return res.status(isNewUser ? 201 : 200).json({
        success: true,
        message: `A verification code was sent to ${normalizedEmail}.`,
        email: normalizedEmail,
    });
}

const verifyEmail = async (req, res) => {
    const email = req.body.email.trim().toLowerCase();
    const { code } = req.body;
    const user = await User.findOne({ email }).select(
        "+emailVerificationCodeHash +emailVerificationExpiresAt +emailVerificationAttempts"
    );

    if (!user) {
        return res.status(400).json({
            success: false,
            message: "Invalid or expired verification code.",
        });
    }

    if (user.isEmailVerified) {
        return res.status(200).json({
            success: true,
            message: "This email address is already verified.",
        });
    }

    if (
        !user.emailVerificationCodeHash ||
        !user.emailVerificationExpiresAt ||
        user.emailVerificationExpiresAt.getTime() < Date.now()
    ) {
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

    if (!otpMatches(user.emailVerificationCodeHash, code, "email-verification")) {
        user.emailVerificationAttempts += 1;
        await user.save();
        return res.status(400).json({
            success: false,
            message: "Incorrect verification code.",
        });
    }

    user.isEmailVerified = true;
    user.emailVerificationCodeHash = null;
    user.emailVerificationExpiresAt = null;
    user.emailVerificationLastSentAt = null;
    user.emailVerificationAttempts = 0;
    await user.save();

    return res.status(200).json({
        success: true,
        message: "Email verified successfully. You can now log in.",
    });
};

const resendEmailVerification = async (req, res) => {
    const email = req.body.email.trim().toLowerCase();
    const mailer = getMailer();

    if (!mailer) {
        return res.status(503).json({
            success: false,
            message: "Email delivery is not configured. Please contact the administrator.",
        });
    }

    const user = await User.findOne({ email })
        .select("+emailVerificationLastSentAt");

    if (!user || user.isEmailVerified) {
        return res.status(200).json({
            success: true,
            message: "If this address needs verification, a code will be sent.",
        });
    }

    const sendError = await sendEmailVerificationCode(user, mailer);
    if (sendError) {
        return res.status(sendError.status).json({
            success: false,
            message: sendError.message,
        });
    }

    return res.status(200).json({
        success: true,
        message: "If this address needs verification, a code will be sent.",
    });
};

const requestPasswordReset = async (req, res) => {
    const email = req.body.email.trim().toLowerCase();
    const mailer = getMailer();

    if (!mailer) {
        return res.status(503).json({
            success: false,
            message: "Email delivery is not configured. Please contact the administrator.",
        });
    }

    const user = await User.findOne({ email })
        .select("+passwordResetLastSentAt");

    if (!user || !user.isEmailVerified) {
        return res.status(200).json({
            success: true,
            message: "If an account exists for this address, a reset code will be sent.",
        });
    }

    const now = Date.now();
    if (
        user.passwordResetLastSentAt &&
        now - user.passwordResetLastSentAt.getTime() < OTP_RESEND_COOLDOWN_MS
    ) {
        return res.status(200).json({
            success: true,
            message: "If an account exists for this address, a reset code will be sent.",
        });
    }

    const code = String(crypto.randomInt(100000, 1000000));
    user.passwordResetCodeHash = hashOtp(code, "password-reset");
    user.passwordResetExpiresAt = new Date(now + OTP_LIFETIME_MS);
    user.passwordResetLastSentAt = new Date(now);
    user.passwordResetAttempts = 0;
    await user.save();

    if (!await sendOtpEmail(mailer, user.email, code, "password-reset")) {
        return res.status(502).json({
            success: false,
            message: "Unable to send the password reset email. Please try again later.",
        });
    }

    return res.status(200).json({
        success: true,
        message: "If an account exists for this address, a reset code will be sent.",
    });
};

const resetPassword = async (req, res) => {
    const email = req.body.email.trim().toLowerCase();
    const { code, password } = req.body;
    const user = await User.findOne({ email }).select(
        "+passwordResetCodeHash +passwordResetExpiresAt +passwordResetAttempts"
    );

    if (
        !user ||
        !user.isEmailVerified ||
        !user.passwordResetCodeHash ||
        !user.passwordResetExpiresAt
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid or expired password reset code.",
        });
    }

    if (user.passwordResetExpiresAt.getTime() < Date.now()) {
        user.passwordResetCodeHash = null;
        user.passwordResetExpiresAt = null;
        user.passwordResetAttempts = 0;
        await user.save();
        return res.status(400).json({
            success: false,
            message: "Password reset code expired. Request a new one.",
        });
    }

    if (user.passwordResetAttempts >= 5) {
        return res.status(429).json({
            success: false,
            message: "Too many incorrect attempts. Request a new code.",
        });
    }

    if (!otpMatches(user.passwordResetCodeHash, code, "password-reset")) {
        user.passwordResetAttempts += 1;
        await user.save();
        return res.status(400).json({
            success: false,
            message: "Incorrect password reset code.",
        });
    }

    user.password = password;
    user.passwordResetCodeHash = null;
    user.passwordResetExpiresAt = null;
    user.passwordResetLastSentAt = null;
    user.passwordResetAttempts = 0;
    user.refreshToken = null;
    await user.save();

    res.clearCookie("refreshToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/api/auth",
    });

    return res.status(200).json({
        success: true,
        message: "Password reset successfully. You can now log in.",
    });
};

const loginUser = async (req, res) => {
    const { password } = req.body;
    const email = req.body.email.trim().toLowerCase();

    const user = await User.findOne({ email })
        .select("+password +emailVerificationLastSentAt");
    if (!user) {
        return res.status(400).json({ success: false, message: "Invalid email or password" });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
        return res.status(400).json({ success: false, message: "Invalid email or password" });
    }

    if (!user.isEmailVerified) {
        const mailer = getMailer();

        if (!mailer) {
            return res.status(503).json({
                success: false,
                code: "EMAIL_NOT_VERIFIED",
                emailSent: false,
                message: "Email delivery is not configured. Please contact the administrator.",
            });
        }

        const sendError = await sendEmailVerificationCode(user, mailer);

        if (sendError && sendError.status !== 429) {
            return res.status(sendError.status).json({
                success: false,
                code: "EMAIL_NOT_VERIFIED",
                emailSent: false,
                message: sendError.message,
            });
        }

        return res.status(403).json({
            success: false,
            code: "EMAIL_NOT_VERIFIED",
            emailSent: true,
            message: sendError
                ? "A verification code was recently sent. Check your inbox."
                : `A verification code was sent to ${email}.`,
        });
    }

    const token = user.generateToken();
    const refreshToken = user.generateRefreshToken();
    await saveRefreshToken(refreshToken, user);


    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/api/auth",
        maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
        success: true, message: "User logged in successfully", accessToken: token, user: {
            id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin,
            avatarUrl: user.avatarUrl || "",
        }
    });
}

const refreshUser = async (req, res) => {
    try {
        const refreshToken = req.cookies?.refreshToken;

        if (!refreshToken) {
            return res.status(401).json({
                success: false,
                message: "Authentication failed",
            });
        }

        let decoded;

        try {
            decoded = jwt.verify(
                refreshToken,
                process.env.REFRESH_TOKEN_SECRET
            );
        } catch (err) {
            res.clearCookie("refreshToken", {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "strict",
                path: "/api/auth",
            });

            return res.status(401).json({
                success: false,
                message: "Invalid or expired refresh token",
            });
        }

        const hashedToken = crypto
            .createHash("sha256")
            .update(refreshToken)
            .digest("hex");

        const user = await User.findOne({
            _id: decoded.id,
            refreshToken: hashedToken,
        });

        if (!user) {
            res.clearCookie("refreshToken", {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "strict",
                path: "/api/auth",
            });

            return res.status(401).json({
                success: false,
                message: "Session is no longer valid",
            });
        }

        if (!user.isEmailVerified) {
            user.refreshToken = null;
            await user.save();
            res.clearCookie("refreshToken", {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "strict",
                path: "/api/auth",
            });

            return res.status(401).json({
                success: false,
                message: "Please verify your email address before logging in.",
            });
        }

        const accessToken = user.generateToken();
        const newRefreshToken = user.generateRefreshToken();
        await saveRefreshToken(newRefreshToken, user);

        res.cookie("refreshToken", newRefreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            path: "/api/auth",
            maxAge: 30 * 24 * 60 * 60 * 1000,
        });


        return res.status(200).json({
            success: true,
            accessToken,
        });
    } catch (err) {
        console.error("Refresh Controller Error:", err);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

const logoutUser = async (req, res) => {
    const refreshToken = req.cookies?.refreshToken;

    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/api/auth",
    };

    if (!refreshToken) {
        res.clearCookie("refreshToken", cookieOptions);

        return res.status(200).json({
            success: true,
            message: "Logged out successfully",
        });
    }

    try {
        const hashedToken = crypto
            .createHash("sha256")
            .update(refreshToken)
            .digest("hex");

        const currentUser = await User.findOne({
            refreshToken: hashedToken,
        });

        if (currentUser) {
            currentUser.refreshToken = null;
            await currentUser.save();
        }

        res.clearCookie("refreshToken", cookieOptions);

        return res.status(200).json({
            success: true,
            message: "Logged out successfully",
        });
    } catch (err) {
        return res.status(500).json({
            success: false,
            message: "Failed to log out",
        });
    }
};


const getCurrentUser = async (req, res) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "You need to log in.",
        });
    }

    return res.status(200).json({
        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            isAdmin: req.user.isAdmin,
            avatarUrl: req.user.avatarUrl || "",
        },
    });
};



module.exports = {
    registerUser,
    verifyEmail,
    resendEmailVerification,
    requestPasswordReset,
    resetPassword,
    loginUser,
    refreshUser,
    logoutUser,
    getCurrentUser,
}