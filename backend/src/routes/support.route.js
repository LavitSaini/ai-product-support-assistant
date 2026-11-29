
import express from "express";
import { chatWithSupport } from "../controllers/support.controller.js";
import { checkAuth } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/chat", checkAuth, chatWithSupport);

export default router;
