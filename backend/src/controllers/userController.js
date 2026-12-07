import userSchema from "../models/userSchema.js";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { sendOTPEmail } from "../utils/sendEmail.js";
import jwt from "jsonwebtoken"
import sessionSchema from "../models/sessionSchema.js";
import { sendResetPasswordEmail } from "../utils/sendEmail.js";


// USER REGISTRATION
export const userRegistration = async (req, res) => {
    try {
        const { userName, email, password } = req.body;

        // Check required fields
        if (!userName || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        // Check existing user
        const userExist = await userSchema.findOne({
            email: normalizedEmail
        });

        if (userExist) {
            return res.status(409).json({
                success: false,
                message: "User Already Exist"
            });
        }

        // Hash password
        const hashPassword = await bcrypt.hash(password, 10);

        // Generate 6 digit OTP
        const emailOTP = crypto.randomInt(100000, 1000000).toString();

        // OTP expiry (10 minutes)
        const emailOTPExpires = new Date(
            Date.now() + 10 * 60 * 1000
        );

        // Create user
        const newUser = await userSchema.create({
            userName: userName.trim(),
            email: normalizedEmail,
            password: hashPassword,
            isVerified: false,
            emailOTP,
            emailOTPExpires
        });

        // Send OTP to email
        try {
            await sendOTPEmail(normalizedEmail, emailOTP);

        } catch (emailError) {

            // Delete account if email sending fails
            await userSchema.findByIdAndDelete(newUser._id);

            return res.status(500).json({
                success: false,
                message: "OTP email could not be sent. Please try again."
            });
        }

        return res.status(201).json({
            success: true,
            message: "User registered successfully. OTP sent to your email.",
            account: {
                id: newUser._id,
                userName: newUser.userName,
                email: newUser.email,
            }
        });

    } catch (error) {
        console.log("Registration Error:", error.message);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


//User Login :

export const userLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        const userExist = await userSchema.findOne({ email });
        if (!userExist) {
            return res.status(404).json({
                success: false,
                message: "No User Found"
            })
        }
        const passwordCheck = await bcrypt.compare(password, userExist.password)
        if (passwordCheck && userExist.isVerified === true) {

            await sessionSchema.findOneAndDelete({ userId: userExist._id })
            await sessionSchema.create({ userId: userExist._id })

            const accessToken = jwt.sign({ id: userExist._id }, process.env.SECRET_KEY, { expiresIn: "10days" })
            const refreshToken = jwt.sign({ id: userExist._id }, process.env.SECRET_KEY, { expiresIn: "30days" })

            userExist.isLogIn = true;
            await userExist.save();
            return res.status(200).json({
                success: true,
                message: "User Login Successfully",
                account: {
                    id: userExist._id,
                    userName: userExist.userName,
                    email: userExist.email,
                    role: userExist.role
                },
                accessToken: accessToken,
                refreshToken: refreshToken,
            })
        }
        else if (!passwordCheck) {
            return res.status(401).json({
                success: false,
                message: "Invalid Credentials !"
            })
        }
        else {
            return res.status(400).json({
                success: false,
                message: "Please Verify First !! Then Come To Login"
            })
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

//User Log Out :
export const userLogOut = async (req, res) => {
    try {
        const userExist = await userSchema.findById({ _id: req.userId })
        if (!userExist) {
            return res.status(404).json({
                success: false,
                message: "No User Found"
            })
        }
        const sessionExist = await sessionSchema.findOne({ userId: req.userId })
        if (sessionExist) {
            await sessionSchema.findOneAndDelete({ userId: req.userId })
            userExist.isLogIn = false
            await userExist.save()
            return res.status(200).json({
                success: true,
                message: "User Log Out Sucessfully"
            })
        }
        else {
            return res.status(400).json({
                success: false,
                message: "User Had No Session"
            })
        }

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}


// Forgot Password
export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        // Validate email
        if (!email || !email.trim()) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Find verified user
        const user = await userSchema.findOne({
            email: normalizedEmail,
            isVerified: true
        });

        // Do not reveal whether an account exists
        if (!user) {
            return res.status(200).json({
                success: true,
                message: "If a verified account exists with this email, a password reset link will be sent."
            });
        }

        // Generate secure random token
        const resetToken = crypto.randomBytes(32).toString("hex");

        // Hash token before storing in database
        const hashedToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        // Save hashed token and expiry
        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpire = new Date(
            Date.now() + 10 * 60 * 1000
        );

        await user.save();

        // Create reset link
        const frontendURL = process.env.FRONTEND_URL;

        if (!frontendURL) {
            throw new Error("FRONTEND_URL is not configured");
        }

        const resetLink =
            `${frontendURL}/reset-password/${resetToken}`;

        // Send reset email
        try {
            await sendResetPasswordEmail(
                normalizedEmail,
                resetLink
            );
        } catch (emailError) {
            user.resetPasswordToken = null;
            user.resetPasswordExpire = null;

            await user.save();

            throw emailError;
        }

        return res.status(200).json({
            success: true,
            message: "If a verified account exists with this email, a password reset link will be sent."
        });

    } catch (error) {
        console.error("Forgot Password Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to process password reset request."
        });
    }
};


// Reset Password
export const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { password, confirmPassword } = req.body;

        // Validate input
        if (!token) {
            return res.status(400).json({
                success: false,
                message: "Reset token is required"
            });
        }

        if (!password || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Both password fields are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters long"
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Passwords do not match"
            });
        }

        // Hash received token for database comparison
        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Find user with valid, non-expired token
        const user = await userSchema.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpire: { $gt: new Date() }
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Reset link is invalid or has expired"
            });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(password, 10);

        user.password = hashedPassword;

        // Clear reset token after successful use
        user.resetPasswordToken = null;
        user.resetPasswordExpire = null;

        // Invalidate existing login sessions
        user.isLogIn = false;

        await user.save();

        // Delete existing session for this user
        const sessionSchema = (
            await import("../models/sessionSchema.js")
        ).default;

        await sessionSchema.deleteMany({
            userId: user._id
        });

        return res.status(200).json({
            success: true,
            message: "Password reset successfully. Please login with your new password."
        });

    } catch (error) {
        console.error("Reset Password Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to reset password. Please try again later."
        });
    }
};
