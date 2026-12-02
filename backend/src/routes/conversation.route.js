import { Router } from "express";
import { startConversation, deleteConversation, getConversationMessages, getUserConversations } from "../controllers/conversation.controller.js";
import { checkAuth } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/", checkAuth, startConversation);
router.get("/", checkAuth, getUserConversations);
router.get("/:conversationId/messages", checkAuth, getConversationMessages);
router.delete("/:conversationId", checkAuth, deleteConversation);

export default router;