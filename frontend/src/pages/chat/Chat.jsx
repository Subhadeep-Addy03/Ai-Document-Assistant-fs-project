import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    MessageSquare,
    Plus,
    Send,
    Trash2,
    FileText,
    Bot,
    User,
    Loader2,
    Menu,
    X,
    Sparkles,
    PanelLeftClose,
    PanelLeftOpen,
    ChevronDown,
    FileSearch,
    ShieldCheck,
    Zap,
    ArrowUp,
    ArrowLeft,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/Api.jsx";

function Chat() {
    const navigate = useNavigate();

    const [chats, setChats] = useState([]);
    const [documents, setDocuments] = useState([]);
    const [activeChat, setActiveChat] = useState(null);
    const [messages, setMessages] = useState([]);

    const [selectedDocument, setSelectedDocument] = useState("");
    const [question, setQuestion] = useState("");

    const [loadingChats, setLoadingChats] = useState(true);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [sending, setSending] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(true);

    const messagesEndRef = useRef(null);

    // Fetch chats and documents
    const fetchInitialData = async () => {
        try {
            const [chatResponse, documentResponse] = await Promise.all([
                api.get("/chat/all"),
                api.get("/document/all"),
            ]);

            setChats(chatResponse.data.chats || []);
            setDocuments(documentResponse.data.documents || []);
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to load chat data"
            );
        } finally {
            setLoadingChats(false);
        }
    };

    useEffect(() => {
        fetchInitialData();
    }, []);

    // Auto-scroll to latest message
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "end",
        });
    }, [messages, sending]);

    // Create a new chat
    const handleNewChat = async () => {
        try {
            const response = await api.post("/chat/create", {
                documentId: selectedDocument || null,
            });

            const newChat = response.data.chat;

            setChats((prev) => [newChat, ...prev]);
            setActiveChat(newChat);
            setMessages([]);
            setQuestion("");

            setSidebarOpen(false);
            toast.success("New chat created");
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to create chat"
            );
        }
    };

    // Open an existing chat
    const handleOpenChat = async (chatId) => {
        try {
            setLoadingMessages(true);

            const response = await api.get(`/chat/${chatId}`);
            const chat = response.data.chat;

            setActiveChat(chat);
            setMessages(chat.messages || []);
            setSelectedDocument(
                chat.documentId?._id || chat.documentId || ""
            );

            setSidebarOpen(false);
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to open chat"
            );
        } finally {
            setLoadingMessages(false);
        }
    };

    // Delete chat
    const handleDeleteChat = async (chatId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this chat?"
        );

        if (!confirmed) return;

        try {
            await api.delete(`/chat/del/${chatId}`);

            setChats((prev) =>
                prev.filter((chat) => chat._id !== chatId)
            );

            if (activeChat?._id === chatId) {
                setActiveChat(null);
                setMessages([]);
            }

            toast.success("Chat deleted successfully");
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to delete chat"
            );
        }
    };

    // Send question to AI
    const handleSendMessage = async (e) => {
        e.preventDefault();

        const trimmedQuestion = question.trim();

        if (!trimmedQuestion || sending) return;

        let currentChat = activeChat;

        try {
            setSending(true);

            // Automatically create chat if one is not selected
            if (!currentChat) {
                const createResponse = await api.post("/chat/create", {
                    documentId: selectedDocument || null,
                });

                currentChat = createResponse.data.chat;

                setActiveChat(currentChat);
                setChats((prev) => [currentChat, ...prev]);
            }

            const userMessage = {
                role: "user",
                content: trimmedQuestion,
                sources: [],
            };

            setMessages((prev) => [...prev, userMessage]);
            setQuestion("");

            // Ask AI using existing backend endpoint
            const response = await api.post("/document/ask", {
                query: trimmedQuestion,
                chatId: currentChat._id,
            });

            const assistantMessage = {
                role: "assistant",
                content: response.data.answer,
                sources: response.data.sources || [],
            };

            setMessages((prev) => [
                ...prev,
                assistantMessage,
            ]);

            // Refresh chat history
            const chatResponse = await api.get("/chat/all");
            setChats(chatResponse.data.chats || []);
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to get AI response"
            );

            // Reload active chat if backend saved the message
            if (currentChat?._id) {
                try {
                    const response = await api.get(
                        `/chat/${currentChat._id}`
                    );

                    setMessages(response.data.chat.messages || []);
                } catch {
                    // Keep existing UI if reload fails
                }
            }
        } finally {
            setSending(false);
        }
    };

    // Suggested questions
    const suggestions = [
        {
            icon: FileSearch,
            title: "Summarize my document",
            description: "Get a quick overview",
        },
        {
            icon: Sparkles,
            title: "What are the main topics?",
            description: "Discover key concepts",
        },
        {
            icon: FileText,
            title: "Explain important points",
            description: "Understand the details",
        },
        {
            icon: Zap,
            title: "Find key information",
            description: "Search for useful facts",
        },
    ];

    return (
        <div className="flex h-screen overflow-hidden bg-[#080D1A] text-slate-200">

            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
                />
            )}

            {/* Sidebar */}
            <aside
                className={`
                    fixed lg:relative inset-y-0 left-0 z-40
                    flex flex-col w-[290px] shrink-0
                    bg-[#0C1324] border-r border-white/[0.07]
                    transition-transform duration-300
                    ${sidebarOpen
                        ? "translate-x-0"
                        : "-translate-x-full lg:translate-x-0 lg:hidden"
                    }
                `}
            >
                {/* Sidebar Header */}
                <div className="h-[76px] px-5 flex items-center justify-between border-b border-white/[0.07]">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-lg shadow-indigo-500/20">
                            <Sparkles size={21} className="text-black" />
                        </div>

                        <div>
                            <h2 className="text-lg font-bold tracking-tight text-green-300">
                                Docu <span className="font-bold text-yellow-300">Sathi</span>
                            </h2>
                            <p className="text-[10px] text-slate-400 font-bold tracking-[2px] uppercase">
                                Know In Details
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="p-2 rounded-lg text-slate-500 hover:text-white hover:bg-white/[0.06] transition"
                        title="Close sidebar"
                    >
                        <PanelLeftClose size={19} />
                    </button>
                </div>

                {/* New Chat */}
                <div className="p-4 space-y-5">
                    <button
                        onClick={handleNewChat}
                        className="w-full flex items-center justify-center gap-2.5 py-3 rounded-xl bg-green-300 font-bold text-black text-sm font-semibold shadow-lg shadow-indigo-600/20 hover:shadow-indigo-500/30 hover:brightness-110 active:scale-[0.98] transition"
                    >
                        <Plus size={18} />
                        New Conversation
                    </button>

                    {/* Document Selector */}
                    <div>
                        <label className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-2.5">
                            <FileText size={14} />
                            KNOWLEDGE SOURCE
                        </label>

                        <div className="relative">
                            <select
                                value={selectedDocument}
                                onChange={(e) =>
                                    setSelectedDocument(e.target.value)
                                }
                                className="w-full appearance-none bg-[#131E33] border border-white/[0.08] rounded-xl px-3.5 py-3 pr-9 text-sm text-slate-200 outline-none focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/10 transition cursor-pointer"
                            >
                                <option value="">All Documents</option>

                                {documents.map((doc) => (
                                    <option key={doc._id} value={doc._id}>
                                        {doc.title}
                                    </option>
                                ))}
                            </select>

                            <ChevronDown
                                size={16}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
                            />
                        </div>

                        <p className="text-[10px] text-slate-500 mt-2 leading-5">
                            Choose a document to focus your Assistant conversation.
                        </p>
                    </div>
                </div>

                {/* Conversation History Heading */}
                <div className="px-5 py-3 flex items-center justify-between border-t border-white/[0.05]">
                    <h3 className="text-[10px] font-bold uppercase tracking-[1.5px] text-slate-500">
                        Recent Conversations
                    </h3>

                    <span className="text-[10px] text-slate-600 bg-white/[0.05] px-2 py-1 rounded-md">
                        {chats.length}
                    </span>
                </div>

                {/* Conversation List */}
                <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-1 custom-scrollbar">

                    {loadingChats ? (
                        <div className="flex justify-center py-10">
                            <Loader2
                                size={22}
                                className="animate-spin text-indigo-400"
                            />
                        </div>
                    ) : chats.length === 0 ? (
                        <div className="text-center py-10 px-4">
                            <div className="w-11 h-11 rounded-xl bg-white/[0.04] flex items-center justify-center mx-auto mb-3">
                                <MessageSquare
                                    size={20}
                                    className="text-slate-600"
                                />
                            </div>

                            <p className="text-sm text-slate-400">
                                No conversations yet
                            </p>

                            <p className="text-xs text-slate-600 mt-1">
                                Start a new conversation
                            </p>
                        </div>
                    ) : (
                        chats.map((chat) => (
                            <div
                                key={chat._id}
                                className={`
                                    group flex items-center gap-2 p-3 rounded-xl border transition-all
                                    ${activeChat?._id === chat._id
                                        ? "bg-indigo-500/[0.12] border-indigo-500/20"
                                        : "border-transparent hover:bg-white/[0.04] hover:border-white/[0.05]"
                                    }
                                `}
                            >
                                <button
                                    onClick={() => handleOpenChat(chat._id)}
                                    className="flex-1 min-w-0 flex items-center gap-3 text-left"
                                >
                                    <div className={`w-8 h-8 shrink-0 rounded-lg flex items-center justify-center ${activeChat?._id === chat._id
                                            ? "bg-indigo-500/20 text-indigo-300"
                                            : "bg-white/[0.05] text-slate-500"
                                        }`}>
                                        <MessageSquare size={15} />
                                    </div>

                                    <span className={`text-[13px] truncate ${activeChat?._id === chat._id
                                            ? "text-indigo-200 font-medium"
                                            : "text-slate-400 group-hover:text-slate-200"
                                        }`}>
                                        {chat.title || "New Conversation"}
                                    </span>
                                </button>

                                <button
                                    onClick={() => handleDeleteChat(chat._id)}
                                    className="p-1.5 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-500/10 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition"
                                    title="Delete conversation"
                                >
                                    <Trash2 size={15} />
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </aside>

            {/* Main Workspace */}
            <main className="flex-1 min-w-0 flex flex-col relative">

                {/* Top Navbar */}
                <header className="h-[76px] shrink-0 px-4 md:px-7 flex items-center justify-between border-b border-white/[0.07] bg-[#0B1220]/90 backdrop-blur-xl">

                    <div className="flex items-center gap-3 min-w-0">

                        {/* Back to Dashboard */}
                        <button
                            onClick={() => navigate("/dashboard")}
                            className="shrink-0 flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-slate-300 transition hover:border-indigo-400/30 hover:bg-indigo-500/10 hover:text-white"
                            title="Back to Dashboard"
                            aria-label="Back to Dashboard"
                        >
                            <ArrowLeft size={18} />
                            <span className="hidden sm:inline text-xs font-medium">
                                Back
                            </span>
                        </button>

                        {!sidebarOpen && (
                            <button
                                onClick={() => setSidebarOpen(true)}
                                className="p-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-white hover:bg-white/[0.08] transition"
                                title="Open sidebar"
                            >
                                <PanelLeftOpen size={19} />
                            </button>
                        )}

                        <div className="min-w-0">
                            <div className="flex items-center gap-2">
                                <h1 className="text-sm md:text-base font-semibold text-white truncate">
                                    {activeChat?.title || "Document Assistant"}
                                </h1>

                                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/15 px-2 py-1 rounded-full">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                    Ready
                                </span>
                            </div>

                            <p className="text-[11px] text-slate-500 mt-1">
                                Ask questions and explore your knowledge base
                            </p>
                        </div>
                    </div>

                    <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 bg-white/[0.03] border border-white/[0.06] rounded-lg px-3 py-2">
                        <Sparkles size={14} className="text-indigo-400" />
                        <span className="font-bold text-green-300">
                            Docu<span className="font-bold text-yellow-300">Sathi</span>
                        </span>
                    </div>

                    {/* Mobile menu button */}
                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="lg:hidden p-2 rounded-lg text-slate-400 hover:bg-white/[0.06]"
                        title="Open conversations"
                    >
                        <Menu size={20} />
                    </button>
                </header>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6 md:py-8 custom-scrollbar">

                    {loadingMessages ? (
                        <div className="flex justify-center items-center h-full">
                            <div className="text-center">
                                <Loader2
                                    size={30}
                                    className="animate-spin text-indigo-400 mx-auto"
                                />
                                <p className="text-xs text-slate-500 mt-3">
                                    Loading conversation...
                                </p>
                            </div>
                        </div>
                    ) : messages.length === 0 ? (

                        /* Welcome Screen */
                        <div className="min-h-full flex flex-col justify-center items-center text-center max-w-2xl mx-auto py-8">

                            <div className="relative mb-7">
                                <div className="absolute inset-0 bg-indigo-600/30 blur-3xl rounded-full" />

                                <div className="relative w-15 h-15 rounded-[26px] bg-white flex items-center justify-center shadow-2xl shadow-indigo-600/20 border border-white/10">
                                    <Sparkles
                                        size={30}
                                        className="text-black"
                                    />
                                </div>
                            </div>

                            <span className="text-[10px] font-bold tracking-[3px] uppercase text--400 mb-3">
                                Your Document Knowledge Assistant
                            </span>

                            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
                                How can I help you <span className="mt-1 bg-purple-400 bg-clip-text text-transparent">
                                    today?
                                </span>
                            </h2>

                            <p className="text-sm text-slate-500 leading-7 mt-4 max-w-md">
                                Ask anything about your uploaded documents.
                                I'll find relevant information and generate
                                answers using your knowledge base.
                            </p>

                            {/* Selected Document Info */}
                            <div className="mt-6 flex items-center gap-2 px-3 py-2 rounded-full bg-white/[0.04] border border-white/[0.07] text-xs text-slate-400">
                                <FileText
                                    size={14}
                                    className="text-indigo-400"
                                />
                                {selectedDocument
                                    ? documents.find(
                                        (doc) => doc._id === selectedDocument
                                    )?.title || "Selected document"
                                    : "Searching across all documents"
                                }
                            </div>

                            {/* Suggested Questions */}
                            <div className="w-full mt-10">
                                <p className="text-[10px] font-bold text-slate-600 uppercase tracking-[2px] mb-4">
                                    Try asking something
                                </p>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {suggestions.map((item) => {
                                        const Icon = item.icon;

                                        return (
                                            <button
                                                key={item.title}
                                                onClick={() =>
                                                    setQuestion(item.title)
                                                }
                                                className="group text-left p-4 rounded-2xl bg-[#101A2D] border border-white/[0.06] hover:border-indigo-500/30 hover:bg-indigo-500/[0.06] transition-all"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-500/20 transition">
                                                        <Icon size={17} />
                                                    </div>

                                                    <div>
                                                        <p className="text-xs font-semibold text-slate-300 group-hover:text-white">
                                                            {item.title}
                                                        </p>
                                                        <p className="text-[10px] text-slate-600 mt-1">
                                                            {item.description}
                                                        </p>
                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                    ) : (

                        /* Conversation Messages */
                        <div className="max-w-4xl mx-auto space-y-8">

                            {messages.map((message, index) => (
                                <div
                                    key={message._id || index}
                                    className={`flex gap-3 md:gap-4 ${message.role === "user"
                                            ? "justify-end"
                                            : "justify-start"
                                        }`}
                                >
                                    {/* AI Avatar */}
                                    {message.role === "assistant" && (
                                        <div className="w-9 h-9 md:w-10 md:h-10 shrink-0 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/10">
                                            <Bot
                                                size={20}
                                                className="text-white"
                                            />
                                        </div>
                                    )}

                                    {/* Message Content */}
                                    <div className={`min-w-0 max-w-[88%] md:max-w-[82%] ${message.role === "user"
                                            ? "items-end"
                                            : "items-start"
                                        }`}>

                                        <div className={`flex items-center gap-2 mb-2 text-[11px] font-semibold ${message.role === "user"
                                                ? "justify-end text-indigo-300"
                                                : "text-slate-400"
                                            }`}>
                                            {message.role === "user" ? (
                                                <>
                                                    You
                                                    <User size={13} />
                                                </>
                                            ) : (
                                                <>
                                                    DocuSathi Assistant
                                                    <Sparkles
                                                        size={12}
                                                        className="text-indigo-400"
                                                    />
                                                </>
                                            )}
                                        </div>

                                        <div className={`rounded-2xl px-4 md:px-5 py-4 ${message.role === "user"
                                                ? "bg-gradient-to-br from-indigo-600 to-violet-700 text-white rounded-tr-sm shadow-lg shadow-indigo-900/20"
                                                : "bg-[#111C30] border border-white/[0.07] text-slate-300 rounded-tl-sm"
                                            }`}>
                                            <p className="text-[13px] md:text-sm leading-7 whitespace-pre-wrap break-words">
                                                {message.content}
                                            </p>

                                            {/* Source References */}
                                            {message.role === "assistant" &&
                                                message.sources?.length > 0 && (
                                                    <div className="mt-5 pt-4 border-t border-white/[0.08]">

                                                        <div className="flex items-center gap-2 mb-3">
                                                            <FileSearch
                                                                size={15}
                                                                className="text-indigo-400"
                                                            />
                                                            <h4 className="text-xs font-semibold text-slate-300">
                                                                Referenced Sources
                                                            </h4>

                                                            <span className="text-[10px] text-slate-500 bg-white/[0.05] px-2 py-0.5 rounded-full">
                                                                {message.sources.length}
                                                            </span>
                                                        </div>

                                                        <div className="space-y-2">
                                                            {message.sources.map(
                                                                (source, sourceIndex) => (
                                                                    <div
                                                                        key={
                                                                            source._id ||
                                                                            sourceIndex
                                                                        }
                                                                        className="p-3 rounded-xl bg-[#0A1323] border border-white/[0.06]"
                                                                    >
                                                                        <div className="flex items-center gap-2 mb-2">
                                                                            <div className="w-6 h-6 rounded-md bg-indigo-500/10 flex items-center justify-center">
                                                                                <FileText
                                                                                    size={13}
                                                                                    className="text-indigo-400"
                                                                                />
                                                                            </div>

                                                                            <span className="text-[11px] font-semibold text-indigo-300">
                                                                                Chunk {source.chunkIndex ?? sourceIndex + 1}
                                                                            </span>
                                                                        </div>

                                                                        <p className="text-xs text-slate-500 leading-6 whitespace-pre-wrap break-words">
                                                                            {source.content}
                                                                        </p>
                                                                    </div>
                                                                )
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                        </div>
                                    </div>

                                    {/* User Avatar */}
                                    {message.role === "user" && (
                                        <div className="w-9 h-9 md:w-10 md:h-10 shrink-0 rounded-xl bg-[#1B2940] border border-white/[0.08] flex items-center justify-center">
                                            <User
                                                size={19}
                                                className="text-indigo-300"
                                            />
                                        </div>
                                    )}
                                </div>
                            ))}

                            {/* AI Thinking Indicator */}
                            {sending && (
                                <div className="flex gap-3 md:gap-4 items-start">
                                    <div className="w-9 h-9 md:w-10 md:h-10 shrink-0 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
                                        <Bot
                                            size={20}
                                            className="text-white"
                                        />
                                    </div>

                                    <div>
                                        <p className="text-[11px] font-semibold text-slate-400 mb-2">
                                            DocuSathi Assistant
                                        </p>

                                        <div className="flex items-center gap-3 bg-[#111C30] border border-white/[0.07] rounded-2xl rounded-tl-sm px-4 py-3">
                                            <Loader2
                                                size={15}
                                                className="animate-spin text-indigo-400"
                                            />
                                            <span className="text-xs text-slate-400">
                                                Analyzing your documents...
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>
                    )}
                </div>

                {/* Bottom Message Composer */}
                <div className="shrink-0 px-4 md:px-8 pt-4 pb-5 bg-gradient-to-t from-[#080D1A] via-[#080D1A] to-transparent">
                    <div className="max-w-4xl mx-auto">

                        <form
                            onSubmit={handleSendMessage}
                            className="relative bg-[#111C30] border border-white/[0.09] rounded-2xl p-2 shadow-2xl shadow-black/20 focus-within:border-indigo-500/40 focus-within:ring-4 focus-within:ring-indigo-500/[0.06] transition-all"
                        >
                            <textarea
                                value={question}
                                onChange={(e) =>
                                    setQuestion(e.target.value)
                                }
                                onKeyDown={(e) => {
                                    if (
                                        e.key === "Enter" &&
                                        !e.shiftKey &&
                                        !e.nativeEvent.isComposing
                                    ) {
                                        e.preventDefault();
                                        e.currentTarget.form.requestSubmit();
                                    }
                                }}
                                placeholder="Message DocuSathi Assistant..."
                                rows={2}
                                disabled={sending}
                                className="w-full resize-none bg-transparent text-sm text-slate-200 placeholder:text-slate-500 outline-none px-3 pt-3 pb-2 min-h-[65px] max-h-40 disabled:opacity-60"
                            />

                            <div className="flex items-center justify-between px-2 pb-1">
                                <p className="text-[10px] text-slate-600">
                                    Press Enter to send · Shift + Enter for new line
                                </p>

                                <button
                                    type="submit"
                                    disabled={!question.trim() || sending}
                                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-600/20 hover:brightness-110 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed transition"
                                    title="Send message"
                                >
                                    {sending ? (
                                        <Loader2
                                            size={18}
                                            className="animate-spin"
                                        />
                                    ) : (
                                        <ArrowUp size={21} />
                                    )}
                                </button>
                            </div>
                        </form>

                        <p className="text-center text-[10px] text-slate-600 mt-3 flex items-center justify-center gap-1.5">
                            <ShieldCheck size={12} />
                            AI-generated responses may not always be accurate. Verify important information.
                        </p>
                    </div>
                </div>
            </main>

            {/* Scrollbar Styling */}
            <style>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 5px;
                }

                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }

                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #27344A;
                    border-radius: 10px;
                }

                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #465675;
                }
            `}</style>
        </div>
    );
}

export default Chat;