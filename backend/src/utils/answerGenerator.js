
import ai from "../config/geminiConfig.js";

const delay = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms));

export const generateAnswer = async (question, relevantChunks) => {
    try {
        if (!question || !relevantChunks?.length) {
            throw new Error(
                "Question and relevant chunks are required"
            );
        }

        const context = relevantChunks
            .map((chunk, index) => `
Source ${index + 1}:
${chunk.content}
`)
            .join("\n");

        const prompt = `
You are an AI Document Assistant.

Answer the user's question using ONLY the provided document context.

Instructions:
1. Give a clear and accurate answer.
2. Do not make up information.
3. If the answer is unavailable in the context, say so.
4. Use simple language.

Document Context:
${context}

User Question:
${question}

Answer:
`;

        let response;

        // Retry up to 3 times for temporary server errors
        for (let attempt = 1; attempt <= 3; attempt++) {
            try {
                response = await ai.models.generateContent({
                    model: "gemini-3.6-flash",
                    contents: prompt
                });

                break;

            } catch (error) {
                const errorMessage = error.message || "";

                const isTemporaryError =
                    errorMessage.includes("503") ||
                    errorMessage.includes("UNAVAILABLE") ||
                    errorMessage.includes("429") ||
                    errorMessage.includes("RESOURCE_EXHAUSTED");

                if (!isTemporaryError || attempt === 3) {
                    throw error;
                }

                console.log(
                    `Gemini temporary error. Retry attempt ${attempt + 1}...`
                );

                await delay(attempt * 3000);
            }
        }

        const answer = response?.text;

        if (!answer) {
            throw new Error("Empty response from Gemini");
        }

        return answer;

    } catch (error) {
        console.log("Answer Generation Error:", error.message);
        throw error;
    }
};