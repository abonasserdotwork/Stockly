const { rateLimit } = require("express-rate-limit");

const createRateLimiter = (limit, windowMs) => rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => res.status(429).json({
        success: false,
        code: "RATE_LIMITED",
        message: "Too many requests. Please try again later.",
    }),
});

const apiRateLimit = createRateLimiter(300, 15 * 60 * 1000);
const loginRateLimit = createRateLimiter(10, 15 * 60 * 1000);
const otpRequestRateLimit = createRateLimiter(5, 60 * 60 * 1000);
const otpVerificationRateLimit = createRateLimiter(10, 15 * 60 * 1000);

module.exports = {
    apiRateLimit,
    loginRateLimit,
    otpRequestRateLimit,
    otpVerificationRateLimit,
};
