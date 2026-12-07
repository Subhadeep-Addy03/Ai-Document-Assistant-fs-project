import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Sparkles,
    Mail,
    Lock,
    Eye,
    EyeOff,
    ArrowRight
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/Api.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    // Login API
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!email.trim() || !password) {
            toast.error("Email and password are required");
            return;
        }

        try {
            setLoading(true);

            const response = await api.post("/user/login", {
                email: email.trim(),
                password
            });

            if (response.data.success) {
                const { accessToken, refreshToken, account } = response.data;

                // Save authentication details
                localStorage.setItem("accessToken", accessToken);
                localStorage.setItem("refreshToken", refreshToken);

                login(account);

                toast.success(response.data.message);

                navigate("/dashboard");

            }

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Login failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-slate-50">

            {/* Left Section */}
            <div className="hidden lg:flex w-1/2 bg-slate-900 text-white flex-col justify-between p-12">

                <div className="flex items-center text-black gap-3">
                    <div className="bg-white p-2 rounded-xl">
                        <Sparkles size={20} />
                    </div>

                    <h1 className="text-xl text-green-300 font-bold">
                        Docu <span className="text-yellow-300 font-bold">Sathi</span>
                    </h1>
                </div>

                <div>
                    <h2 className="text-4xl font-bold leading-tight mb-5">
                        Helloo....👋
                        <br />
                        Your knowledge awaits.
                    </h2>

                    <p className="text-indigo-100 text-lg leading-relaxed">
                        Sign in to access your documents
                        and continue your AI-powered conversations.
                    </p>
                </div>

                <p className="text-sm text-indigo-200">
                    © 2026 DocuSathi By Dev. Subhadeep Addy, All rights reserved.
                </p>
            </div>

            {/* Right Section */}
            <div className="flex-1 flex bg-gray-300 items-center justify-center p-6">

                <div className="w-full max-w-md">

                    {/* Mobile Logo */}
                    <div className="lg:hidden flex items-center justify-center gap-2 mb-10">
                        <Sparkles className="text-indigo-600" size={28} />

                        <h1 className="text-2xl font-bold text-slate-800">
                            DocuSathi
                        </h1>
                    </div>

                    <div className="bg-[#101725] rounded-2xl shadow-xl shadow-slate-200/60 p-8 sm:p-10">

                        <h2 className="text-3xl font-bold text-rose-300 mb-2">
                            Welcome Back !
                        </h2>

                        <p className="text-slate-500 font-semibold mb-8">
                            Enter your credentials to access your account.
                        </p>

                        <form onSubmit={handleSubmit} className="space-y-5">

                            {/* Email */}
                            <div>
                                <label className="block text-sm font-semibold text-slate-600 mb-2">
                                    Email Address
                                </label>

                                <div className="relative">
                                    <Mail
                                        size={18}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                    />

                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="Enter your email"
                                        autoComplete="email"
                                        className="w-full pl-11 text-white pr-4 py-3.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                                    />
                                </div>
                            </div>

                            {/* Password */}
                            <div>
                                <label className="block text-sm font-semibold text-slate-600 mb-2">
                                    Password
                                </label>

                                <div className="relative">
                                    <Lock
                                        size={18}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                    />

                                    <input
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Enter your password"
                                        autoComplete="current-password"
                                        className="w-full pl-11 text-white pr-12 py-3.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600"
                                    >
                                        {showPassword ? (
                                            <EyeOff size={18} />
                                        ) : (
                                            <Eye size={18} />
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Forgot Password */}
                            <div className="flex justify-end">
                                <Link
                                    to="/forgot-password"
                                    className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                                >
                                    Forgot Password?
                                </Link>
                            </div>

                            {/* Login Button */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-rose-500 hover:bg-rose-400 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 transition"
                            >
                                {loading ? (
                                    "Signing In..."
                                ) : (
                                    <>
                                        Sign In
                                        <ArrowRight size={18} />
                                    </>
                                )}
                            </button>

                        </form>

                        {/* Register Link */}
                        <p className="text-center text-sm text-slate-500 mt-8">
                            Don't have an account?{" "}
                            <Link
                                to="/register"
                                className="text-indigo-600 font-semibold hover:text-indigo-700"
                            >
                                Create Account
                            </Link>
                        </p>

                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;
