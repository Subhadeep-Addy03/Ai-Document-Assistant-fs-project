import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, LockKeyhole, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/Api.jsx";

function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!email.trim()) {
            return toast.error("Please enter your email address");
        }

        try {
            setLoading(true);

            const response = await api.post("/user/forgot-password", {
                email: email.trim()
            });

            toast.success(response.data.message);
            setSubmitted(true);

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to process your request"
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
                        {submitted ? (
                            <Mail size={27} className="text-indigo-600" />
                        ) : (
                            <LockKeyhole size={27} className="text-indigo-600" />
                        )}
                    </div>

                    <div className="text-center mb-8">

                        <h2 className="text-2xl font-bold text-slate-900">
                            {submitted
                                ? "Check Your Email"
                                : "Forgot Password?"}
                        </h2>

                        <p className="text-sm text-slate-500 mt-3 leading-relaxed">
                            {submitted
                                ? "If a verified account exists with this email, a password reset link will be sent. Please check your inbox."
                                : "No worries! Enter your registered email address and we'll send you a password reset link."}
                        </p>
                    </div>

                    {!submitted ? (
                        <form onSubmit={handleSubmit}>

                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Email Address
                            </label>

                            <div className="relative mb-6">

                                <Mail
                                    size={19}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter your registered email"
                                    className="w-full border border-slate-200 rounded-xl py-3 pl-12 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white py-3 rounded-xl font-semibold text-sm transition"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Sending...
                                    </>
                                ) : (
                                    "Send Reset Link"
                                )}
                            </button>

                        </form>
                    ) : (
                        <button
                            onClick={() => {
                                setSubmitted(false);
                                setEmail("");
                            }}
                            className="w-full border border-indigo-200 text-indigo-600 hover:bg-indigo-50 py-3 rounded-xl font-semibold text-sm transition"
                        >
                            Try Another Email
                        </button>
                    )}

                    {/* Back to Login */}
                    <Link
                        to="/login"
                        className="flex items-center justify-center gap-2 text-sm text-slate-500 hover:text-indigo-600 font-medium mt-7 transition"
                    >
                        <ArrowLeft size={17} />
                        Back to Login
                    </Link>

                </div>

                <p className="text-center text-xs text-slate-400 mt-6">
                    © {new Date().getFullYear()} DocuMind. All rights reserved.
                </p>

            </div>
        </div>
    );
}

export default ForgotPassword;
