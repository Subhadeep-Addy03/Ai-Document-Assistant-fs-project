
import userSchema from "../models/userSchema.js";

export const verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Email and OTP are required"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const userExist = await userSchema.findOne({
            email
        });

        if (!userExist) {
            return res.status(404).json({
                success: false,
                message: "No User Found"
            });
        }

        if (userExist.isVerified) {
            return res.status(400).json({
                success: false,
                message: "Email Already Verified"
            });
        }

        if (!userExist.emailOTP || !userExist.emailOTPExpires) {
            return res.status(400).json({
                success: false,
                message: "OTP Not Found. Please Request A New OTP."
            });
        }

        // Check OTP expiry
        if (Date.now() > new Date(userExist.emailOTPExpires).getTime()) {
            return res.status(400).json({
                success: false,
                message: "OTP Expired. Please Request A New OTP."
            });
        }

        // Compare OTP
        if (String(userExist.emailOTP) !== String(otp)) {
            return res.status(400).json({
                success: false,
                message: "Invalid OTP"
            });
        }

        // Verify user
        userExist.isVerified = true;

        // Remove OTP after verification
        userExist.emailOTP = undefined;
        userExist.emailOTPExpires = undefined;

        await userExist.save();

        return res.status(200).json({
            success: true,
            message: "Email Verified Successfully"
        });

    } catch (error) {
        console.log("OTP Verification Error:", error.message);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
