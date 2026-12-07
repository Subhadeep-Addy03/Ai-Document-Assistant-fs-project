
import Document from "../models/documentSchema.js";
import fs from "fs/promises";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import { textChunker } from "../utils/textChunker.js";
import Chunk from "../models/documentChunkSchema.js";
import { generateEmbedding } from "../utils/embeddingGenerator.js";
import { findSimilarChunks } from "../utils/similaritySearch.js";
import { generateAnswer } from "../utils/answerGenerator.js";
import Chat from "../models/chatSchema.js";
import ai from "../config/geminiConfig.js";
import { createCanvas } from "@napi-rs/canvas";
import { createWorker } from "tesseract.js";
import { createReadStream } from "fs";

// Upload Document
export const uploadDocument = async (req, res) => {
    try {

        // Check uploaded file
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a PDF file"
            });
        }

        // Get logged-in user ID
        const userId = req.userId;

        // Save document details in MongoDB
        const newDocument = await Document.create({
            title: req.body.title?.trim() ||
                req.file.originalname.replace(/\.pdf$/i, ""),

            fileName: req.file.originalname,
            filePath: req.file.path,
            fileSize: req.file.size,
            mimeType: req.file.mimetype,
            uploadedBy: userId
        });

        return res.status(201).json({
            success: true,
            message: "Document Uploaded Successfully",
            document: newDocument
        });

    } catch (error) {

        // Delete uploaded file if database saving fails
        if (req.file?.path) {
            await fs.unlink(req.file.path).catch(() => { });
        }

        console.log("Document Upload Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Document Upload Failed"
        });
    }
};



// Get All Documents of Logged-in User
export const getAllDocuments = async (req, res) => {
    try {

        // Get logged-in user ID
        const userId = req.userId;

        // Find all documents uploaded by this user
        const documents = await Document.find({
            uploadedBy: userId
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalDocuments: documents.length,
            message: "Documents Fetched Successfully",
            documents
        });

    } catch (error) {

        console.log("Get Documents Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed To Fetch Documents"
        });
    }
};


// Get Single Document By ID
export const getSingleDocument = async (req, res) => {
    try {
        const { documentId } = req.params;
        const userId = req.userId;

        const document = await Document.findOne({
            _id: documentId,
            uploadedBy: userId
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                message: "Document Not Found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Document Fetched Successfully",
            document
        });

    } catch (error) {
        console.log("Get Single Document Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed To Fetch Document"
        });
    }
};


// Delete Document

export const deleteDocument = async (req, res) => {
    try {
        const { documentId } = req.params;
        const userId = req.userId;

        // Find document belonging to logged-in user
        const document = await Document.findOne({
            _id: documentId,
            uploadedBy: userId
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                message: "Document Not Found"
            });
        }

        // Delete associated chunks and embeddings
        await Chunk.deleteMany({
            documentId: documentId,
            uploadedBy: userId
        });

        // Delete conversations directly linked to this document
        await Chat.deleteMany({
            documentId: documentId,
            userId: userId
        });

        // Delete actual PDF file
        await fs.unlink(document.filePath).catch((error) => {
            if (error.code !== "ENOENT") {
                throw error;
            }
        });

        // Delete document metadata
        await Document.findByIdAndDelete(documentId);

        return res.status(200).json({
            success: true,
            message: "Document and associated data deleted successfully"
        });

    } catch (error) {
        console.log("Delete Document Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed To Delete Document"
        });
    }
};



// Extract Text From PDF

