import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
    {
        role: {
            type: String,
            enum: ["user", "assistant"],
            required: true
        },

        content: {
            type: String,
            required: true
        },

        sources: [
            {
                documentId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Document"
                },

                chunkIndex: Number,

                score: Number,

                content: String
            }
        ]
    },
    {
        timestamps: true
    }
);

const chatSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true
        },

        documentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Document",
            default: null
        },

        title: {
            type: String,
            default: "New Chat",
            trim: true
        },

        messages: [messageSchema],

        lastMessageAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

chatSchema.index({
    userId: 1,
    lastMessageAt: -1
});

export default mongoose.model("Chat", chatSchema);