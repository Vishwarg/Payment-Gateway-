const express = require("express");
const router = express.Router();
const authenticateToken = require("../utils/authMiddleware");
const { v4: uuidv4 } = require("uuid");

// In-memory data store for payment links (mock database)
let mockPaymentLinks = [
  {
    id: "PL_" + uuidv4().replace(/-/g, "").substring(0, 8).toUpperCase(),
    merchant: "Zomato",
    fullName: "Food Delivery Partner",
    createdAt: new Date().toISOString().split("T")[0],
    amount: 1500,
    orderId: "ORD_" + Math.random().toString(36).substr(2, 9).toUpperCase(),
    customerName: "John Doe",
    email: "john@example.com",
    mobile: "9876543210",
    vpa: "john@upi",
    txnRefId: "TXN_" + Math.random().toString(36).substr(2, 9).toUpperCase(),
    status: "Active",
    link: "https://pay.papayaa.in/" + Math.random().toString(36).substr(2, 6)
  },
  {
    id: "PL_" + uuidv4().replace(/-/g, "").substring(0, 8).toUpperCase(),
    merchant: "Amazon",
    fullName: "Amazon Web Services",
    createdAt: new Date().toISOString().split("T")[0],
    amount: 5000,
    orderId: "ORD_" + Math.random().toString(36).substr(2, 9).toUpperCase(),
    customerName: "Jane Smith",
    email: "jane@example.com",
    mobile: "9988776655",
    vpa: "jane@ybl",
    txnRefId: "TXN_" + Math.random().toString(36).substr(2, 9).toUpperCase(),
    status: "Paid",
    link: "https://pay.papayaa.in/" + Math.random().toString(36).substr(2, 6)
  }
];

// GET /api/payment-links
router.get("/", authenticateToken, (req, res) => {
  let result = mockPaymentLinks;

  // If merchant, only show their payment links
  if (req.user && req.user.role === "merchant") {
    result = result.filter(link => link.merchant === req.user.firstName);
  }

  res.json({ paymentLinks: result });
});

// POST /api/payment-links (create new payment link)
router.post("/", authenticateToken, (req, res) => {
  if (req.user.role !== "merchant") {
    return res.status(403).json({ message: "Only merchants can create payment links." });
  }

  const { clientId, clientSecret, orderId, amount, name, email, mobile, vpa } = req.body;

  if (!amount || !name || !orderId) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const newLink = {
    id: "PL_" + uuidv4().replace(/-/g, "").substring(0, 8).toUpperCase(),
    merchant: req.user.firstName, // Bound to the merchant creating it
    fullName: name,
    createdAt: new Date().toISOString().split("T")[0],
    amount: Number(amount),
    orderId: orderId,
    customerName: name,
    email: email || "",
    mobile: mobile || "",
    vpa: vpa || "",
    txnRefId: "TXN_" + Math.random().toString(36).substr(2, 9).toUpperCase(),
    status: "Active",
    link: "https://pay.papayaa.in/" + Math.random().toString(36).substr(2, 6)
  };

  mockPaymentLinks.unshift(newLink); // add to top
  
  res.status(201).json({ message: "Payment link created successfully", paymentLink: newLink });
});

module.exports = router;
