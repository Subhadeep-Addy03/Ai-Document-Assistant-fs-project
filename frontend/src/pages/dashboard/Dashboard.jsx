import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    FileText,
    MessageSquare,
    Settings,
    LogOut,
    Menu,
    X,
    Search,
    Upload,
    Plus,
    Clock,
    Sparkles,
    ArrowUpRight,
    FolderOpen,
    Loader2,
    AlertCircle,
    HardDrive,
    ChevronRight,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext.jsx";
import api from "../../services/Api.jsx";
import toast from "react-hot-toast";

function Dashboard() {
    const navigate = useNavigate();
    const location = useLocation();
    const { account, logout } = useAuth();

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [documents, setDocuments] = useState([]);
    const [chats, setChats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState("");
    const [search, setSearch] = useState("");

    const searchQuery = search.trim().toLowerCase();

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setFetchError("");

            const [documentResponse, chatResponse] = await Promise.all([
                api.get("/document/all"),
                api.get("/chat/all"),
            ]);

            setDocuments(documentResponse.data.documents || []);
            setChats(chatResponse.data.chats || []);
        } catch (error) {
            console.log("Dashboard Fetch Error:", error);

            setFetchError(
                error.response?.data?.message ||
                "Unable to load your workspace data."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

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

    const handleNavigation = (path) => {
        navigate(path);
        setSidebarOpen(false);
    };

    const userName = account?.userName || "User";
    const userEmail = account?.email || "";
    const firstName = userName.split(" ")[0];
    const initial = userName.charAt(0).toUpperCase();

    const totalDocuments = documents.length;
    const totalConversations = chats.length;

    const processedDocuments = documents.filter(
        (doc) => doc.status === "processed"
    ).length;

    const totalStorage = documents.reduce(
        (total, document) => total + (Number(document.fileSize) || 0),
        0
    );

    const formatStorage = (bytes) => {
        if (!bytes) return "0 MB";

        const mb = bytes / (1024 * 1024);

        if (mb < 1) return `${(bytes / 1024).toFixed(1)} KB`;
        if (mb >= 1024) return `${(mb / 1024).toFixed(2)} GB`;

        return `${mb.toFixed(2)} MB`;
    };

    const formatDate = (date) => {
        if (!date) return "Recently";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    const navigationItems = [
        {
            name: "Overview",
            icon: LayoutDashboard,
            path: "/dashboard",
        },
        {
            name: "My Documents",
            icon: FileText,
            path: "/documents",
        },
        {
            name: "AI Conversations",
            icon: MessageSquare,
            path: "/chat",
        },
        {
            name: "Settings",
            icon: Settings,
            path: "/settings",
        },
    ];

    // Search uploaded documents by title or original file name.
    const recentDocuments = useMemo(() => {
        return [...documents]
            .filter((doc) => {
                const title = (doc.title || "").toLowerCase();
                const fileName = (doc.fileName || "").toLowerCase();

                return (
                    !searchQuery ||
                    title.includes(searchQuery) ||
                    fileName.includes(searchQuery)
                );
            })
            .sort(
                (a, b) =>
                    new Date(b.createdAt || 0) -
                    new Date(a.createdAt || 0)
            )
            .slice(0, searchQuery ? 20 : 5);
    }, [documents, searchQuery]);

    // Search conversations by their title.
    const recentChats = useMemo(() => {
        return [...chats]
            .filter((chat) =>
                (chat.title || "New Chat").toLowerCase().includes(searchQuery)
            )
            .sort(
                (a, b) =>
                    new Date(b.lastMessageAt || b.updatedAt || 0) -
                    new Date(a.lastMessageAt || a.updatedAt || 0)
            )
            .slice(0, searchQuery ? 20 : 5);
    }, [chats, searchQuery]);

    const stats = [
        {
            title: "Total Documents",
            value: totalDocuments,
            subtitle: `${processedDocuments} processed successfully`,
            icon: FileText,
            color: "text-indigo-400",
            bg: "bg-indigo-500/10",
            border: "border-indigo-500/20",
        },
        {
            title: "AI Conversations",
            value: totalConversations,
            subtitle: "Your AI chat history",
            icon: MessageSquare,
            color: "text-violet-400",
            bg: "bg-violet-500/10",
            border: "border-violet-500/20",
        },
        {
            title: "Storage Used",
            value: formatStorage(totalStorage),
            subtitle: "Total uploaded file size",
            icon: HardDrive,
            color: "text-cyan-400",
            bg: "bg-cyan-500/10",
            border: "border-cyan-500/20",
        },
    ];

    const isActive = (path) => location.pathname === path;

    return (
        <div className="min-h-screen bg-[#080D1A] text-slate-200">

            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <div className="flex min-h-screen">

                {/* SIDEBAR */}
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
                            onClick={() => handleNavigation("/dashboard")}
                            className="flex items-center gap-3"
                        >
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white shadow-lg shadow-indigo-500/20">
                                <Sparkles size={24} className="text-black" />
                            </div>

                            <div className="text-left">
                                <h1 className="text-xl font-bold tracking-tight text-green-300">
                                    Docu <span className="text-yellow-300">Sathi</span>
                                </h1>

                                <p className="text-[12px] tracking-[2px] font-bold text-slate-300">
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
                                const active = isActive(item.path);

                                return (
                                    <button
                                        key={item.path}
                                        onClick={() => handleNavigation(item.path)}
                                        className={`
                                            group flex w-full items-center gap-3
                                            rounded-xl px-4 py-3.5 text-sm font-medium
                                            transition-all duration-200
                                            ${active
                                                ? "border border-indigo-400/20 bg-indigo-500/10 text-indigo-300 shadow-lg shadow-indigo-950/20"
                                                : "border border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-white"
                                            }
                                        `}
                                    >
                                        <Icon
                                            size={19}
                                            className={
                                                active
                                                    ? "text-indigo-400"
                                                    : "text-slate-500 group-hover:text-slate-300"
                                            }
                                        />

                                        <span className="flex-1 text-left">
                                            {item.name}
                                        </span>

                                        {active && (
                                            <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 shadow-[0_0_8px_#818cf8]" />
                                        )}
                                    </button>
                                );
                            })}
                        </nav>

                        {/* AI Card */}
                        <div className="relative mt-10 overflow-hidden rounded-2xl border border-indigo-400/20 bg-gradient-to-br from-indigo-500/15 via-violet-500/10 to-transparent p-5">
                            <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-indigo-500/10 blur-2xl" />

                            <div className="relative">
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
                                    onClick={() => handleNavigation("/chat")}
                                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-purple-500 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-purple-400"
                                >
                                    Start Conversation
                                    <ArrowUpRight size={15} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Clickable User Profile + Logout */}
                    <div className="border-t border-white/[0.07] p-4">
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => handleNavigation("/settings")}
                                title="Open profile settings"
                                className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-2 text-left transition hover:bg-white/[0.05]"
                            >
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

                                    <p className="mt-0.5 text-[10px] text-indigo-400">
                                        Profile & Settings
                                    </p>
                                </div>

                                <ChevronRight
                                    size={16}
                                    className="shrink-0 text-slate-500"
                                />
                            </button>

                            <button
                                onClick={handleLogout}
                                title="Logout"
                                aria-label="Logout"
                                className="shrink-0 rounded-lg p-2.5 text-slate-500 transition hover:bg-red-500/10 hover:text-red-400"
                            >
                                <LogOut size={18} />
                            </button>
                        </div>
                    </div>
                </aside>

                {/* MAIN AREA */}
                <main className="min-w-0 flex-1">

                    {/* TOP NAVBAR */}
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

                                    <ChevronRight
                                        size={13}
                                        className="text-slate-600"
                                    />

                                    <span className="text-xs font-medium text-indigo-300">
                                        Overview
                                    </span>
                                </div>

                                <h2 className="mt-1 text-lg font-bold text-white sm:text-xl">
                                    Dashboard
                                </h2>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 sm:gap-4">

                            {/* Desktop Workspace Search */}
                            <div className="relative hidden md:block">
                                <Search
                                    size={17}
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                                />

                                <input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search documents & chats..."
                                    aria-label="Search documents and conversations"
                                    className="w-56 rounded-xl border border-white/10 bg-white/[0.04] py-2.5 pl-10 pr-10 text-xs text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400/50 focus:bg-white/[0.06] lg:w-72"
                                />

                                {search && (
                                    <button
                                        type="button"
                                        onClick={() => setSearch("")}
                                        aria-label="Clear search"
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-white"
                                    >
                                        <X size={15} />
                                    </button>
                                )}
                            </div>

                            <div className="hidden h-8 w-px bg-white/10 sm:block" />

                            {/* Click avatar/name to open Settings */}
                            <button
                                type="button"
                                onClick={() => handleNavigation("/settings")}
                                title="Open profile settings"
                                aria-label="Open profile settings"
                                className="group flex items-center gap-3 rounded-xl p-1.5 transition hover:bg-white/[0.05]"
                            >
                                <div className="hidden text-right sm:block">
                                    <p className="text-xs font-semibold text-white transition group-hover:text-indigo-300">
                                        {firstName}
                                    </p>

                                    <p className="text-[10px] text-slate-500">
                                        Workspace Member
                                    </p>
                                </div>

                                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-indigo-400/30 bg-indigo-500/15 font-bold text-indigo-200 transition group-hover:border-indigo-400/60">
                                    {initial}
                                </div>
                            </button>
                        </div>
                    </header>

                    {/* DASHBOARD CONTENT */}
                    <div className="mx-auto max-w-[1500px] p-4 sm:p-7 lg:p-9">

                        {/* Mobile Workspace Search */}
                        <div className="mb-6 md:hidden">
                            <div className="relative">
                                <Search
                                    size={17}
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                                />

                                <input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search documents & chats..."
                                    aria-label="Search documents and conversations"
                                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-3 pl-10 pr-10 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400/50"
                                />

                                {search && (
                                    <button
                                        type="button"
                                        onClick={() => setSearch("")}
                                        aria-label="Clear search"
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                                    >
                                        <X size={16} />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Search Summary */}
                        {searchQuery && !loading && (
                            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-400/15 bg-indigo-500/[0.06] px-4 py-3">
                                <p className="text-xs text-slate-300">
                                    Results for{" "}
                                    <span className="font-semibold text-white">
                                        “{search.trim()}”
                                    </span>
                                </p>

                                <p className="text-xs text-indigo-300">
                                    {recentDocuments.length} document(s) ·{" "}
                                    {recentChats.length} conversation(s)
                                </p>
                            </div>
                        )}

                        {/* Welcome */}
                        <section className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                            <div>
                                <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[2px] text-indigo-400">
                                    <Sparkles size={14} />
                                    Your personal workspace
                                </p>

                                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                                    Welcome back, {firstName}
                                    <span className="text-indigo-400">.</span>
                                </h1>

                                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
                                    Manage your documents, explore your knowledge base, and continue your AI conversations.
                                </p>
                            </div>

                            <button
                                onClick={() => handleNavigation("/documents")}
                                className="flex items-center justify-center gap-2 rounded-xl bg-green-300 text-black px-5 py-3 text-sm font-semibold shadow-lg shadow-indigo-950/40 transition hover:-translate-y-0.5 hover:from-indigo-400 hover:to-violet-400"
                            >
                                <Upload size={17} />
                                Upload Document
                            </button>
                        </section>

                        {/* Error */}
                        {fetchError && (
                            <div className="mb-6 flex flex-col gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-center gap-2 text-sm text-red-300">
                                    <AlertCircle size={18} />
                                    {fetchError}
                                </div>

                                <button
                                    onClick={fetchDashboardData}
                                    className="text-left text-xs font-semibold text-red-300 hover:text-white"
                                >
                                    Try Again
                                </button>
                            </div>
                        )}

                        {/* Statistics */}
                        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {stats.map((stat) => {
                                const Icon = stat.icon;

                                return (
                                    <div
                                        key={stat.title}
                                        className={`group rounded-2xl border ${stat.border} bg-[#10192B] p-5 transition duration-300 hover:-translate-y-1 hover:border-indigo-400/30 hover:shadow-xl hover:shadow-black/20 sm:p-6`}
                                    >
                                        <div className="mb-6 flex items-center justify-between">
                                            <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}>
                                                <Icon size={22} />
                                            </div>

                                            <ArrowUpRight
                                                size={18}
                                                className="text-slate-600 transition group-hover:text-indigo-400"
                                            />
                                        </div>

                                        <p className="text-sm font-medium text-slate-400">
                                            {stat.title}
                                        </p>

                                        <h3 className="mt-2 text-3xl font-bold tracking-tight text-white">
                                            {loading ? (
                                                <Loader2
                                                    size={24}
                                                    className="animate-spin text-indigo-400"
                                                />
                                            ) : (
                                                stat.value
                                            )}
                                        </h3>

                                        <p className="mt-2 text-xs text-slate-500">
                                            {stat.subtitle}
                                        </p>
                                    </div>
                                );
                            })}
                        </section>

                        {/* AI HERO BANNER */}
                        <section className="relative mb-8 overflow-hidden rounded-3xl border border-indigo-400/20 bg-gradient-to-br from-[#1B2450] via-[#171B3A] to-[#10192B] p-6 sm:p-9 lg:p-10">
                            <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-indigo-500/15 blur-3xl" />

                            <div className="absolute -bottom-32 right-1/4 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />

                            <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
                                <div className="max-w-2xl">
                                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-300/20 bg-indigo-300/10 px-3 py-1.5 text-xs font-semibold text-indigo-200">
                                        <Sparkles size={14} />
                                        AI-POWERED KNOWLEDGE
                                    </div>

                                    <h2 className="text-2xl font-bold leading-tight text-white sm:text-3xl lg:text-4xl">
                                        Your documents.
                                        <br />
                                        Your knowledge.{" "}
                                        <span className="text-indigo-300">
                                            One AI workspace.
                                        </span>
                                    </h2>

                                    <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300">
                                        Upload your PDF files, ask questions in natural language, and discover insights from your own documents.
                                    </p>

                                    <button
                                        onClick={() => handleNavigation("/chat")}
                                        className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-50"
                                    >
                                        <Sparkles size={17} />
                                        Ask AI Assistant
                                        <ArrowUpRight size={16} />
                                    </button>
                                </div>

                                <div className="hidden h-40 w-40 shrink-0 items-center justify-center rounded-[36px] border border-white/10 bg-white/[0.04] shadow-2xl shadow-indigo-950/40 lg:flex">
                                    <div className="flex h-25 w-25 items-center justify-center rounded-[28px] bg-white shadow-xl shadow-indigo-900/50">
                                        <Sparkles
                                            size={44}
                                            className="text-black"
                                        />
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Recent Documents */}
                        <section className="mb-7 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#10192B]">
                            <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-5 sm:px-6">
                                <div>
                                    <h3 className="font-bold text-white">
                                        Recent Documents
                                    </h3>

                                    <p className="mt-1 text-xs text-slate-500">
                                        Your recently uploaded files
                                    </p>
                                </div>

                                <button
                                    onClick={() => handleNavigation("/documents")}
                                    className="flex items-center gap-1 text-xs font-semibold text-indigo-400 transition hover:text-indigo-300"
                                >
                                    View All
                                    <ArrowUpRight size={15} />
                                </button>
                            </div>

                            {loading ? (
                                <div className="flex justify-center py-12">
                                    <Loader2
                                        className="animate-spin text-indigo-400"
                                        size={27}
                                    />
                                </div>
                            ) : recentDocuments.length === 0 ? (
                                <div className="flex flex-col items-center px-5 py-12 text-center">
                                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400">
                                        <FolderOpen size={27} />
                                    </div>

                                    <h4 className="font-semibold text-white">
                                        {searchQuery
                                            ? "No matching documents"
                                            : "No documents yet"}
                                    </h4>

                                    <p className="mt-2 max-w-sm text-xs leading-6 text-slate-500">
                                        {searchQuery
                                            ? "Try searching with a different document name or file name."
                                            : "Upload your first PDF document to start building your personal knowledge base."}
                                    </p>

                                    {!searchQuery && (
                                        <button
                                            onClick={() => handleNavigation("/documents")}
                                            className="mt-5 flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-400"
                                        >
                                            <Plus size={15} />
                                            Upload First Document
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <div className="divide-y divide-white/[0.05]">
                                    {recentDocuments.map((document) => (
                                        <button
                                            type="button"
                                            key={document._id}
                                            onClick={() =>
                                                handleNavigation(
                                                    `/documents/view/${document._id}`
                                                )
                                            }
                                            className="flex w-full flex-col gap-3 px-5 py-4 text-left transition hover:bg-white/[0.025] sm:flex-row sm:items-center sm:justify-between sm:px-6"
                                        >
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
                                                    <FileText size={21} />
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold text-slate-200">
                                                        {document.title || document.fileName}
                                                    </p>

                                                    <p className="mt-1 truncate text-xs text-slate-500">
                                                        {document.fileName}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between gap-4 pl-14 sm:pl-0">
                                                <span
                                                    className={`rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-wide ${document.status === "processed"
                                                        ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-400"
                                                        : document.status === "failed"
                                                            ? "border-red-400/20 bg-red-400/10 text-red-400"
                                                            : "border-amber-400/20 bg-amber-400/10 text-amber-400"
                                                        }`}
                                                >
                                                    {document.status || "uploaded"}
                                                </span>

                                                <span className="flex items-center gap-1.5 whitespace-nowrap text-xs text-slate-500">
                                                    <Clock size={13} />
                                                    {formatDate(document.createdAt)}
                                                </span>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </section>

                        {/* Recent Conversations */}
                        <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#10192B]">
                            <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-5 sm:px-6">
                                <div>
                                    <h3 className="font-bold text-white">
                                        Recent AI Conversations
                                    </h3>

                                    <p className="mt-1 text-xs text-slate-500">
                                        Continue where you left off
                                    </p>
                                </div>

                                <button
                                    onClick={() => handleNavigation("/chat")}
                                    className="flex items-center gap-1 text-xs font-semibold text-indigo-400 transition hover:text-indigo-300"
                                >
                                    View All
                                    <ArrowUpRight size={15} />
                                </button>
                            </div>

                            {loading ? (
                                <div className="flex justify-center py-12">
                                    <Loader2
                                        className="animate-spin text-indigo-400"
                                        size={27}
                                    />
                                </div>
                            ) : recentChats.length === 0 ? (
                                <div className="flex flex-col items-center px-5 py-12 text-center">
                                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400">
                                        <MessageSquare size={26} />
                                    </div>

                                    <h4 className="font-semibold text-white">
                                        {searchQuery
                                            ? "No matching conversations"
                                            : "No conversations yet"}
                                    </h4>

                                    <p className="mt-2 text-xs text-slate-500">
                                        Start a conversation with your AI assistant.
                                    </p>

                                    {!searchQuery && (
                                        <button
                                            onClick={() => handleNavigation("/chat")}
                                            className="mt-5 flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-400"
                                        >
                                            <Plus size={15} />
                                            Start Conversation
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <div className="divide-y divide-white/[0.05]">
                                    {recentChats.map((chat) => (
                                        <button
                                            key={chat._id}
                                            onClick={() => handleNavigation("/chat")}
                                            className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-white/[0.025] sm:px-6"
                                        >
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                                                    <MessageSquare size={20} />
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold text-slate-200">
                                                        {chat.title || "New Chat"}
                                                    </p>

                                                    <p className="mt-1 text-xs text-slate-500">
                                                        {chat.messages?.length || 0} messages
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex shrink-0 items-center gap-2 text-xs text-slate-500">
                                                <Clock size={13} />

                                                <span className="hidden sm:inline">
                                                    {formatDate(
                                                        chat.lastMessageAt ||
                                                        chat.updatedAt
                                                    )}
                                                </span>

                                                <ChevronRight size={16} />
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </section>

                        {/* Footer */}
                        <footer className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-white/[0.06] pt-5 text-[11px] text-slate-600 sm:flex-row">
                            <p className="text-slate-400 font-bold">
                                © {new Date().getFullYear()} DocuSathi, All rights reserved By Dev. Subhadeep Addy.
                            </p>

                            <p className="flex items-center gap-1.5 text-slate-500 font-bold">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                DocuSathi - A Document Knowledge Assistant
                            </p>
                        </footer>
                    </div>
                </main>
            </div>
        </div>
    );
}

export default Dashboard;