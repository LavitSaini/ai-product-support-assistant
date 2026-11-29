import { Router } from "express";
import {
  createProduct,
  generateProductImageUploadSignature,
  getAllActiveProducts,
  getSingleProduct,
} from "../controllers/product.controller.js";
import { checkAuth } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/", checkAuth, createProduct);
router.get("/", getAllActiveProducts);
router.get("/upload-signature", checkAuth, generateProductImageUploadSignature);
router.get("/:id", getSingleProduct);

export default router;
