import {Router} from "express";
import { adminLogin, checkAuthentication, login, logout, register } from "../controllers/auth.controller.js";
import { checkAuth } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/login", login);
router.post("/register", register);
router.post("/logout", logout);
router.get("/check", checkAuth, checkAuthentication);
router.post("/admin/login", adminLogin);

export default router;