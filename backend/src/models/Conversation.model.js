import { Schema, model } from "mongoose";

const conversationSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },

    title: {
      type: String,
      trim: true,
      default: "New conversation",
      maxlength: 100,
    },

    status: {
      type: String,
      enum: ["active", "archived"],
      default: "active",
    },

    lastMessageAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

// Only one active conversation per user per product
conversationSchema.index(
  {
    userId: 1,
    productId: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      status: "active",
    },
  },
);

conversationSchema.index({
  userId: 1,
  lastMessageAt: -1,
});

const Conversation = model("Conversation", conversationSchema);

export default Conversation;
