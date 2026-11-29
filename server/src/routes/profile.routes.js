
const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const { protect } = require("../middlewares/auth.middleware");

const {
    updateProfile,
    requestEmailChange,
    verifyEmailChange,
    uploadAvatar,
    deleteAvatar,
} = require("../controllers/profile.controller");

const router = express.Router();

const avatarDirectory = path.join(
    __dirname,
    "../../uploads/avatars"
);

fs.mkdirSync(avatarDirectory, { recursive: true });

const storage = multer.diskStorage({
    destination: (_req, _file, callback) => {
        callback(null, avatarDirectory);
    },

    filename: (_req, file, callback) => {
        const extensions = {
            "image/jpeg": ".jpg",
            "image/png": ".png",
            "image/webp": ".webp",
        };

        callback(
            null,
            `${crypto.randomUUID()}${extensions[file.mimetype]}`
        );
    },
});

const upload = multer({
    storage,

    limits: {
        fileSize: 2 * 1024 * 1024,
        files: 1,
    },

    fileFilter: (_req, file, callback) => {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.mimetype)) {
            return callback(
                new Error("Only JPG, PNG, and WEBP images are allowed.")
            );
        }

        callback(null, true);
    },
});

// All profile operations require authentication.
router.use(protect);

router.patch("/", updateProfile);

router.post("/email/request", requestEmailChange);

router.post("/email/verify", verifyEmailChange);

router.post("/avatar", upload.single("avatar"), uploadAvatar);

router.delete("/avatar", deleteAvatar);

module.exports = router;
