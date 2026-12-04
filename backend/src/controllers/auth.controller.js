import User from "../models/User.model.js";
import bcrypt from "bcrypt";
import { generateToken, setCookies } from "../utils/auth.util.js";
import "dotenv/config";

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Name is required!" });
    }

    if (name.length > 25) {
      return res.status(400).json({
        success: false,
        message: "Name can contains only 25 characters!",
      });
    }

    if (!email.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Email is required!" });
    }

    if (!password.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Password is required!" });
    }

    if (password.trim().length < 5) {
      return res.status(400).json({
        success: false,
        message: "Password contains minimum 5 characters!",
      });
    }

    const isUserAlreadyExists = await User.findOne({ email });

    if (isUserAlreadyExists) {
      return res
        .status(400)
        .json({ success: false, message: "Email already taken!" });
    }

    const user = await User.create({ name, email, password });

    const token = await generateToken(user._id);
    setCookies(token, res);

    return res.status(200).json({
      success: true,
      user: { ...user._doc, password: undefined },
      token,
      message: "Register Successful!",
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error!" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Email is required!" });
    }

    if (!password.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Password is required!" });
    }

    const user = await User.findOne({ email, role: "user" });

    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid Credentials!" });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid Credentials!" });
    }

    const token = await generateToken(user._id);

    setCookies(token, res);

    return res.status(200).json({
      success: true,
      user: { ...user._doc, password: undefined },
      token,
      message: "Login Successful!",
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error!" });
  }
};

export const logout = async (req, res) => {
  try {
    const { token } = req.cookies;

    if (!token) {
      return res
        .status(200)
        .json({ success: false, message: "You already logged out!" });
    }

    res.clearCookie("token");
    return res
      .status(200)
      .json({ success: true, message: "Logged Out Successfull!" });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error!" });
  }
};

export const checkAuthentication = async (req, res) => {
  return res.status(200).json({ success: true, user: req.user });
};

export const adminLogin = async (req, res) => {
  try {
    const { email, password, key } = req.body;

    if (key !== process.env.ADMIN_SECRET_KEY) {
      return res.status(403).json({
        success: false,
        message: "Wrong Admin Secret Key!",
      });
    }

    if (!email?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email is required!",
      });
    }

    if (!password?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Password is required!",
      });
    }

    const admin = await User.findOne({
      email: email.trim().toLowerCase(),
      role: "admin",
    });

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin credentials!",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(password, admin.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin credentials!",
      });
    }

    const token = await generateToken(admin._id);

    setCookies(token, res);

    return res.status(200).json({
      success: true,
      user: {
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
      token,
      message: "Admin login successful!",
    });
  } catch (error) {
    console.error("Admin login error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error!",
    });
  }
};
