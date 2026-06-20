const mongoose = require("mongoose");

const aiConversationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    question: {
      type: String,
      required: true,
      trim: true,
      maxlength: 4000,
    },
    answer: {
      type: String,
      required: true,
      trim: true,
      maxlength: 12000,
    },
    intent: {
      type: String,
      trim: true,
    },
    provider: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

aiConversationSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("AiConversation", aiConversationSchema);
