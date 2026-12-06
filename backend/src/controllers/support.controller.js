
import mongoose from "mongoose";

import Conversation from "../models/Conversation.model.js";
import Message from "../models/Message.model.js";
import Manual from "../models/Manual.model.js";

import { semanticSearch } from "../utils/semantic-search.util.js";
import { generateSupportAnswer } from "../utils/llm.util.js";

export const chatWithSupport = async (req, res) => {
  try {
    const { question, conversationId } = req.body;

    // 1. Validate question
    if (
      typeof question !== "string" ||
      !question.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid question.",
      });
    }

    // 2. Validate conversation ID
    if (!mongoose.isValidObjectId(conversationId)) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    // 3. Find conversation belonging to authenticated user
    const conversation = await Conversation.findOne({
      _id: conversationId,
      userId: req.user._id,
      status: "active",
    }).populate(
      "productId",
      "name brand modelNumber category"
    );

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    if (!conversation.productId) {
      return res.status(404).json({
        success: false,
        message: "Associated product not found.",
      });
    }

    const product = conversation.productId;

    // 4. Save user message
    const userMessage = await Message.create({
      conversationId: conversation._id,
      role: "user",
      content: question.trim(),
    });

    // 5. Search across all manuals of this product
    const retrievedChunks = await semanticSearch({
      queryText: question.trim(),
      productId: product._id,
      limit: 5,
    });

    // 6. Fetch titles of manuals represented in search results
    const manualIds = [
      ...new Set(
        retrievedChunks.map((chunk) => chunk.manualId.toString())
      ),
    ];

    const manuals = await Manual.find({
      _id: { $in: manualIds },
      productId: product._id,
      status: "completed",
    })
      .select("title")
      .lean();

    const manualTitleMap = new Map(
      manuals.map((manual) => [
        manual._id.toString(),
        manual.title,
      ])
    );

    // 7. Enrich chunks with manual titles
    const enrichedChunks = retrievedChunks
      .filter((chunk) =>
        manualTitleMap.has(chunk.manualId.toString())
      )
      .map((chunk) => ({
        ...chunk,
        manualTitle: manualTitleMap.get(
          chunk.manualId.toString()
        ),
      }));

    // 8. Generate answer using Groq
    const structuredAnswer = await generateSupportAnswer({
      question: question.trim(),

      product: {
        brand: product.brand,
        name: product.name,
        modelNumber: product.modelNumber,
        category: product.category,
      },

      retrievedChunks: enrichedChunks,
    });

    // 9. Prepare source references
    const sources = enrichedChunks.map((chunk) => ({
      manualId: chunk.manualId,
      manualTitle: chunk.manualTitle,
      chunkId: chunk.chunkId,
      chunkIndex: chunk.chunkIndex,
      pageNumbers: chunk.pageNumbers,
      score: chunk.score,
    }));

    // 10. Save assistant response
    const assistantMessage = await Message.create({
      conversationId: conversation._id,
      role: "assistant",
      content: structuredAnswer.summary,
      structuredResponse: structuredAnswer,
      sources,
    });

    // 11. Update conversation activity
    conversation.lastMessageAt = new Date();

    if (conversation.title === "New conversation") {
      conversation.title = question.trim().slice(0, 100);
    }

    await conversation.save();

    // 12. Return response
    return res.status(200).json({
      success: true,
      data: {
        conversationId: conversation._id,

        userMessage,
        assistantMessage,
      },
    });
  } catch (error) {
    console.error("Support chat error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while processing your question.",
    });
  }
};
