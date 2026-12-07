
import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    FileText,
    MessageSquare,
    Settings,
    LogOut,
    Menu,
    X,
    Sparkles,
    ChevronRight,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext.jsx";
import api from "../../services/Api.jsx";
import toast from "react-hot-toast";

function DashboardLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const { account, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const navigationItems = [
        { name: "Overview", icon: LayoutDashboard, path: "/dashboard" },
        { name: "My Documents", icon: FileText, path: "/documents" },
        { name: "AI Conversations", icon: MessageSquare, path: "/chat" },
        { name: "Settings", icon: Settings, path: "/settings" },
    ];

    const currentPage =
        navigationItems.find((item) => item.path === location.pathname)?.name ||
        "Workspace";

    const userName = account?.userName || "User";
    const userEmail = account?.email || "";
    const initial = userName.charAt(0).toUpperCase();
    const firstName = userName.split(" ")[0];

    const handleLogout = async () => {
        try {
            await api.delete("/user/logout");
            toast.success("Logged out successfully");
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Logout request failed"
            );
        } finally {
            logout();
            navigate("/login", { replace: true });
        }
    };

    return (
        <div className="min-h-screen bg-[#080D1A] text-slate-200">

            {/* Mobile Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <div className="flex min-h-screen">

                {/* Sidebar */}
                <aside
                    className={`
                        fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col
                        border-r border-white/[0.07] bg-[#0D1424]
                        transition-transform duration-300
                        lg:static lg:translate-x-0
                        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
                    `}
                >
                    {/* Brand */}
                    <div className="flex h-[82px] items-center justify-between border-b border-white/[0.07] px-6">

                        <button
                            onClick={() => navigate("/dashboard")}
                            className="flex items-center gap-3"
                        >
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white">
                                <Sparkles size={24} className="text-black" />
                            </div>

                            <div className="text-left">
                                <h1 className="text-xl font-bold tracking-tight text-green-300">
                                    Docu <span className="text-yellow-300">Sathi</span>
                                </h1>

                                <p className="text-[12px] font-bold tracking-[2px] text-slate-300">
                                    Know In Details
                                </p>
                            </div>
                        </button>

                        <button
                            onClick={() => setSidebarOpen(false)}
                            className="rounded-lg p-2 text-slate-400 hover:bg-white/5 lg:hidden"
                        >
                            <X size={19} />
                        </button>
                    </div>

                    {/* Navigation */}
                    <div className="flex-1 px-4 py-7">

                        <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[2px] text-slate-500">
                            Workspace
                        </p>

                        <nav className="space-y-2">
                            {navigationItems.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <NavLink
                                        key={item.path}
                                        to={item.path}
                                        end
                                        onClick={() => setSidebarOpen(false)}
                                        className={({ isActive }) => `
                                            group flex w-full items-center gap-3
                                            rounded-xl border px-4 py-3.5
                                            text-sm font-medium transition-all duration-200
                                            ${
                                                isActive
                                                    ? "border-indigo-400/20 bg-indigo-500/10 text-indigo-300"
                                                    : "border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-white"
                                            }
                                        `}
                                    >
                                        {({ isActive }) => (
                                            <>
                                                <Icon
                                                    size={19}
                                                    className={
                                                        isActive
                                                            ? "text-indigo-400"
                                                            : "text-slate-500 group-hover:text-slate-300"
                                                    }
                                                />

                                                <span className="flex-1">
                                                    {item.name}
                                                </span>

                                                {isActive && (
                                                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                                                )}
                                            </>
                                        )}
                                    </NavLink>
                                );
                            })}
                        </nav>

                        {/* AI Card */}
                        <div className="relative mt-10 overflow-hidden rounded-2xl border border-indigo-400/20 bg-gradient-to-br from-indigo-500/15 via-violet-500/10 to-transparent p-5">

                            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
                                <Sparkles size={20} />
                            </div>

                            <h3 className="text-sm font-semibold text-white">
                                AI Knowledge Assistant
                            </h3>

                            <p className="mt-2 text-xs leading-6 text-slate-400">
                                Turn your documents into knowledge. Ask questions and get intelligent answers.
                            </p>

                            <button
                                onClick={() => {
                                    navigate("/chat");
                                    setSidebarOpen(false);
                                }}
                                className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-purple-500 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-purple-400"
                            >
                                Start Conversation
                                <ChevronRight size={15} />
                            </button>
                        </div>
                    </div>

                    {/* User Profile */}
                    <div className="border-t border-white/[0.07] p-4">
                        <div className="flex items-center gap-3 rounded-xl p-2">

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-indigo-400/30 bg-indigo-500/15 font-bold text-indigo-300">
                                {initial}
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-white">
                                    {userName}
                                </p>

                                <p className="truncate text-xs text-slate-500">
                                    {userEmail}
                                </p>
                            </div>

                            <button
                                onClick={handleLogout}
                                title="Logout"
                                className="rounded-lg p-2 text-slate-500 transition hover:bg-red-500/10 hover:text-red-400"
                            >
                                <LogOut size={18} />
                            </button>
                        </div>
                    </div>
                </aside>

                {/* Main Area */}
                <main className="min-w-0 flex-1">

                    {/* Top Navbar */}
                    <header className="sticky top-0 z-30 flex h-[82px] items-center justify-between border-b border-white/[0.07] bg-[#0B1120]/90 px-4 backdrop-blur-xl sm:px-7 lg:px-9">

                        <div className="flex items-center gap-3">

                            <button
                                onClick={() => setSidebarOpen(true)}
                                className="rounded-xl border border-white/10 p-2.5 text-slate-300 hover:bg-white/5 lg:hidden"
                            >
                                <Menu size={20} />
                            </button>

                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-slate-500">
                                        Workspace
                                    </span>

                                    <ChevronRight size={13} className="text-slate-600" />

                                    <span className="text-xs font-medium text-indigo-300">
                                        {currentPage}
                                    </span>
                                </div>

                                <h2 className="mt-1 text-lg font-bold text-white sm:text-xl">
                                    {currentPage}
                                </h2>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="hidden text-right sm:block">
                                <p className="text-xs font-semibold text-white">
                                    {firstName}
                                </p>

                                <p className="text-[10px] text-slate-500">
                                    Workspace Member
                                </p>
                            </div>

                            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-indigo-400/30 bg-gradient-to-br from-indigo-500/30 to-violet-500/20 font-bold text-indigo-200">
                                {initial}
                            </div>
                        </div>
                    </header>

                    {/* Page Content */}
                    <div className="min-w-0">
                        <Outlet />
                    </div>

                </main>
            </div>
        </div>
    );
}

export default DashboardLayout;
