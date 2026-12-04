import { Router } from "express";
import {
  createProduct,
  generateProductImageUploadSignature,
  getAllActiveProducts,
  getAllProducts,
  getSingleProduct,
} from "../controllers/product.controller.js";
import { checkAuth } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/", checkAuth, createProduct);
router.get("/", getAllProducts);
router.get("/active", getAllActiveProducts);
router.get("/upload-signature", checkAuth, generateProductImageUploadSignature);
router.get("/:id", getSingleProduct);

export default router;
