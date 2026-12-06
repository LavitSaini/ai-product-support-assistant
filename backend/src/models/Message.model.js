import { Schema, model } from "mongoose";

const messageSchema = new Schema(
  {
    conversationId: {
      type: Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
      index: true,
    },

    role: {
      type: String,
      enum: ["user", "assistant"],
      required: true,
    },

    content: {
      type: String,
      required: true,
      trim: true,
    },

    structuredResponse: {
      type: Schema.Types.Mixed,
      default: null,
    },

    sources: [
      {
        manualId: {
          type: Schema.Types.ObjectId,
          ref: "Manual",
        },

        manualTitle: {
          type: String,
        },

        chunkId: {
          type: String,
        },

        chunkIndex: {
          type: Number,
        },

        pageNumbers: {
          type: [Number],
          default: [],
        },

        score: {
          type: Number,
        },
      },
    ],
  },
  {
    timestamps: true,
  },
);

messageSchema.index({
  conversationId: 1,
  createdAt: 1,
});

const Message = model("Message", messageSchema);

export default Message;
