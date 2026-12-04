import mongoose from "mongoose";
import Product from "../models/Product.model.js";
import { randomUUID } from "node:crypto";
import { generateCloudinaryUploadSignature } from "../utils/cloudinary.util.js";
import cloudinary from "../config/cloudinary.js";

export const getAllActiveProducts = async (req, res) => {
  try {
    const products = await Product.find({ isActive: true })
      .sort({ brand: 1, name: 1 })
      .lean();

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch products!",
    });
  }
};

export const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .sort({ brand: 1, name: 1 })
      .lean();

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch products!",
    });
  }
};

export const getSingleProduct = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res
      .status(404)
      .json({ success: false, message: "Product not found!" });
  }

  try {
    const product = await Product.findOne({ _id: id, isActive: true });
    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: "Product not found!" });
    }
    return res.status(200).json({ success: true, product });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch product!",
    });
  }
};

export const generateProductImageUploadSignature = async (req, res) => {
  try {
    // 1. Check admin authorization
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admins can generate upload signatures.",
      });
    }

    // 2. Generate upload parameters
    const timestamp = Math.floor(Date.now() / 1000);
    const folder = "ai-product-support/products";
    const publicId = `product-${randomUUID()}`;

    // 3. Generate Cloudinary signature
    const signature = generateCloudinaryUploadSignature(
      folder,
      timestamp,
      publicId,
    );

    // 4. Return upload details
    return res.status(200).json({
      success: true,
      message: "Product image upload signature generated successfully.",
      upload: {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME,
        apiKey: process.env.CLOUDINARY_API_KEY,
        timestamp,
        folder,
        publicId,
        signature,
        resourceType: "image",
      },
    });
  } catch (error) {
    console.error("Generate product image signature error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate product image upload signature.",
    });
  }
};

export const createProduct = async (req, res) => {
  try {
    // 1. Check admin authorization
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admins can create products.",
      });
    }

    const {
      name,
      brand,
      modelNumber,
      category,
      description,
      features = [],
      specifications = {},
      image,
    } = req.body;

    // 2. Validate required fields
    if (
      !name?.trim() ||
      !brand?.trim() ||
      !modelNumber?.trim() ||
      !category?.trim() ||
      !description?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Please provide all required product details and image information.",
      });
    }

    if (
      !Array.isArray(features) ||
      typeof specifications !== "object" ||
      specifications === null ||
      Array.isArray(specifications)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid features or specifications.",
      });
    }

    if (image) {
      // 3. Verify Cloudinary image
      const resource = await cloudinary.api.resource(image.publicId, {
        resource_type: "image",
        type: "upload",
      });

      const expectedFolder = "ai-product-support/products";

      if (
        resource.secure_url !== image.url ||
        resource.asset_folder !== expectedFolder ||
        resource.resource_type !== "image"
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product image. Please upload the image again.",
        });
      }
    }

    // 4. Check for duplicate product
    const existingProduct = await Product.findOne({
      brand: brand.trim(),
      modelNumber: modelNumber.trim(),
    });

    if (existingProduct) {
      return res.status(409).json({
        success: false,
        message: "A product with this brand and model number already exists.",
      });
    }

    // 5. Create product
    const product = await Product.create({
      name: name.trim(),
      brand: brand.trim(),
      modelNumber: modelNumber.trim(),
      category: category.trim(),
      description: description.trim(),
      features,
      specifications,
      image: image ? image : { url: null, publicId: null },
    });

    // 6. Return response
    return res.status(201).json({
      success: true,
      message: "Product created successfully.",
      data: product,
    });
  } catch (error) {
    console.error("Create product error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A product with this brand and model number already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create product.",
    });
  }
};
