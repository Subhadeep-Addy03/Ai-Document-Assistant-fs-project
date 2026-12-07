import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FileText,
    Upload,
    Search,
    File,
    Trash2,
    Clock,
    CheckCircle,
    Loader2,
    X,
    Eye,
    FolderOpen,
    RefreshCw,
    Sparkles,
    HardDrive,
    ArrowLeft,
    Plus,
    AlertCircle,
} from "lucide-react";

import toast from "react-hot-toast";
import api from "../../services/Api.jsx";

function Documents() {
    const navigate = useNavigate();

    const [search, setSearch] = useState("");
    const [showUpload, setShowUpload] = useState(false);

    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);

    const [selectedFile, setSelectedFile] = useState(null);
    const [documentTitle, setDocumentTitle] = useState("");
    const [uploading, setUploading] = useState(false);

    const [processingDocumentId, setProcessingDocumentId] = useState(null);
    const [deletingDocumentId, setDeletingDocumentId] = useState(null);

    // Fetch documents
    const fetchDocuments = async () => {
        try {
            setLoading(true);

            const response = await api.get("/document/all");

            if (response.data.success) {
                setDocuments(response.data.documents || []);
            }
        } catch (error) {
            console.error("Fetch Documents Error:", error);

            toast.error(
                error.response?.data?.message ||
                "Failed to fetch documents"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDocuments();
    }, []);

    // View PDF
    const handleViewDocument = (documentId) => {
        navigate(`/documents/view/${documentId}`);
    };

    // Delete document
    const handleDeleteDocument = async (documentId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this document? Its associated AI conversations will also be deleted. This action cannot be undone."
        );

        if (!confirmDelete) return;

        try {
            setDeletingDocumentId(documentId);

            const response = await api.delete(
                `/document/delete/${documentId}`
            );

            if (response.data.success) {
                setDocuments((prevDocuments) =>
                    prevDocuments.filter(
                        (doc) => doc._id !== documentId
                    )
                );

                toast.success(
                    response.data.message ||
                    "Document deleted successfully"
                );
            }
        } catch (error) {
            console.error("Delete Document Error:", error);

            toast.error(
                error.response?.data?.message ||
                "Failed to delete document"
            );
        } finally {
            setDeletingDocumentId(null);
        }
    };

    // Select PDF
    const handleFileChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const isPdf =
            file.type === "application/pdf" ||
            file.name.toLowerCase().endsWith(".pdf");

        if (!isPdf) {
            toast.error("Please select a PDF file only.");
            e.target.value = "";
            setSelectedFile(null);
            return;
        }

        setSelectedFile(file);

        if (!documentTitle.trim()) {
            setDocumentTitle(
                file.name.replace(/\.pdf$/i, "")
            );
        }
    };

    // Reset upload form
    const resetUploadForm = () => {
        if (uploading) return;

        setShowUpload(false);
        setSelectedFile(null);
        setDocumentTitle("");
    };

    // Upload PDF
    const handleUpload = async () => {
        if (!selectedFile) {
            toast.error("Please select a PDF file first.");
            return;
        }

        try {
            setUploading(true);

            const formData = new FormData();

            formData.append("document", selectedFile);

            if (documentTitle.trim()) {
                formData.append("title", documentTitle.trim());
            }

            const response = await api.post(
                "/document/upload",
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            if (response.data.success) {
                toast.success(
                    response.data.message ||
                    "Document uploaded successfully!"
                );

                setShowUpload(false);
                setSelectedFile(null);
                setDocumentTitle("");

                await fetchDocuments();
            }
        } catch (error) {
            console.error("Upload Document Error:", error);

            toast.error(
                error.response?.data?.message ||
                "Failed to upload document"
            );
        } finally {
            setUploading(false);
        }
    };

    // Process document
    const handleProcessDocument = async (documentId) => {
        try {
            setProcessingDocumentId(documentId);

            toast.loading("Extracting PDF text...", {
                id: "document-processing",
            });

            await api.post(
                `/document/${documentId}/extract`
            );

            toast.loading("Creating document chunks...", {
                id: "document-processing",
            });

            await api.post(
                `/document/chunk/${documentId}`
            );

            toast.loading("Generating AI embeddings...", {
                id: "document-processing",
            });

            const response = await api.post(
                `/document/embed/${documentId}`
            );

            toast.success(
                response.data.message ||
                "Document processed successfully!",
                {
                    id: "document-processing",
                }
            );

            await fetchDocuments();
        } catch (error) {
            console.error("Document Processing Error:", error);

            toast.error(
                error.response?.data?.message ||
                "Document processing failed",
                {
                    id: "document-processing",
                }
            );

            await fetchDocuments();
        } finally {
            setProcessingDocumentId(null);
        }
    };

    // Search
    const filteredDocuments = documents.filter((doc) =>
        doc.title?.toLowerCase().includes(search.toLowerCase()) ||
        doc.fileName?.toLowerCase().includes(search.toLowerCase())
    );

    // Statistics
    const totalDocuments = documents.length;

    const processedDocuments = documents.filter(
        (doc) => doc.status === "processed"
    ).length;

    const processingDocuments = documents.filter(
        (doc) => doc.status === "processing"
    ).length;

    // File size
    const formatFileSize = (bytes) => {
        if (!bytes) return "0 KB";

        return bytes < 1024 * 1024
            ? `${(bytes / 1024).toFixed(2)} KB`
            : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    };

    // Date
    const formatDate = (date) => {
        if (!date) return "";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    // Status badge
    const getStatusBadge = (status) => {
        switch (status) {
            case "processed":
                return (
                    <span className="flex w-fit items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-400">
                        <CheckCircle size={13} />
                        Processed
                    </span>
                );

            case "processing":
                return (
                    <span className="flex w-fit items-center gap-1.5 rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-amber-400">
                        <Loader2 size={13} className="animate-spin" />
                        Processing
                    </span>
                );

            case "failed":
                return (
                    <span className="flex w-fit items-center gap-1.5 rounded-full border border-red-400/20 bg-red-400/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-red-400">
                        <AlertCircle size={13} />
                        Failed
                    </span>
                );

            default:
                return (
                    <span className="flex w-fit items-center gap-1.5 rounded-full border border-slate-400/20 bg-slate-400/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        <Clock size={13} />
                        Uploaded
                    </span>
                );
        }
    };

    const stats = [
        {
            title: "Total Documents",
            value: totalDocuments,
            description: "All uploaded files",
            icon: FileText,
            color: "text-indigo-400",
            bg: "bg-indigo-500/10",
            border: "border-indigo-500/20",
        },
        {
            title: "Processed",
            value: processedDocuments,
            description: "Ready for AI conversations",
            icon: CheckCircle,
            color: "text-emerald-400",
            bg: "bg-emerald-500/10",
            border: "border-emerald-500/20",
        },
        {
            title: "Processing",
            value: processingDocuments,
            description: "Currently being processed",
            icon: Clock,
            color: "text-amber-400",
            bg: "bg-amber-500/10",
            border: "border-amber-500/20",
        },
    ];

    return (
        <div className="min-h-screen bg-[#080D1A] text-slate-200">

            {/* Top Navbar */}
            <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#0B1120]/90 backdrop-blur-xl">
                <div className="mx-auto flex h-[76px] max-w-[1500px] items-center justify-between px-4 sm:px-7 lg:px-9">

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => navigate("/dashboard")}
                            className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-slate-400 transition hover:border-indigo-400/30 hover:bg-indigo-500/10 hover:text-white"
                            title="Back to Dashboard"
                        >
                            <ArrowLeft size={19} />
                        </button>

                        <div>
                            <h1 className="text-lg font-bold text-white sm:text-xl">
                                My Documents
                            </h1>
                            <p className="hidden text-xs text-slate-500 sm:block">
                                Manage your knowledge library
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-500/10 px-3 py-2">
                        <Sparkles size={14} className="text-indigo-400" />
                        <span className="text-xs font-bold text-green-300">
                            Docu<span className="text-xs font-bold text-yellow-300">Sathi</span>
                        </span>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-[1500px] px-4 py-7 sm:px-7 sm:py-9 lg:px-9">

                {/* Page Intro */}
                <section className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                    <div>
                        <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[2px] text-indigo-400">
                            <FolderOpen size={14} />
                            Your Library
                        </p>

                        <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                            Manage Your Documents
                            <span className="text-indigo-400">.</span>
                        </h2>

                        <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
                            Upload, organize, and process your PDF documents to build your personal AI knowledge base.
                        </p>
                    </div>

                    <button
                        onClick={() => setShowUpload(true)}
                        className="flex items-center justify-center gap-2 rounded-xl bg-green-300 px-5 py-3 text-sm font-semibold text-black shadow-lg shadow-indigo-950/40 transition hover:-translate-y-0.5 hover:from-indigo-400 hover:to-violet-400"
                    >
                        <Upload size={18} />
                        Upload Document
                    </button>
                </section>

                {/* Statistics */}
                <section className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {stats.map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <div
                                key={stat.title}
                                className={`group rounded-2xl border ${stat.border} bg-[#10192B] p-5 transition duration-300 hover:-translate-y-1 hover:border-indigo-400/30 hover:shadow-xl hover:shadow-black/20 sm:p-6`}
                            >
                                <div className="mb-5 flex items-center justify-between">
                                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}>
                                        <Icon size={22} />
                                    </div>

                                    <span className="text-xs text-slate-600">
                                        DocuSathi
                                    </span>
                                </div>

                                <p className="text-sm font-medium text-slate-400">
                                    {stat.title}
                                </p>

                                <h3 className="mt-2 text-3xl font-bold text-white">
                                    {stat.value}
                                </h3>

                                <p className="mt-2 text-xs text-slate-500">
                                    {stat.description}
                                </p>
                            </div>
                        );
                    })}
                </section>

                {/* AI Info Banner */}
                <section className="relative mb-7 overflow-hidden rounded-2xl border border-indigo-400/15 bg-gradient-to-r from-[#19234A] to-[#11192D] p-5 sm:p-7">
                    <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-indigo-500/10 blur-3xl" />

                    <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
                                <Sparkles size={22} />
                            </div>

                            <div>
                                <h3 className="font-bold text-white">
                                    Build Your AI Knowledge Base
                                </h3>

                                <p className="mt-1 max-w-2xl text-xs leading-6 text-slate-400">
                                    Upload a PDF and process it to extract text, create chunks, and generate embeddings for AI-powered question answering.
                                </p>
                            </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2 text-xs font-semibold text-indigo-300">
                            <HardDrive size={16} />
                            {totalDocuments} files stored
                        </div>
                    </div>
                </section>

                {/* Search */}
                <section className="mb-5 rounded-2xl border border-white/[0.07] bg-[#10192B] p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                        <div className="relative flex-1">
                            <Search
                                size={18}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by document title or filename..."
                                className="w-full rounded-xl border border-white/10 bg-[#0B1323] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-500/10"
                            />
                        </div>

                        <button
                            onClick={fetchDocuments}
                            disabled={loading}
                            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs font-semibold text-slate-300 transition hover:border-indigo-400/30 hover:bg-indigo-500/10 hover:text-white disabled:opacity-50"
                        >
                            <RefreshCw
                                size={15}
                                className={loading ? "animate-spin" : ""}
                            />
                            Refresh
                        </button>
                    </div>
                </section>

                {/* Documents List */}
                <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#10192B]">

                    <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-5 sm:px-6">
                        <div>
                            <h3 className="font-bold text-white">
                                All Documents
                            </h3>

                            <p className="mt-1 text-xs text-slate-500">
                                {filteredDocuments.length} document(s) found
                            </p>
                        </div>

                        <div className="rounded-lg border border-indigo-400/15 bg-indigo-500/10 px-3 py-1.5 text-[10px] font-semibold text-indigo-300">
                            PDF LIBRARY
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-16">
                            <Loader2
                                size={34}
                                className="animate-spin text-indigo-400"
                            />

                            <p className="mt-4 text-sm text-slate-500">
                                Loading your documents...
                            </p>
                        </div>
                    ) : filteredDocuments.length === 0 ? (
                        <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-indigo-400/15 bg-indigo-500/10 text-indigo-400">
                                <FolderOpen size={32} />
                            </div>

                            <h3 className="text-lg font-bold text-white">
                                {search
                                    ? "No documents found"
                                    : "Your library is empty"}
                            </h3>

                            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                                {search
                                    ? "Try searching with another document name."
                                    : "Upload your first PDF document to start asking questions and getting AI-powered insights."}
                            </p>

                            {!search && (
                                <button
                                    onClick={() => setShowUpload(true)}
                                    className="mt-6 flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
                                >
                                    <Plus size={17} />
                                    Upload Your First Document
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="divide-y divide-white/[0.05]">
                            {filteredDocuments.map((doc) => (
                                <div
                                    key={doc._id}
                                    className="flex flex-col gap-4 px-5 py-5 transition hover:bg-white/[0.025] sm:px-6 lg:flex-row lg:items-center lg:justify-between"
                                >
                                    {/* Document details */}
                                    <div className="flex min-w-0 items-center gap-3">
                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-indigo-400/15 bg-indigo-500/10 text-indigo-400">
                                            <File size={23} />
                                        </div>

                                        <div className="min-w-0">
                                            <h3 className="truncate text-sm font-semibold text-white sm:text-base">
                                                {doc.title || doc.fileName}
                                            </h3>

                                            <p className="mt-1 truncate text-xs text-slate-500">
                                                {doc.fileName}
                                            </p>

                                            <p className="mt-1.5 text-[11px] text-slate-600">
                                                {formatFileSize(doc.fileSize)}
                                                {"  •  "}
                                                {formatDate(doc.createdAt)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-start lg:justify-end">
                                        {getStatusBadge(doc.status)}

                                        <button
                                            onClick={() => handleViewDocument(doc._id)}
                                            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-cyan-300"
                                            title="View PDF"
                                        >
                                            <Eye size={15} />
                                            View
                                        </button>

                                        {doc.status !== "processed" && (
                                            <button
                                                onClick={() => handleProcessDocument(doc._id)}
                                                disabled={processingDocumentId !== null}
                                                className="flex items-center gap-1.5 rounded-lg border border-indigo-400/20 bg-indigo-500/10 px-3 py-2 text-xs font-semibold text-indigo-300 transition hover:bg-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {processingDocumentId === doc._id ? (
                                                    <>
                                                        <Loader2 size={14} className="animate-spin" />
                                                        Processing
                                                    </>
                                                ) : (
                                                    <>
                                                        <Sparkles size={14} />
                                                        Process
                                                    </>
                                                )}
                                            </button>
                                        )}

                                        <button
                                            onClick={() => handleDeleteDocument(doc._id)}
                                            disabled={
                                                deletingDocumentId === doc._id ||
                                                processingDocumentId === doc._id
                                            }
                                            title="Delete document"
                                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-400/10 bg-red-500/[0.04] text-red-400/70 transition hover:border-red-400/30 hover:bg-red-500/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            {deletingDocumentId === doc._id ? (
                                                <Loader2
                                                    size={17}
                                                    className="animate-spin"
                                                />
                                            ) : (
                                                <Trash2 size={17} />
                                            )}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* Footer */}
                <footer className="mt-8 flex flex-col items-center font-bold justify-between gap-2 border-t border-white/[0.06] pt-5 text-[11px] text-slate-600 sm:flex-row">
                    <p className="">
                        © {new Date().getFullYear()} DocuSathi By Dev. Subhadeep Addy. All rights reserved.
                    </p>

                    <p className="flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        Your personal document workspace
                    </p>
                </footer>
            </main>

            {/* UPLOAD MODAL */}
            {showUpload && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">

                    <div className="my-auto w-full max-w-lg overflow-hidden rounded-3xl border border-white/10 bg-[#111B2D] shadow-2xl shadow-black/50">

                        {/* Modal Header */}
                        <div className="flex items-center justify-between border-b border-white/[0.07] px-6 py-5">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
                                    <Upload size={20} />
                                </div>

                                <div>
                                    <h2 className="font-bold text-white">
                                        Upload Document
                                    </h2>
                                    <p className="mt-1 text-[11px] text-slate-500">
                                        Add a PDF to your knowledge base
                                    </p>
                                </div>
                            </div>

                            <button
                                onClick={resetUploadForm}
                                disabled={uploading}
                                className="rounded-xl border border-white/10 p-2 text-slate-400 transition hover:bg-white/5 hover:text-white disabled:opacity-40"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <div className="p-6">

                            {/* Title */}
                            <div className="mb-5">
                                <label className="mb-2 block text-xs font-semibold text-slate-300">
                                    Document Title
                                    <span className="ml-1 font-normal text-slate-500">
                                        (Optional)
                                    </span>
                                </label>

                                <input
                                    type="text"
                                    value={documentTitle}
                                    onChange={(e) => setDocumentTitle(e.target.value)}
                                    placeholder="Enter document title"
                                    disabled={uploading}
                                    className="w-full rounded-xl border border-white/10 bg-[#0B1323] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-500/10 disabled:opacity-50"
                                />
                            </div>

                            {/* File Selection */}
                            <label className="block cursor-pointer">
                                <div className="rounded-2xl border-2 border-dashed border-indigo-400/25 bg-indigo-500/[0.04] px-5 py-9 text-center transition hover:border-indigo-400/50 hover:bg-indigo-500/[0.08]">

                                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400">
                                        <Upload size={27} />
                                    </div>

                                    <h3 className="text-sm font-semibold text-white">
                                        {selectedFile
                                            ? "PDF selected successfully"
                                            : "Choose your PDF document"}
                                    </h3>

                                    <p className="mt-2 break-all text-xs leading-5 text-slate-400">
                                        {selectedFile
                                            ? selectedFile.name
                                            : "Click to browse files from your device"}
                                    </p>

                                    <span className="mt-4 inline-flex rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                        PDF files only
                                    </span>

                                    <input
                                        type="file"
                                        accept=".pdf,application/pdf"
                                        onChange={handleFileChange}
                                        disabled={uploading}
                                        className="hidden"
                                    />
                                </div>
                            </label>

                            {selectedFile && (
                                <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-400/15 bg-emerald-400/[0.05] px-4 py-3">
                                    <div className="flex min-w-0 items-center gap-2">
                                        <CheckCircle
                                            size={17}
                                            className="shrink-0 text-emerald-400"
                                        />
                                        <span className="truncate text-xs text-slate-300">
                                            {selectedFile.name}
                                        </span>
                                    </div>

                                    <span className="ml-3 shrink-0 text-[10px] text-slate-500">
                                        {formatFileSize(selectedFile.size)}
                                    </span>
                                </div>
                            )}

                            {/* Upload Button */}
                            <button
                                onClick={handleUpload}
                                disabled={!selectedFile || uploading}
                                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-950/30 transition hover:from-indigo-400 hover:to-violet-400 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                {uploading ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Uploading...
                                    </>
                                ) : (
                                    <>
                                        <Upload size={17} />
                                        Upload Document
                                    </>
                                )}
                            </button>

                            <button
                                onClick={resetUploadForm}
                                disabled={uploading}
                                className="mt-3 w-full rounded-xl border border-white/10 bg-white/[0.03] py-3 text-sm font-semibold text-slate-400 transition hover:bg-white/[0.07] hover:text-white disabled:opacity-40"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Documents;
