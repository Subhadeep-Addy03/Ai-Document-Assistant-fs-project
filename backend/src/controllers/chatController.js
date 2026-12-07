import Chat from "../models/chatSchema.js";
import Document from "../models/documentSchema.js";

// Create New Chat
export const createChat = async (req, res) => {
    try {
        const userId = req.userId;
        const { documentId, title } = req.body;

        // Verify document ownership if documentId is provided
        if (documentId) {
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
        }

        const newChat = await Chat.create({
            userId,
            documentId: documentId || null,
            title: title?.trim() || "New Chat"
        });

        return res.status(201).json({
            success: true,
            message: "Chat Created Successfully",
            chat: newChat
        });

    } catch (error) {
        console.log("Create Chat Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed To Create Chat"
        });
    }
};


// Get All Chats
export const getAllChats = async (req, res) => {
    try {
        const userId = req.userId;

        const chats = await Chat.find({ userId })
            .select("-messages")
            .sort({ lastMessageAt: -1 });

        return res.status(200).json({
            success: true,
            totalChats: chats.length,
            message: "Chats Fetched Successfully",
            chats
        });

    } catch (error) {
        console.log("Get All Chats Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed To Fetch Chats"
        });
    }
};


// Get Single Chat With Messages
export const getSingleChat = async (req, res) => {
    try {
        const { chatId } = req.params;
        const userId = req.userId;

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

        return res.status(200).json({
            success: true,
            message: "Chat Fetched Successfully",
            chat
        });

    } catch (error) {
        console.log("Get Single Chat Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed To Fetch Chat"
        });
    }
};


// Save User Message
export const saveUserMessage = async (req, res) => {
    try {
        const { chatId } = req.params;
        const { content } = req.body;
        const userId = req.userId;

        if (!content || typeof content !== "string" || !content.trim()) {
            return res.status(400).json({
                success: false,
                message: "Message Cannot Be Empty"
            });
        }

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

        chat.messages.push({
            role: "user",
            content: content.trim()
        });

        // Set chat title from the first user message
        if (chat.title === "New Chat") {
            chat.title = content.trim().slice(0, 50);
        }

        chat.lastMessageAt = new Date();

        await chat.save();

        return res.status(200).json({
            success: true,
            message: "Message Saved Successfully",
            chat
        });

    } catch (error) {
        console.log("Save Message Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed To Save Message"
        });
    }
};


// Delete Chat
export const deleteChat = async (req, res) => {
    try {
        const { chatId } = req.params;
        const userId = req.userId;

        const chat = await Chat.findOneAndDelete({
            _id: chatId,
            userId
        });

        if (!chat) {
            return res.status(404).json({
                success: false,
                message: "Chat Not Found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Chat Deleted Successfully"
        });

    } catch (error) {
        console.log("Delete Chat Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed To Delete Chat"
        });
    }
};