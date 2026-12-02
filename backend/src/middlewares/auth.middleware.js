
import User from "../models/User.model.js";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";

dotenv.config();

export const checkAuth = async (req, res, next) => {
  try {
    // 1. Get token from cookie or Authorization header
    const authHeader = req.headers.authorization;

    const token =
      req.cookies?.token ||
      (authHeader?.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : null);

    // 2. Check whether token exists
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required!",
      });
    }

    // 3. Verify JWT
    const { id } = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Find user
    const user = await User.findById(id).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized - User not found",
      });
    }

    // 5. Attach user to request
    req.user = user;

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Unauthorized - Token expired",
      });
    }

    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Unauthorized - Invalid token",
      });
    }

    console.error("Error in checkAuth middleware:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error!",
    });
  }
};
