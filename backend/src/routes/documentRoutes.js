import express from "express"
import { hashToken } from "../middleware/hashToken.js"
import { askDocumentQuestion, createDocumentChunks, deleteDocument, extractPdfText, generateDocumentEmbeddings, getAllDocuments, getSingleDocument, searchSimilarChunks, uploadDocument, viewDocumentFile } from "../controllers/documentController.js"
import upload from "../middleware/uploadMiddleware.js"

const documentRoutes = express.Router()


documentRoutes.post("/upload", hashToken, upload.single("document"), uploadDocument)
documentRoutes.get("/all", hashToken, getAllDocuments)
documentRoutes.get("/getone/:documentId", hashToken, getSingleDocument)
documentRoutes.delete("/delete/:documentId", hashToken, deleteDocument)
documentRoutes.post("/:documentId/extract", hashToken, extractPdfText)
documentRoutes.post("/chunk/:documentId", hashToken, createDocumentChunks)
documentRoutes.post("/embed/:documentId", hashToken, generateDocumentEmbeddings)
documentRoutes.post("/search", hashToken, searchSimilarChunks)
documentRoutes.post("/ask", hashToken, askDocumentQuestion)
documentRoutes.get("/view/:documentId", hashToken, viewDocumentFile);




export default documentRoutes