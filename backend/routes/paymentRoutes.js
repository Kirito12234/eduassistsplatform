const express = require("express");
const {
  createPayment,
  confirmPayment,
  getPaymentHistory,
  getInvoice,
} = require("../controllers/paymentController");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, createPayment);
router.get("/history", protect, getPaymentHistory);
router.get("/:id/invoice", protect, getInvoice);
router.patch("/:id/confirm", protect, confirmPayment);

module.exports = router;
