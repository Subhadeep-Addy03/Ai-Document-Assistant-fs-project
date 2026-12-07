import express from "express"
import { forgotPassword, resetPassword, userLogin, userLogOut, userRegistration } from "../controllers/userController.js"
import { verifyOtp } from "../middleware/verifyOtp.js"
import { hashToken } from "../middleware/hashToken.js"


const userRoute = express.Router()

userRoute.post("/account", userRegistration)
userRoute.post("/verify-otp", verifyOtp)
userRoute.post("/login", userLogin)
userRoute.delete("/logout", hashToken, userLogOut)
// Forgot Password Routes
userRoute.post("/forgot-password", forgotPassword);

userRoute.post("/reset-password/:token", resetPassword);



export default userRoute