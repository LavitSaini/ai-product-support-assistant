import { Router } from "express";
import { createConversation, deleteConversation, getConversationMessages, getUserConversations } from "../controllers/conversation.controller.js";
import { checkAuth } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/", checkAuth, createConversation);
router.get("/", checkAuth, getUserConversations);
router.get("/:conversationId/messages", checkAuth, getConversationMessages);
router.delete("/:conversationId", checkAuth, deleteConversation);

export default router;