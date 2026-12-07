import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Sparkles,
    User,
    Mail,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
    ShieldCheck,
    FileText,
    BrainCircuit
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/Api.jsx";

function Register() {
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    // Registration API
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (
            !name.trim() ||
            !email.trim() ||
            !password ||
            !confirmPassword
        ) {
            toast.error("All fields are required");
            return;
        }

        if (password.length < 8) {
            toast.error("Password must be at least 8 characters");
            return;
        }

        if (password !== confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }

        try {
            setLoading(true);

            const response = await api.post("/user/account", {
                userName: name.trim(),
                email: email.trim(),
                password
            });

            if (response.data.success) {
                sessionStorage.setItem(
                    "pendingEmail",
                    response.data.account.email
                );

                toast.success(response.data.message);
                navigate("/verify-otp");
            }

        } catch (error) {
            console.log("Registration Error:", error);
            console.log("Error Response:", error.response?.data);
            console.log("Error Status:", error.response?.status);

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Registration failed"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative flex h-dvh w-full overflow-hidden bg-[#080C14] text-white">

            {/* Background Effects */}
            <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-violet-600/[0.07] blur-[100px]" />

            <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-blue-600/[0.06] blur-[110px]" />

            {/* Left Branding Panel */}
            <div className="relative z-10 hidden w-1/2 flex-col justify-between border-r border-white/[0.09] px-12 py-9 xl:flex 2xl:px-16">

                {/* Logo */}
                <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-400/20 bg-white">
                        <Sparkles
                            size={19}
                            className="text-black"
                        />
                    </div>

                    <div>
                        <h1 className="text-xl text-green-300 font-bold">
                            Docu <span className="text-yellow-300 font-bold">Sathi</span>
                        </h1>

                        <p className="text-[9px] tracking-[2px] text-slate-400 font-semibold">
                            DOCUMENT KNOWLEDGE ASSISTANT
                        </p>
                    </div>
                </div>

                {/* Left Content */}
                <div className="max-w-lg">

                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/[0.07] px-3 py-1.5 text-xs text-violet-300">
                        <Sparkles size={13} />
                        Your intelligent workspace
                    </div>

                    <h2 className="text-5xl font-bold leading-[1.18] text-lime-400 tracking-tight 2xl:text-6xl">
                        Your documents.
                        <br />
                        <span className="text-amber-400">Your knowledge.</span>
                        <br />
                        <span className="font-semibold text-pink-500">
                            Powered by AI.
                        </span>
                    </h2>

                    <p className="mt-5 max-w-md text-sm font-semibold leading-7 text-slate-400">
                        Organize your documents, ask questions and
                        discover useful insights with your personal
                        AI-powered knowledge assistant.
                    </p>

                    {/* Features */}
                    <div className="mt-9 space-y-4">

                        <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/10 text-violet-400">
                                <FileText size={18} />
                            </div>

                            <div>
                                <p className="text-sm font-medium text-indigo-600">
                                    Smart Document Management
                                </p>

                                <p className="text-xs font-semibold text-slate-500">
                                    Upload and organize your files
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
                                <BrainCircuit size={18} />
                            </div>

                            <div>
                                <p className="text-sm font-medium text-indigo-600">
                                    AI-Powered Conversations
                                </p>

                                <p className="text-xs font-semibold text-slate-500">
                                    Get answers from your documents
                                </p>
                            </div>
                        </div>

                    </div>
                </div>

                {/* Footer */}
                <p className="text-xs text-slate-600 font-bold" >
                    © 2026 DocuSathi By Dev. Subhadeep Addy, All rights reserved.
                </p>
            </div>

            {/* Right Registration Panel */}
            <div className="relative z-10 flex min-w-0 flex-1 items-center justify-center overflow-y-auto px-4 py-4 xl:overflow-hidden">

                <div className="w-full max-w-[390px]">

                    {/* Mobile Logo */}
                    <div className="mb-4 flex items-center justify-center gap-2 xl:hidden">
                        <Sparkles
                            size={22}
                            className="text-violet-400"
                        />

                        <h1 className="text-xl font-bold">
                            Docu<span className="text-violet-400">Sathi</span>
                        </h1>
                    </div>

                    {/* Registration Card */}
                    <div className="rounded-2xl border border-white/[0.09] bg-[#101725] px-6 py-6 shadow-2xl shadow-black/30 sm:px-7">

                        {/* Heading */}
                        <div className="mb-5">

                            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/10">
                                <User
                                    size={19}
                                    className="text-violet-400"
                                />
                            </div>

                            <h2 className="text-[30px] font-bold text-cyan-300 tracking-tight">
                                Create Account
                            </h2>

                            <p className="mt-1 text-xs font-bold text-slate-400">
                                Enter your details to get started.
                            </p>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-3.5"
                        >

                            {/* Full Name */}
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                                    Full Name
                                </label>

                                <div className="relative">
                                    <User
                                        size={16}
                                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                                    />

                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Enter your full name"
                                        autoComplete="name"
                                        className="h-11 font-semibold w-full rounded-lg border border-white/[0.09] bg-[#0A101C] pl-10 pr-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500/70 focus:ring-2 focus:ring-violet-500/10"
                                    />
                                </div>
                            </div>

                            {/* Email */}
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                                    Email Address
                                </label>

                                <div className="relative">
                                    <Mail
                                        size={16}
                                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                                    />

                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="you@example.com"
                                        autoComplete="email"
                                        className="h-11 w-full font-semibold rounded-lg border border-white/[0.09] bg-[#0A101C] pl-10 pr-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500/70 focus:ring-2 focus:ring-violet-500/10"
                                    />
                                </div>
                            </div>

                            {/* Password */}
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                                    Password
                                </label>

                                <div className="relative">
                                    <Lock
                                        size={16}
                                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                                    />

                                    <input
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Minimum 8 characters"
                                        autoComplete="new-password"
                                        className="h-11 w-full font-semibold rounded-lg border border-white/[0.09] bg-[#0A101C] pl-10 pr-10 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500/70 focus:ring-2 focus:ring-violet-500/10"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-violet-400"
                                        aria-label="Toggle password visibility"
                                    >
                                        {showPassword ? (
                                            <EyeOff size={16} />
                                        ) : (
                                            <Eye size={16} />
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Confirm Password */}
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                                    Confirm Password
                                </label>

                                <div className="relative">
                                    <Lock
                                        size={16}
                                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                                    />

                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="Re-enter your password"
                                        autoComplete="new-password"
                                        className="h-11 w-full rounded-lg font-semibold border border-white/[0.09] bg-[#0A101C] pl-10 pr-10 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500/70 focus:ring-2 focus:ring-violet-500/10"
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowConfirmPassword(!showConfirmPassword)
                                        }
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-violet-400"
                                        aria-label="Toggle confirm password visibility"
                                    >
                                        {showConfirmPassword ? (
                                            <EyeOff size={16} />
                                        ) : (
                                            <Eye size={16} />
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-teal-400 text-sm font-semibold text-black shadow-lg shadow-violet-950/30 transition hover:bg-teal-300 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? (
                                    <>
                                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                        Creating Account...
                                    </>
                                ) : (
                                    <>
                                        Create Account
                                        <ArrowRight size={16} />
                                    </>
                                )}
                            </button>

                        </form>

                        {/* Divider */}
                        <div className="my-4 border-t border-white/[0.07]" />

                        {/* Login Link */}
                        <p className="text-center font-semibold text-xs text-slate-400">
                            Already have an account ?{" "}
                            <Link
                                to="/login"
                                className="font-semibold text-violet-400 transition hover:text-violet-300"
                            >
                                Sign In
                            </Link>
                        </p>

                    </div>

                    {/* Security Footer */}
                    <p className="mt-4 text-center text-[10px] text-slate-600">
                        <ShieldCheck
                            size={12}
                            className="mr-1 inline text-emerald-500"
                        />
                        Secure registration · © 2026 DocuSathi
                    </p>

                </div>
            </div>
        </div>
    );
}

export default Register;
