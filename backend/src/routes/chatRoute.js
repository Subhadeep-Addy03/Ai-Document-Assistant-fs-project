import express from "express";

import {
    createChat,
    getAllChats,
    getSingleChat,
    saveUserMessage,
    deleteChat
} from "../controllers/chatController.js";

import { hashToken } from "../middleware/hashToken.js";

const chatRoute = express.Router();

chatRoute.post("/create", hashToken, createChat);

chatRoute.get("/all", hashToken, getAllChats);

chatRoute.get("/:chatId", hashToken, getSingleChat);

chatRoute.post("/message/:chatId", hashToken, saveUserMessage);

chatRoute.delete("/del/:chatId", hashToken, deleteChat);

export default chatRoute;