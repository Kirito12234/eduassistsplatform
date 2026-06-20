const Payment = require("../models/Payment");
const Booking = require("../models/Booking");
const Course = require("../models/Course");
const { notifyUser } = require("../utils/notificationHelpers");

const populatePayment = (query) => {
  return query
    .populate("user", "name email role")
    .populate("course", "title price")
    .populate("booking", "subject mode date time price status");
};

const paymentMethodLabels = {
  bank_transfer: "Bank transfer",
  esewa: "eSewa",
  paypal: "PayPal",
  visa_card: "Visa card",
  stripe: "Stripe",
  khalti: "Khalti",
  cash: "Cash",
};

const addSubscriptionTime = (date, cadence) => {
  const next = new Date(date);
  if (cadence === "year") {
    next.setFullYear(next.getFullYear() + 1);
    return next;
  }
  next.setMonth(next.getMonth() + 1);
  return next;
};

const createPayment = async (req, res, next) => {
  try {
    const { course, booking, plan, amount, method } = req.body;

    if ((!course && !booking && !plan?.code) || amount === undefined) {
      return res.status(400).json({ message: "Course, booking, or plan and amount are required" });
    }

    const payment = await Payment.create({
      user: req.user._id,
      course,
      booking,
      plan,
      amount,
      method: method || "bank_transfer",
      status: "pending",
      transactionId: `${String(method || "bank_transfer").toUpperCase()}-${Date.now()}`,
    });

    const populatedPayment = await populatePayment(Payment.findById(payment._id));
    const relatedCourse = course ? await Course.findById(course) : null;
    const relatedBooking = booking ? await Booking.findById(booking) : null;

    await Promise.all([
      notifyUser(
        req.user._id,
        "Payment created",
        plan?.name
          ? `A ${paymentMethodLabels[method] || paymentMethodLabels.bank_transfer} payment of $${amount} is pending confirmation.`
          : `A ${paymentMethodLabels[method] || paymentMethodLabels.bank_transfer} payment of Rs. ${amount} is pending confirmation.`,
        "payment"
      ),
      relatedCourse?.teacher
        ? notifyUser(
            relatedCourse.teacher,
            "Course payment started",
            `${req.user.name} started payment for ${relatedCourse.title}.`,
            "payment"
          )
        : null,
      relatedBooking?.teacher
        ? notifyUser(
            relatedBooking.teacher,
            "Booking payment started",
            `${req.user.name} started payment for ${relatedBooking.subject}.`,
            "payment"
          )
        : null,
    ].filter(Boolean));

    res.status(201).json({
      message: "Payment created",
      payment: populatedPayment,
      nextAction: "Confirm the payment after the selected provider or bank transfer is completed",
    });
  } catch (error) {
    next(error);
  }
};

const confirmPayment = async (req, res, next) => {
  try {
    const payment = await Payment.findOne({ _id: req.params.id, user: req.user._id });

    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }

    if (payment.status === "confirmed") {
      return res.status(409).json({ message: "Payment is already confirmed" });
    }

    payment.status = "confirmed";
    payment.transactionId = req.body.transactionId || payment.transactionId || `CONFIRMED-${Date.now()}`;
    await payment.save();

    if (payment.plan?.code && ["plus", "pro"].includes(payment.plan.code)) {
      req.user.subscription = {
        plan: payment.plan.code,
        status: "active",
        billingCadence: payment.plan.cadence === "year" ? "year" : "month",
        paymentMethod: payment.method,
        startedAt: new Date(),
        expiresAt: addSubscriptionTime(new Date(), payment.plan.cadence),
        expiryNoticeSentAt: undefined,
      };
      await req.user.save();
    }

    const populatedPayment = await populatePayment(Payment.findById(payment._id));

    await notifyUser(
      req.user._id,
      "Payment confirmed",
      payment.plan?.name
        ? `${payment.plan.name} is active until ${req.user.subscription?.expiresAt ? req.user.subscription.expiresAt.toDateString() : "your renewal date"}.`
        : `Your payment of $${payment.amount} was confirmed.`,
      "payment"
    );

    res.json({
      message: "Payment confirmed",
      payment: populatedPayment,
    });
  } catch (error) {
    next(error);
  }
};

const getPaymentHistory = async (req, res, next) => {
  try {
    const payments = await populatePayment(
      Payment.find({ user: req.user._id }).sort({ createdAt: -1 })
    );

    res.json({ payments });
  } catch (error) {
    next(error);
  }
};

const getInvoice = async (req, res, next) => {
  try {
    const payment = await populatePayment(Payment.findOne({ _id: req.params.id, user: req.user._id }));

    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }

    res.json({
      invoice: {
        invoiceNumber: `INV-${payment._id}`,
        issuedAt: payment.createdAt,
        paidAt: payment.status === "confirmed" ? payment.updatedAt : null,
        user: payment.user,
        course: payment.course,
        booking: payment.booking,
        plan: payment.plan,
        amount: payment.amount,
        method: payment.method,
        status: payment.status,
        transactionId: payment.transactionId,
        note: "Payment invoice generated from EduAssist records.",
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPayment,
  confirmPayment,
  getPaymentHistory,
  getInvoice,
};
