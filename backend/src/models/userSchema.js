
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({

    userName: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true
    },

    password: {
        type: String,
        required: true
    },

    isVerified: {
        type: Boolean,
        default: false
    },

    isLogIn: {
        type: Boolean,
        default: false
    },

    token: {
        type: String,
        default: null
    },

    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    },

    emailOTP: {
        type: String,
        default: null
    },

    emailOTPExpires: {
        type: Date,
        default: null
    },

    // Forgot Password Fields
    resetPasswordToken: {
        type: String,
        default: null
    },

    resetPasswordExpire: {
        type: Date,
        default: null
    }

}, { timestamps: true });

export default mongoose.model("Account", userSchema);
