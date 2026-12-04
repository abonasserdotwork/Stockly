const jwt = require("jsonwebtoken");
const User = require("../models/user.model.js");

const protect = async (req, res, next) => {
    const bearerToken = req.headers.authorization?.startsWith("Bearer ")
        ? req.headers.authorization.slice(7)
        : null;
    const token = req.cookies?.accessToken || bearerToken;

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Token is required",
        });
    }

    let decoded;

    try {
        decoded = jwt.verify(
            token,
            process.env.ACCESS_TOKEN_SECRET
        );
    } catch (err) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired access token",
        });
    }

    try {
        const user = await User.findById(decoded.id)
            .select("-refreshToken");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User no longer exists",
            });
        }

        if (!user.isEmailVerified) {
            return res.status(401).json({
                success: false,
                message: "Please verify your email address before accessing your account.",
            });
        }

        req.user = user;
        return next();
    } catch (err) {
        console.error("Middleware Error:", err.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

const optionalProtect = (req, res, next) => {
    const hasBearerToken = req.headers.authorization?.startsWith("Bearer ");
    const hasAuthCookie = req.cookies?.accessToken || req.cookies?.refreshToken;

    if (!hasBearerToken && !hasAuthCookie) {
        return next();
    }

    return protect(req, res, next);
};

const adminOnly = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "You need to login first.",
        });
    }

    if (!req.user.isAdmin) {
        return res.status(403).json({
            success: false,
            message: "Unauthorized access.",
        });
    }

    return next();
};

const authenticateAPI = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];

    if (!apiKey || apiKey !== process.env.API_KEY) {
      return res.status(401).json({ error: 'Invalid API Key' });
    }

    next();
}

module.exports = {
    protect,
    optionalProtect,
    adminOnly,
    authenticateAPI
};
