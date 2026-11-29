import { Schema, model } from "mongoose";

const manualChunkSchema = new Schema(
  {
    manualId: {
      type: Schema.Types.ObjectId,
      ref: "Manual",
      required: true,
      index: true,
    },

    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },

    pageNumbers: {
      type: [Number],
      required: true,
    },

    chunkIndex: {
      type: Number,
      required: true,
    },

    content: {
      type: String,
      required: true,
    },

    characterCount: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true },
);

// Prevent duplicate chunk indexes for the same manual.
manualChunkSchema.index({ manualId: 1, chunkIndex: 1 }, { unique: true });

const ManualChunk = model("ManualChunk", manualChunkSchema);

export default ManualChunk;
