const { body } = require("express-validator");

const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{6,}$/;
const PASSWORD_MESSAGE = "Password must be at least 6 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character";


const registerValidator = [
    body("name")
        .trim()
        .notEmpty()
        .withMessage("Name is required")
        .isLength({ min: 3 })
        .withMessage("Name must be at least 3 characters long"),
    body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is required")
        .isEmail()
        .withMessage("Please provide a valid email address"),
    body("password")
        .trim()
        .notEmpty()
        .withMessage("Password is required")
        .isLength({ min: 6 })
        .matches(PASSWORD_PATTERN)
        .withMessage(PASSWORD_MESSAGE)
];

const loginValidator = [
    body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is required")
        .isEmail()
        .withMessage("Please provide a valid email address"),
    body("password")
        .trim()
        .notEmpty()
        .withMessage("Password is required")
];

const emailValidator = body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email address");

const verifyEmailValidator = [
    emailValidator,
    body("code")
        .matches(/^\d{6}$/)
        .withMessage("Enter a valid six-digit verification code"),
];

const resendEmailVerificationValidator = [emailValidator];

const requestPasswordResetValidator = [emailValidator];

const resetPasswordValidator = [
    emailValidator,
    body("code")
        .matches(/^\d{6}$/)
        .withMessage("Enter a valid six-digit reset code"),
    body("password")
        .matches(PASSWORD_PATTERN)
        .withMessage(PASSWORD_MESSAGE),
    body("confirmPassword")
        .custom((value, { req }) => value === req.body.password)
        .withMessage("Passwords do not match"),
];

module.exports = {
    registerValidator,
    loginValidator,
    verifyEmailValidator,
    resendEmailVerificationValidator,
    requestPasswordResetValidator,
    resetPasswordValidator,
};
