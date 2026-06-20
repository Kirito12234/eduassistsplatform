const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
    },
    plan: {
      code: {
        type: String,
        trim: true,
      },
      name: {
        type: String,
        trim: true,
      },
      cadence: {
        type: String,
        trim: true,
        default: "month",
      },
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    method: {
      type: String,
      enum: ["bank_transfer", "esewa", "paypal", "visa_card", "stripe", "khalti", "cash"],
      default: "bank_transfer",
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "failed", "refunded"],
      default: "pending",
    },
    transactionId: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

paymentSchema.pre("validate", function validatePaymentTarget() {
  if (!this.course && !this.booking && !this.plan?.code) {
    throw new Error("Payment must be linked to a course, booking, or plan");
  }
});

module.exports = mongoose.model("Payment", paymentSchema);
