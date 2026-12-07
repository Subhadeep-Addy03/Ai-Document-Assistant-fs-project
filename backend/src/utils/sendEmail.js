
import "dotenv/config";
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL,
        pass: process.env.PASS
    }
});

// Check Gmail connection
export const testEmailConnection = async () => {
    try {
        await transporter.verify();
        console.log("Gmail SMTP Connection Successful!");
    } catch (error) {
        console.log("Gmail SMTP Connection Failed:", error.message);
    }
};

// Send OTP Email
export const sendOTPEmail = async (email, otp) => {
    try {
        const info = await transporter.sendMail({
            to: email,
            subject: "Your Email Verification OTP",

            html: `
                <div style="font-family: Arial, sans-serif;">
                    <h2>Verify Your Email</h2>

                    <p>Your verification OTP is:</p>

                    <h1 style="letter-spacing: 8px; color: #2563eb;">
                        ${otp}
                    </h1>

                    <p>This OTP is valid for 10 minutes.</p>

                    <p>Do not share this OTP with anyone.</p>
                </div>
            `
        });

        console.log("OTP Email Sent Successfully:", email);

        return info;

    } catch (error) {
        console.error("OTP Email Sending Failed:", error);
        throw error;
    }
};


// Send Password Reset Email
export const sendResetPasswordEmail = async (email, resetLink) => {
    try {
        const info = await transporter.sendMail({
            to: email,
            subject: "Reset Your Password - DocuMind",

            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px; border: 1px solid #e5e7eb; border-radius: 12px;">

                    <h2 style="color: #2563eb;">
                        Reset Your Password
                    </h2>

                    <p>
                        We received a request to reset your DocuMind account password.
                    </p>

                    <p>
                        Click the button below to create a new password:
                    </p>

                    <a
                        href="${resetLink}"
                        style="
                            display: inline-block;
                            background-color: #2563eb;
                            color: white;
                            padding: 12px 24px;
                            text-decoration: none;
                            border-radius: 8px;
                            font-weight: bold;
                        "
                    >
                        Reset Password
                    </a>

                    <p style="margin-top: 25px;">
                        This password reset link is valid for 10 minutes.
                    </p>

                    <p>
                        If you did not request a password reset, you can safely ignore this email.
                    </p>

                    <p style="color: #6b7280; font-size: 12px;">
                        For security reasons, do not share this link with anyone.
                    </p>

                    <p>
                        Regards,<br/>
                        DocuMind Team
                    </p>

                </div>
            `
        });

        console.log("Password Reset Email Sent Successfully:", email);

        return info;

    } catch (error) {
        console.error("Password Reset Email Sending Failed:", error);
        throw error;
    }
};
