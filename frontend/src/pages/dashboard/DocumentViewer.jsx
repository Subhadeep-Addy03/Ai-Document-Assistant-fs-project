import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    Download,
    FileText,
    Loader2,
    AlertCircle
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/Api.jsx";

function DocumentViewer() {
    const { documentId } = useParams();
    const navigate = useNavigate();

    const [document, setDocument] = useState(null);
    const [pdfUrl, setPdfUrl] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let objectUrl;

        const fetchDocument = async () => {
            try {
                setLoading(true);
                setError("");

                const [documentResponse, pdfResponse] = await Promise.all([
                    api.get(`/document/getone/${documentId}`),
                    api.get(`/document/view/${documentId}`, {
                        responseType: "blob"
                    })
                ]);

                const fetchedDocument = documentResponse.data.document;

                setDocument(fetchedDocument);

                const pdfBlob = new Blob(
                    [pdfResponse.data],
                    { type: "application/pdf" }
                );

                objectUrl = URL.createObjectURL(pdfBlob);
                setPdfUrl(objectUrl);

            } catch (err) {
                console.log("Document Viewer Error:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load this document."
                );

                toast.error("Failed to load document");

            } finally {
                setLoading(false);
            }
        };

        fetchDocument();

        return () => {
            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [documentId]);

    const handleDownload = () => {
        if (!pdfUrl || !document) return;

        const link = window.document.createElement("a");

        link.href = pdfUrl;
        link.download = document.fileName || "document.pdf";

        window.document.body.appendChild(link);
        link.click();
        link.remove();
    };

    const formatFileSize = (bytes) => {
        if (!bytes) return "0 KB";

        return bytes >= 1024 * 1024
            ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
            : `${(bytes / 1024).toFixed(2)} KB`;
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="text-center">
                    <Loader2
                        size={35}
                        className="animate-spin text-indigo-600 mx-auto mb-3"
                    />
                    <p className="text-sm text-slate-500">
                        Loading document...
                    </p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 p-5">
                <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center max-w-md">
                    <AlertCircle
                        size={40}
                        className="text-red-500 mx-auto mb-4"
                    />

                    <h2 className="text-lg font-semibold text-slate-800">
                        Document Not Available
                    </h2>

                    <p className="text-sm text-slate-500 mt-2">
                        {error}
                    </p>

                    <button
                        onClick={() => navigate("/documents")}
                        className="mt-5 px-5 py-2.5 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700"
                    >
                        Back to Documents
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-100 flex flex-col">

            {/* Header */}
            <header className="bg-white border-b border-slate-200 px-4 md:px-8 py-4">
                <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">

                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            onClick={() => navigate("/documents")}
                            className="p-2 rounded-lg hover:bg-slate-100"
                            title="Back to Documents"
                        >
                            <ArrowLeft size={21} />
                        </button>

                        <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center shrink-0">
                            <FileText
                                size={21}
                                className="text-indigo-600"
                            />
                        </div>

                        <div className="min-w-0">
                            <h1 className="font-semibold text-slate-800 truncate">
                                {document?.title}
                            </h1>

                            <p className="text-xs text-slate-400">
                                PDF Document Viewer
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={handleDownload}
                        className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition"
                    >
                        <Download size={17} />
                        <span className="text-sm font-medium">
                            Download
                        </span>
                    </button>
                </div>
            </header>

            {/* Document Information */}
            <section className="bg-white border-b border-slate-200 px-4 md:px-8 py-4">
                <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">

                    <div>
                        <p className="text-xs text-slate-400">
                            File Name
                        </p>
                        <p className="text-sm font-medium text-slate-700 mt-1 truncate">
                            {document?.fileName}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-slate-400">
                            File Size
                        </p>
                        <p className="text-sm font-medium text-slate-700 mt-1">
                            {formatFileSize(document?.fileSize)}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-slate-400">
                            Status
                        </p>
                        <p className="text-sm font-medium text-green-600 mt-1 capitalize">
                            {document?.status}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-slate-400">
                            Uploaded On
                        </p>
                        <p className="text-sm font-medium text-slate-700 mt-1">
                            {document?.createdAt
                                ? new Date(document.createdAt).toLocaleDateString()
                                : "N/A"}
                        </p>
                    </div>

                </div>
            </section>

            {/* PDF Preview */}
            <main className="flex-1 p-3 md:p-6">
                <div className="max-w-7xl mx-auto h-[calc(100vh-210px)] min-h-[450px] bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">

                    {pdfUrl && (
                        <iframe
                            src={pdfUrl}
                            title={document?.title || "PDF Preview"}
                            className="w-full h-full"
                        />
                    )}

                </div>
            </main>
        </div>
    );
}

export default DocumentViewer;
