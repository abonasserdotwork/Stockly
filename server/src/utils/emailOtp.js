const nodemailer = require("nodemailer");
const crypto = require("crypto");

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

const hashOtp = (code, purpose) => {
    const secret = process.env.EMAIL_VERIFICATION_SECRET || process.env.ACCESS_TOKEN_SECRET;

    if (!secret) {
        throw new Error("EMAIL_VERIFICATION_SECRET or ACCESS_TOKEN_SECRET must be configured.");
    }

    return crypto
        .createHash("sha256")
        .update(`${purpose}:${code}:${secret}`)
        .digest("hex");
};

module.exports = { getMailer, hashOtp };
