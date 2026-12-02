const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


const userSchema = mongoose.Schema({
    name: {
        type: String,
        required: [true, "Please add a name"],
        trim: true,
    },
    email: {
        type: String,
        required: [true, "Please add an email"],
        unique: true,
        lowercase: true,
        trim: true,
    },
    password: {
        type: String,
        required: [true, "Please add a password"],
        select: false,
    },
    isAdmin: {
        type: Boolean,
        required: true,
        default: false,
    },
    isEmailVerified: {
        type: Boolean,
        default: false,
    },
    avatarUrl: {
        type: String,
        default: "",
        trim: true,
    },
    notificationPreferences: {
        emailNotifications: {
            type: Boolean,
            default: true,
        },
        lowStockAlerts: {
            type: Boolean,
            default: true,
        },
        stockActivity: {
            type: Boolean,
            default: true,
        },
        salesActivity: {
            type: Boolean,
            default: true,
        },
    },
    pendingEmail: {
        type: String,
        default: null,
        lowercase: true,
        trim: true,
        select: false,
    },

    emailVerificationCodeHash: {
        type: String,
        default: null,
        select: false,
    },

    emailVerificationExpiresAt: {
        type: Date,
        default: null,
        select: false,
    },

    emailVerificationLastSentAt: {
        type: Date,
        default: null,
        select: false,
    },

    emailVerificationAttempts: {
        type: Number,
        default: 0,
        select: false,
    },
    passwordResetCodeHash: {
        type: String,
        default: null,
        select: false,
    },
    passwordResetExpiresAt: {
        type: Date,
        default: null,
        select: false,
    },
    passwordResetLastSentAt: {
        type: Date,
        default: null,
        select: false,
    },
    passwordResetAttempts: {
        type: Number,
        default: 0,
        select: false,
    },
    refreshToken: {
        type: String,
        default: null,
    },
}, {
    timestamps: true,
});


userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;

    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
}

userSchema.methods.generateToken = function () {
    return jwt.sign({ id: this._id }, process.env.ACCESS_TOKEN_SECRET, {
        expiresIn: "15m",
    });
}

userSchema.methods.generateRefreshToken = function () {
    return jwt.sign({ id: this._id }, process.env.REFRESH_TOKEN_SECRET, {
        expiresIn: "30d",
    });
}


module.exports = mongoose.model("User", userSchema);