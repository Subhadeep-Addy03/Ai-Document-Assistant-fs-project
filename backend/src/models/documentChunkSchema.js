
import mongoose from "mongoose";

const chunkSchema = new mongoose.Schema(
    {
        documentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Document",
            required: true
        },

        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true
        },

        chunkIndex: {
            type: Number,
            required: true
        },

        content: {
            type: String,
            required: true
        },

        embedding: {
            type: [Number],
            default: []
        },

        embeddingModel: {
            type: String,
            default: ""
        },

        embeddingStatus: {
            type: String,
            enum: ["pending", "completed", "failed"],
            default: "pending"
        }
    },
    {
        timestamps: true
    }
);

// Avoid duplicate chunk indexes for the same document
chunkSchema.index(
    { documentId: 1, chunkIndex: 1 },
    { unique: true }
);

export default mongoose.model("Chunk", chunkSchema);
