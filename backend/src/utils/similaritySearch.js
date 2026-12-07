import Chunk from "../models/documentChunkSchema.js";

// Calculate cosine similarity between two embeddings
const cosineSimilarity = (vectorA, vectorB) => {
    if (
        !Array.isArray(vectorA) ||
        !Array.isArray(vectorB) ||
        vectorA.length !== vectorB.length ||
        vectorA.length === 0
    ) {
        return 0;
    }

    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;

    for (let i = 0; i < vectorA.length; i++) {
        dotProduct += vectorA[i] * vectorB[i];
        magnitudeA += vectorA[i] ** 2;
        magnitudeB += vectorB[i] ** 2;
    }

    const denominator =
        Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB);

    if (denominator === 0) {
        return 0;
    }

    return dotProduct / denominator;
};

// Find the most relevant document chunks
export const findSimilarChunks = async (
    queryEmbedding,
    userId,
    documentId = null,
    limit = 5
) => {
    if (!queryEmbedding || !userId) {
        throw new Error("Query embedding and user ID are required");
    }

    const filter = {
        uploadedBy: userId,
        embeddingStatus: "completed"
    };

    if (documentId) {
        filter.documentId = documentId;
    }

    const chunks = await Chunk.find(filter)
        .select("documentId chunkIndex content embedding")
        .lean();

    const results = chunks
        .map((chunk) => ({
            documentId: chunk.documentId,
            chunkIndex: chunk.chunkIndex,
            content: chunk.content,
            score: cosineSimilarity(
                queryEmbedding,
                chunk.embedding
            )
        }))
        .filter((chunk) => chunk.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);

    return results;
};