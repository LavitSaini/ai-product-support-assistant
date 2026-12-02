import mongoose from "mongoose";
import Conversation from "../models/Conversation.model.js";
import Product from "../models/Product.model.js";
import Message from "../models/Message.model.js";


export const startConversation = async (req, res) => {
  try {
    const { productId } = req.body;

    // Validate product ID
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    // Check whether product exists and is active
    const product = await Product.findOne({
      _id: productId,
      isActive: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    // Check for an existing active conversation
    const existingConversation = await Conversation.findOne({
      userId: req.user._id,
      productId: product._id,
      status: "active",
    });

    if (existingConversation) {
      return res.status(200).json({
        success: true,
        message: "Existing conversation retrieved successfully.",
        data: existingConversation,
        isExisting: true,
      });
    }

    // Create a new conversation if one doesn't exist
    const conversation = await Conversation.create({
      userId: req.user._id,
      productId: product._id,
      title: `${product.brand} ${product.modelNumber} Support`,
    });

    return res.status(201).json({
      success: true,
      message: "Conversation created successfully.",
      data: conversation,
      isExisting: false,
    });
  } catch (error) {
    console.error("Start conversation error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while starting conversation.",
    });
  }
};


export const getUserConversations = async (req, res) => {
  try {
    // Find conversations belonging to logged-in user
    const conversations = await Conversation.find({
      userId: req.user._id,
      status: "active",
    })
      .populate("productId", "name brand modelNumber category")
      .sort({ lastMessageAt: -1 })
      .limit(20)
      .lean();

    // Get conversation IDs
    const conversationIds = conversations.map(
      (conversation) => conversation._id
    );

    // Fetch messages for these conversations
    const messages = await Message.find({
      conversationId: { $in: conversationIds },
    })
      .sort({ createdAt: -1 })
      .lean();

    // Store only the latest message for each conversation
    const latestMessages = new Map();

    for (const message of messages) {
      const conversationId = message.conversationId.toString();

      if (!latestMessages.has(conversationId)) {
        latestMessages.set(conversationId, message);
      }
    }

    // Prepare response
    const formattedConversations = conversations.map(
      (conversation) => ({
        _id: conversation._id,
        title: conversation.title,
        product: conversation.productId,
        lastMessage:
          latestMessages.get(conversation._id.toString()) || null,
        lastMessageAt: conversation.lastMessageAt,
        createdAt: conversation.createdAt,
      })
    );

    return res.status(200).json({
      success: true,
      data: formattedConversations,
    });
  } catch (error) {
    console.error("Get conversations error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while fetching conversations.",
    });
  }
};

export const getConversationMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;

    if (!mongoose.isValidObjectId(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID.",
      });
    }

    // Verify conversation ownership
    const conversation = await Conversation.findOne({
      _id: conversationId,
      userId: req.user._id,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    // Fetch messages in chronological order
    const messages = await Message.find({
      conversationId: conversation._id,
    })
      .sort({ createdAt: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: {
        conversationId: conversation._id,
        messages,
      },
    });
  } catch (error) {
    console.error("Get conversation messages error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while fetching messages.",
    });
  }
};

export const deleteConversation = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { conversationId } = req.params;

    if (!mongoose.isValidObjectId(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    session.startTransaction();

    // Verify conversation ownership
    const conversation = await Conversation.findOne({
      _id: conversationId,
      userId: req.user._id,
    }).session(session);

    if (!conversation) {
      await session.abortTransaction();

      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    // Delete associated messages
    await Message.deleteMany({
      conversationId: conversation._id,
    }).session(session);

    // Delete conversation
    await Conversation.deleteOne({
      _id: conversation._id,
    }).session(session);

    await session.commitTransaction();

    return res.status(200).json({
      success: true,
      message: "Conversation deleted successfully.",
    });
  } catch (error) {
    await session.abortTransaction();

    console.error("Delete conversation error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while deleting conversation.",
    });
  } finally {
    await session.endSession();
  }
};