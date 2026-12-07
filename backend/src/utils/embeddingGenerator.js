
import ai from "../config/geminiConfig.js";

export const generateEmbedding = async (
    text,
    taskType = "RETRIEVAL_DOCUMENT"
) => {
    try {
        if (!text || typeof text !== "string") {
            throw new Error("Valid text is required");
        }

        const response = await ai.models.embedContent({
            model: "gemini-embedding-001",
            contents: text,
            config: {
                taskType,
                outputDimensionality: 768
            }
        });

        const embedding = response.embeddings?.[0]?.values;

        if (!embedding || embedding.length !== 768) {
            throw new Error("Invalid embedding response");
        }

        return embedding;

    } catch (error) {
        console.log("Embedding Generation Error:", error.message);
        throw error;
    }
};
