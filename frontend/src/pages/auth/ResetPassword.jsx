import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowLeft,
    Loader2,
    CheckCircle
} from "lucide-react";

import toast from "react-hot-toast";
import api from "../../services/Api.jsx";

function ResetPassword() {
    const { token } = useParams();
    const navigate = useNavigate();

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [resetSuccess, setResetSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!token) {
            return toast.error("Invalid password reset link");
        }

        if (password.length < 8) {
            return toast.error("Password must be at least 8 characters");
        }

        if (password !== confirmPassword) {
            return toast.error("Passwords do not match");
        }

        try {
            setLoading(true);

            const response = await api.post(
                `/user/reset-password/${token}`,
                {
                    password,
                    confirmPassword
                }
            );

            toast.success(response.data.message);
            setResetSuccess(true);

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to reset password"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-5">

            <div className="w-full max-w-md">

                {/* Logo */}
                <Link to="/login" className="flex justify-center mb-8">
                    <h1 className="text-3xl font-bold text-slate-900">
                        Docu<span className="text-indigo-600">Mind</span>
                    </h1>
                </Link>

                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-7 sm:p-9">

                    {/* Icon */}
                    <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        {resetSuccess ? (
                            <CheckCircle size={28} className="text-green-600" />
                        ) : (
                            <LockKeyhole size={27} className="text-indigo-600" />
                        )}
                    </div>

                    {/* Heading */}
                    <div className="text-center mb-8">

                        <h2 className="text-2xl font-bold text-slate-900">
                            {resetSuccess
                                ? "Password Reset Successful!"
                                : "Create New Password"}
                        </h2>

                        <p className="text-sm text-slate-500 mt-3 leading-relaxed">
                            {resetSuccess
                                ? "Your password has been updated successfully. You can now login with your new password."
                                : "Enter your new password below. Make sure it is at least 8 characters long."}
                        </p>
                    </div>

                    {!resetSuccess ? (
                        <form onSubmit={handleSubmit}>

                            {/* New Password */}
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                New Password
                            </label>

                            <div className="relative mb-5">

                                <LockKeyhole
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter new password"
                                    className="w-full border border-slate-200 rounded-xl py-3 pl-11 pr-12 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
                                    required
                                    minLength={8}
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                >
                                    {showPassword ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>
                            </div>

                            {/* Confirm Password */}
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Confirm Password
                            </label>

                            <div className="relative mb-6">

                                <LockKeyhole
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Confirm new password"
                                    className="w-full border border-slate-200 rounded-xl py-3 pl-11 pr-12 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
                                    required
                                    minLength={8}
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>
                            </div>

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white py-3 rounded-xl font-semibold text-sm transition"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Resetting Password...
                                    </>
                                ) : (
                                    "Reset Password"
                                )}
                            </button>

                        </form>
                    ) : (
                        <button
                            onClick={() => navigate("/login")}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold text-sm transition"
                        >
                            Go to Login
                        </button>
                    )}

                    {!resetSuccess && (
                        <Link
                            to="/login"
                            className="flex items-center justify-center gap-2 text-sm text-slate-500 hover:text-indigo-600 font-medium mt-7 transition"
                        >
                            <ArrowLeft size={17} />
                            Back to Login
                        </Link>
                    )}

                </div>

                <p className="text-center text-xs text-slate-400 mt-6">
                    © {new Date().getFullYear()} DocuMind. All rights reserved.
                </p>

            </div>
        </div>
    );
}

export default ResetPassword;