export const extractPdfText = async (req, res) => {
    let ocrWorker;
    let pdfData;

    try {
        const { documentId } = req.params;
        const userId = req.userId;

        // 1. Find document belonging to logged-in user
        const document = await Document.findOne({
            _id: documentId,
            uploadedBy: userId
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                message: "Document Not Found"
            });
        }

        // 2. Read PDF file
        let pdfBuffer;

        try {
            pdfBuffer = await fs.readFile(document.filePath);
        } catch (error) {
            if (error.code === "ENOENT") {
                return res.status(404).json({
                    success: false,
                    message: "PDF File Not Found"
                });
            }
            throw error;
        }

        document.status = "processing";
        await document.save();

        // 3. Load PDF using PDF.js
        pdfData = await pdfjsLib.getDocument({
            data: new Uint8Array(pdfBuffer)
        }).promise;

        let extractedPages = [];

        // 4. Process each page
        for (
            let pageNumber = 1;
            pageNumber <= pdfData.numPages;
            pageNumber++
        ) {
            const page = await pdfData.getPage(pageNumber);

            // First try normal text extraction
            const textContent = await page.getTextContent();

            let pageText = textContent.items
                .map((item) => item.str || "")
                .join(" ")
                .trim();

            // 5. If page has no selectable text, use OCR
            if (pageText.length < 10) {
                console.log(`OCR required for page ${pageNumber}`);

                // Create English OCR worker only once
                if (!ocrWorker) {
                    ocrWorker = await createWorker("eng");
                }

                // Render PDF page into an image
                const viewport = page.getViewport({
                    scale: 2
                });

                const canvas = createCanvas(
                    Math.ceil(viewport.width),
                    Math.ceil(viewport.height)
                );

                const canvasContext = canvas.getContext("2d");

                await page.render({
                    canvasContext,
                    viewport
                }).promise;

                // Convert canvas into PNG buffer
                const imageBuffer = canvas.toBuffer("image/png");

                // Extract text using Tesseract OCR
                const ocrResult = await ocrWorker.recognize(
                    imageBuffer
                );

                pageText = ocrResult.data.text.trim();

                console.log(`OCR completed for page ${pageNumber}`);
            }

            extractedPages.push(pageText);
        }

        // 6. Combine and clean extracted text
        const extractedText = extractedPages
            .filter((text) => text.length > 0)
            .join("\n\n")
            .replace(/[ \t]+/g, " ")
            .trim();

        // 7. Check whether any text was extracted
        if (!extractedText) {
            document.status = "failed";
            await document.save();

            return res.status(400).json({
                success: false,
                message: "No Text Found In PDF, Even After OCR."
            });
        }

        // 8. Save extracted text in MongoDB
        document.extractedText = extractedText;
        document.status = "processed";

        await document.save();

        // 9. Send response
        return res.status(200).json({
            success: true,
            message: "PDF Text Extracted Successfully",
            totalPages: pdfData.numPages,
            totalCharacters: extractedText.length,
            extractedText
        });

    } catch (error) {
        console.log("PDF Extraction Error:", error);

        // Mark document as failed
        if (req.params.documentId) {
            await Document.findOneAndUpdate(
                {
                    _id: req.params.documentId,
                    uploadedBy: req.userId
                },
                {
                    status: "failed"
                }
            ).catch(() => { });
        }

        return res.status(500).json({
            success: false,
            message: "PDF Text Extraction Failed",
            error: error.message
        });

    } finally {
        // Always terminate OCR worker
        if (ocrWorker) {
            await ocrWorker.terminate().catch((error) => {
                console.log("OCR Worker Termination Error:", error.message);
            });
        }
    }
};



// Create and Save Document Chunks

export const createDocumentChunks = async (req, res) => {
    try {
        const { documentId } = req.params;
        const userId = req.userId;

        // 1. Find document belonging to logged-in user
        const document = await Document.findOne({
            _id: documentId,
            uploadedBy: userId
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                message: "Document Not Found"
            });
        }

        // 2. Check extracted text
        if (
            document.status !== "processed" ||
            !document.extractedText
        ) {
            return res.status(400).json({
                success: false,
                message: "Please Extract PDF Text First"
            });
        }

        // 3. Generate chunks
        const chunks = textChunker(
            document.extractedText,
            1000,
            200
        );

        if (!chunks || chunks.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No Chunks Generated"
            });
        }

        // 4. Prepare chunk documents
        const chunkDocuments = chunks.map((content, index) => ({
            documentId: document._id,
            uploadedBy: userId,
            chunkIndex: index,
            content: content
        }));

        // 5. Delete previous chunks of this document
        await Chunk.deleteMany({
            documentId: document._id,
            uploadedBy: userId
        });

        // 6. Save new chunks in MongoDB
        const savedChunks = await Chunk.insertMany(
            chunkDocuments
        );

        // 7. Send success response
        return res.status(201).json({
            success: true,
            message: "Document Chunks Created Successfully",
            totalChunks: savedChunks.length
        });

    } catch (error) {
        console.log("Create Document Chunks Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed To Create Document Chunks",
            error: error.message
        });
    }
};



// Generate Embeddings For Document Chunks
export const generateDocumentEmbeddings = async (req, res) => {
    try {
        const { documentId } = req.params;
        const userId = req.userId;

        // 1. Find user's document
        const document = await Document.findOne({
            _id: documentId,
            uploadedBy: userId
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                message: "Document Not Found"
            });
        }

        // 2. Find all chunks of this document
        const chunks = await Chunk.find({
            documentId: document._id,
            uploadedBy: userId
        }).sort({ chunkIndex: 1 });

        if (chunks.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No Chunks Found. Please Create Chunks First."
            });
        }

        let processedChunks = 0;

        // 3. Generate embedding for each chunk
        for (const chunk of chunks) {

            const embedding = await generateEmbedding(
                chunk.content
            );

            // 4. Save embedding in MongoDB
            chunk.embedding = embedding;
            chunk.embeddingModel = "gemini-embedding-001";
            chunk.embeddingStatus = "completed";

            await chunk.save();

            processedChunks++;
        }

        // 5. Send response
        return res.status(200).json({
            success: true,
            message: "Document Embeddings Generated Successfully",
            totalChunks: chunks.length,
            processedChunks,
            embeddingDimensions: 768
        });

    } catch (error) {
        console.log("Generate Embeddings Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed To Generate Document Embeddings",
            error: error.message
        });
    }
};

