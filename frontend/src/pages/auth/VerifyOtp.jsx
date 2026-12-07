import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Sparkles,
    ArrowRight,
    Mail
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/Api.jsx";

function VerifyOtp() {
    const navigate = useNavigate();

    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);

    // Get registered email from sessionStorage
    const email = sessionStorage.getItem("pendingEmail");

    // Verify OTP API
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!email) {
            toast.error("Registration email not found. Please register again.");
            navigate("/register");
            return;
        }

        if (otp.length !== 6) {
            toast.error("Please enter a valid 6-digit OTP");
            return;
        }

        try {
            setLoading(true);

            const response = await api.post("/user/verify-otp", {
                email,
                otp
            });

            if (response.data.success) {
                toast.success(response.data.message);

                sessionStorage.removeItem("pendingEmail");

                navigate("/login");
            }

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "OTP verification failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-slate-50">

            {/* Left Section */}
            <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 text-white flex-col justify-between p-12">

                <div className="flex items-center gap-3">
                    <div className="bg-white/20 p-2 rounded-xl">
                        <Sparkles size={28} />
                    </div>

                    <h1 className="text-2xl font-bold">
                        DocuMind
                    </h1>
                </div>

                <div>
                    <h2 className="text-4xl font-bold leading-tight mb-5">
                        One more step to get started.
                    </h2>

                    <p className="text-indigo-100 text-lg leading-relaxed">
                        Verify your email address to securely
                        access your AI-powered document workspace.
                    </p>
                </div>

                <p className="text-sm text-indigo-200">
                    © 2026 DocuMind. All rights reserved.
                </p>
            </div>

            {/* Right Section */}
            <div className="flex-1 flex items-center justify-center p-6">

                <div className="w-full max-w-md">

                    {/* Mobile Logo */}
                    <div className="lg:hidden flex items-center justify-center gap-2 mb-10">
                        <Sparkles className="text-indigo-600" size={28} />

                        <h1 className="text-2xl font-bold text-slate-800">
                            DocuMind
                        </h1>
                    </div>

                    <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 p-8 sm:p-10">

                        <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center mb-6">
                            <Mail className="text-indigo-600" size={27} />
                        </div>

                        <h2 className="text-3xl font-bold text-slate-800 mb-3">
                            Verify your email
                        </h2>

                        <p className="text-slate-500 mb-3 leading-relaxed">
                            We've sent a 6-digit verification code to your registered email address.
                        </p>

                        <p className="text-sm text-indigo-600 font-medium mb-8 break-all">
                            {email || "No registered email found"}
                        </p>

                        <form onSubmit={handleSubmit}>

                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Enter OTP
                            </label>

                            <input
                                type="text"
                                inputMode="numeric"
                                maxLength={6}
                                value={otp}
                                onChange={(e) =>
                                    setOtp(e.target.value.replace(/\D/g, ""))
                                }
                                placeholder="Enter 6-digit OTP"
                                autoComplete="one-time-code"
                                className="w-full px-4 py-4 border border-slate-200 rounded-xl text-center text-2xl tracking-[0.6em] font-semibold outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                            />

                            <button
                                type="submit"
                                disabled={loading || !email}
                                className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 transition shadow-lg shadow-indigo-200"
                            >
                                {loading ? (
                                    "Verifying..."
                                ) : (
                                    <>
                                        Verify Email
                                        <ArrowRight size={18} />
                                    </>
                                )}
                            </button>

                        </form>

                        <div className="border-t border-slate-100 mt-7 pt-6 text-center">
                            <Link
                                to="/login"
                                className="text-sm text-slate-500 hover:text-indigo-600 font-medium"
                            >
                                Back to Login
                            </Link>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}

export default VerifyOtp;
