import {Router} from "express";
import { checkAuthentication, login, logout, register } from "../controllers/auth.controller.js";
import { checkAuth } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/login", login);
router.post("/register", register);
router.post("/logout", logout);
router.get("/check", checkAuth, checkAuthentication);

export default router;