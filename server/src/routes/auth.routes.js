const express = require("express");
const router = express.Router();
const {
    registerUser,
    verifyEmail,
    resendEmailVerification,
    requestPasswordReset,
    resetPassword,
    loginUser,
    refreshUser,
    logoutUser,
    getCurrentUser,
} = require("../controllers/auth.controller");
const {
    registerValidator,
    loginValidator,
    verifyEmailValidator,
    resendEmailVerificationValidator,
    requestPasswordResetValidator,
    resetPasswordValidator,
} = require("../validators/auth.validator.js");
const { protect, optionalProtect, adminOnly } = require("../middlewares/auth.middleware.js");
const { validate } = require("../middlewares/validate.middleware.js");



router.post("/register", registerValidator, validate, registerUser);
router.post("/verify-email", verifyEmailValidator, validate, verifyEmail);
router.post("/resend-verification", resendEmailVerificationValidator, validate, resendEmailVerification);
router.post("/forgot-password", requestPasswordResetValidator, validate, requestPasswordReset);
router.post("/reset-password", resetPasswordValidator, validate, resetPassword);
router.post("/login", loginValidator, validate, loginUser);
router.post("/refresh", refreshUser);
router.post("/logout", logoutUser);
router.get("/me", optionalProtect, getCurrentUser);
router.get("/meAdmin", protect, adminOnly, getCurrentUser);


module.exports = router;