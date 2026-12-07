import { useNavigate } from "react-router-dom";
import {
    User,
    Mail,
    ShieldCheck,
    LockKeyhole,
    LogOut,
    Settings as SettingsIcon,
    ChevronRight,
    Fingerprint,
    Shield,
    CheckCircle2,
    ArrowLeft,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext.jsx";

function Settings() {
    const { account, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    const userName = account?.userName || "User";
    const userEmail = account?.email || "Not available";
    const initial = userName.charAt(0).toUpperCase();

    return (
        <div className="min-h-full bg-[#080D18] text-slate-200">
            <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">

                {/* Back Button */}
                <button
                    onClick={() => navigate("/dashboard")}
                    className="mb-6 inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#111827] px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-indigo-400/30 hover:bg-indigo-500/10 hover:text-white"
                >
                    <ArrowLeft size={17} />
                    Back to Dashboard
                </button>

                {/* Page Header */}
                <section className="mb-7">
                    <div className="mb-2 flex items-center gap-2 text-indigo-400">
                        <SettingsIcon size={16} />
                        <span className="text-xs font-semibold uppercase tracking-[1.5px]">
                            Preferences
                        </span>
                    </div>

                    <h2 className="text-2xl font-bold tracking-tight text-white">
                        Settings
                    </h2>

                    <p className="mt-1.5 text-sm text-slate-500">
                        Manage your profile, security and account preferences.
                    </p>
                </section>

                {/* Profile Card */}
                <section className="mb-5 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111827]">
                    <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                        <div className="flex min-w-0 items-center gap-4">
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/10 text-2xl font-bold text-indigo-400">
                                {initial}
                            </div>

                            <div className="min-w-0">
                                <div className="mb-1.5 flex items-center gap-1.5">
                                    <h3 className="truncate text-lg font-semibold text-white">
                                        {userName}
                                    </h3>
                                    <CheckCircle2
                                        size={15}
                                        className="shrink-0 text-emerald-400"
                                    />
                                </div>

                                <p className="break-all text-sm text-slate-400">
                                    {userEmail}
                                </p>
                            </div>
                        </div>

                        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-400/15 bg-emerald-400/[0.07] px-3 py-1.5 text-[11px] font-medium text-emerald-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                            Active Account
                        </span>
                    </div>

                    <div className="grid border-t border-white/[0.06] sm:grid-cols-2">
                        <div className="flex items-center gap-3 px-5 py-4 sm:px-6">
                            <div className="rounded-lg bg-white/[0.04] p-2 text-slate-400">
                                <User size={17} />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[11px] text-slate-500">
                                    Account Name
                                </p>
                                <p className="mt-0.5 truncate text-sm font-medium text-slate-200">
                                    {userName}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 border-t border-white/[0.06] px-5 py-4 sm:border-l sm:border-t-0 sm:px-6">
                            <div className="rounded-lg bg-white/[0.04] p-2 text-slate-400">
                                <Mail size={17} />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[11px] text-slate-500">
                                    Email Address
                                </p>
                                <p className="mt-0.5 break-all text-sm font-medium text-slate-200">
                                    {userEmail}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Security Settings */}
                <section className="mb-5 rounded-2xl border border-white/[0.08] bg-[#111827] p-5 sm:p-6">
                    <div className="mb-5 flex items-center gap-3">
                        <div className="rounded-xl border border-indigo-400/15 bg-indigo-500/10 p-2.5 text-indigo-400">
                            <ShieldCheck size={19} />
                        </div>

                        <div>
                            <h3 className="text-sm font-semibold text-white">
                                Security & Privacy
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                                Keep your account protected.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-col gap-4 rounded-xl border border-white/[0.06] bg-[#0B1220] p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-3">
                            <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-400">
                                <LockKeyhole size={18} />
                            </div>

                            <div>
                                <h4 className="text-sm font-medium text-slate-200">
                                    Password Management
                                </h4>
                                <p className="mt-1 max-w-md text-xs leading-5 text-slate-500">
                                    Reset your password using your registered email address.
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={() => navigate("/forgot-password")}
                            className="flex shrink-0 items-center justify-center gap-2 rounded-lg border border-indigo-400/20 bg-indigo-500/10 px-4 py-2.5 text-xs font-semibold text-indigo-300 transition hover:border-indigo-400/40 hover:bg-indigo-500/15"
                        >
                            Reset Password
                            <ChevronRight size={15} />
                        </button>
                    </div>

                    <div className="mt-4 flex items-start gap-2.5 text-xs leading-5 text-slate-500">
                        <Fingerprint size={17} className="mt-0.5 shrink-0 text-emerald-400" />
                        <p>
                            Your account is protected with password-based authentication.
                            Never share your password with anyone.
                        </p>
                    </div>
                </section>

                {/* Account Management */}
                <section className="rounded-2xl border border-white/[0.08] bg-[#111827] p-5 sm:p-6">
                    <div className="mb-5 flex items-center gap-3">
                        <div className="rounded-xl border border-slate-400/10 bg-white/[0.04] p-2.5 text-slate-300">
                            <Shield size={19} />
                        </div>

                        <div>
                            <h3 className="text-sm font-semibold text-white">
                                Account Management
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                                Manage your current session.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-col gap-4 rounded-xl border border-red-400/10 bg-red-500/[0.035] p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h4 className="text-sm font-medium text-slate-200">
                                Sign out of your account
                            </h4>
                            <p className="mt-1 text-xs text-slate-500">
                                You will need to log in again to access your workspace.
                            </p>
                        </div>

                        <button
                            onClick={handleLogout}
                            className="flex shrink-0 items-center justify-center gap-2 rounded-lg border border-red-400/20 bg-red-500/10 px-5 py-2.5 text-xs font-semibold text-red-400 transition hover:border-red-400/40 hover:bg-red-500/15"
                        >
                            <LogOut size={15} />
                            Logout
                        </button>
                    </div>
                </section>

                {/* Footer */}
                <footer className="mt-7 border-t border-white/[0.06] pt-5 text-center">
                    <p className="text-[11px] text-slate-600">
                        © {new Date().getFullYear()} DocuSathi. All rights reserved.
                    </p>
                </footer>
            </main>
        </div>
    );
}

export default Settings;