export const searchSimilarChunks = async (req, res) => {
    try {
        const { query, documentId } = req.body;
        const userId = req.userId;

        if (!query || typeof query !== "string" || !query.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please Enter A Valid Question"
            });
        }

        // Generate embedding for user's question
        const queryEmbedding = await generateEmbedding(
            query.trim(),
            "RETRIEVAL_QUERY"
        );

        // Find the most relevant chunks
        const results = await findSimilarChunks(
            queryEmbedding,
            userId,
            documentId || null,
            5
        );

        return res.status(200).json({
            success: true,
            message: "Similar Chunks Retrieved Successfully",
            totalResults: results.length,
            results
        });

    } catch (error) {
        console.log("Similarity Search Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed To Search Similar Chunks"
        });
    }
};

// export const askDocumentQuestion = async (req, res) => {
//     try {
//         const { query, documentId } = req.body;
//         const userId = req.userId;

//         if (!query || typeof query !== "string" || !query.trim()) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Please Enter A Valid Question"
//             });
//         }

//         // Step 1: Generate query embedding
//         const queryEmbedding = await generateEmbedding(
//             query.trim(),
//             "RETRIEVAL_QUERY"
//         );

//         // Step 2: Find relevant chunks
//         const relevantChunks = await findSimilarChunks(
//             queryEmbedding,
//             userId,
//             documentId || null,
//             5
//         );

//         if (relevantChunks.length === 0) {
//             return res.status(404).json({
//                 success: false,
//                 message: "No Relevant Document Content Found"
//             });
//         }

//         // Step 3: Generate AI answer
//         const answer = await generateAnswer(
//             query.trim(),
//             relevantChunks
//         );

//         // Step 4: Return answer with sources
//         return res.status(200).json({
//             success: true,
//             message: "Answer Generated Successfully",
//             answer,
//             sources: relevantChunks.map((chunk) => ({
//                 documentId: chunk.documentId,
//                 chunkIndex: chunk.chunkIndex,
//                 score: chunk.score,
//                 content: chunk.content
//             }))
//         });

//     } catch (error) {
//         console.log("Ask Document Question Error:", error.message);

//         return res.status(500).json({
//             success: false,
//             message: "Failed To Generate Answer"
//         });
//     }
// };


export const askDocumentQuestion = async (req, res) => {
    try {
        const { query, chatId } = req.body;
        const userId = req.userId;

        // Validate question
        if (!query || typeof query !== "string" || !query.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please Enter A Valid Question"
            });
        }

        // Validate chat ID
        if (!chatId) {
            return res.status(400).json({
                success: false,
                message: "Chat ID Is Required"
            });
        }

        // Find chat belonging to logged-in user
        const chat = await Chat.findOne({
            _id: chatId,
            userId
        });

        if (!chat) {
            return res.status(404).json({
                success: false,
                message: "Chat Not Found"
            });
        }

        // Save user message
        chat.messages.push({
            role: "user",
            content: query.trim()
        });

        // Set chat title from first message
        if (chat.title === "New Chat") {
            chat.title = query.trim().slice(0, 50);
        }

        chat.lastMessageAt = new Date();

        await chat.save();

        // Generate query embedding
        const queryEmbedding = await generateEmbedding(
            query.trim(),
            "RETRIEVAL_QUERY"
        );

        // Find relevant chunks
        const relevantChunks = await findSimilarChunks(
            queryEmbedding,
            userId,
            chat.documentId || null,
            5
        );

        if (relevantChunks.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No Relevant Document Content Found"
            });
        }

        // Generate AI answer
        const answer = await generateAnswer(
            query.trim(),
            relevantChunks
        );

        // Save AI response
        chat.messages.push({
            role: "assistant",
            content: answer,
            sources: relevantChunks.map((chunk) => ({
                documentId: chunk.documentId,
                chunkIndex: chunk.chunkIndex,
                score: chunk.score,
                content: chunk.content
            }))
        });

        chat.lastMessageAt = new Date();

        await chat.save();

        return res.status(200).json({
            success: true,
            message: "Answer Generated Successfully",
            chatId: chat._id,
            answer,
            sources: relevantChunks
        });

    } catch (error) {
        console.log("Ask Document Question Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed To Generate Answer"
        });
    }
};



export const viewDocumentFile = async (req, res) => {
    try {
        const { documentId } = req.params;
        const userId = req.userId;

        // Verify document ownership
        const document = await Document.findOne({
            _id: documentId,
            uploadedBy: userId
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                message: "Document Not Found"
            });
        }

        // Verify PDF file exists
        const filePath = document.filePath;

        const fileStream = createReadStream(filePath);

        fileStream.on("error", (error) => {
            console.log("PDF Stream Error:", error.message);

            if (!res.headersSent) {
                res.status(404).json({
                    success: false,
                    message: "PDF File Not Found"
                });
            } else {
                res.destroy(error);
            }
        });

        // Display PDF inside browser
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
            "Content-Disposition",
            'inline; filename="document.pdf"'
        );
        res.setHeader("Cache-Control", "private, no-store");

        fileStream.pipe(res);

    } catch (error) {
        console.log("View Document Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed To View Document"
        });
    }
};
