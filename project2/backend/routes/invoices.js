const express = require("express");
const router = express.Router();
const authenticateToken = require("../utils/authMiddleware");
const { v4: uuidv4 } = require("uuid");

// In-memory invoice store
let invoices = [
  {
    id: "INV-" + uuidv4().replace(/-/g, "").substring(0, 8).toUpperCase(),
    merchant: "Amazon",
    status: "Paid",
    createdAt: "2026-04-20",
    dueDate: "2026-05-20",
    companyName: "paPAYaa",
    customer: {
      name: "Rajesh Kumar",
      gstn: "27AADCP9876F1ZH",
      address: "402, Trade Tower, BKC, Mumbai 400051"
    },
    merchantDetails: {
      name: "Amazon India Pvt Ltd",
      gstn: "29AALCA0171D1ZV",
      address: "World Trade Centre, Brigade Gateway, Bangalore 560055"
    },
    items: [
      { description: "Payment Gateway Service Fee", qty: 1, rate: 15000, discount: 0 },
      { description: "Monthly API Subscription", qty: 1, rate: 5000, discount: 500 }
    ],
    taxRate: 18,
    notes: "Payment due within 30 days."
  },
  {
    id: "INV-" + uuidv4().replace(/-/g, "").substring(0, 8).toUpperCase(),
    merchant: "Zomato",
    status: "Draft",
    createdAt: "2026-04-22",
    dueDate: "2026-05-22",
    companyName: "paPAYaa",
    customer: {
      name: "Priya Sharma",
      gstn: "07AAGCZ4681P1ZR",
      address: "12th Floor, Connaught Place, New Delhi 110001"
    },
    merchantDetails: {
      name: "Zomato Media Pvt Ltd",
      gstn: "06AAGCZ4681P1ZA",
      address: "Ground Floor, Udyog Vihar, Gurgaon 122016"
    },
    items: [
      { description: "QR Code Integration Fee", qty: 3, rate: 2000, discount: 200 },
      { description: "Settlement Processing", qty: 10, rate: 500, discount: 0 }
    ],
    taxRate: 18,
    notes: ""
  },
  {
    id: "INV-" + uuidv4().replace(/-/g, "").substring(0, 8).toUpperCase(),
    merchant: "Flipkart",
    status: "Sent",
    createdAt: "2026-04-18",
    dueDate: "2026-05-18",
    companyName: "paPAYaa",
    customer: {
      name: "Amit Patel",
      gstn: "24AAACF5246M1ZV",
      address: "SG Highway, Ahmedabad, Gujarat 380054"
    },
    merchantDetails: {
      name: "Flipkart Internet Pvt Ltd",
      gstn: "29AABCF8078L1ZN",
      address: "Embassy Tech Village, Devarabisanahalli, Bangalore 560103"
    },
    items: [
      { description: "Platform Integration Fee", qty: 1, rate: 25000, discount: 2500 },
      { description: "Premium Support Plan", qty: 1, rate: 10000, discount: 0 }
    ],
    taxRate: 18,
    notes: "Includes dedicated account manager."
  },
  {
    id: "INV-" + uuidv4().replace(/-/g, "").substring(0, 8).toUpperCase(),
    merchant: "Myntra",
    status: "Overdue",
    createdAt: "2026-03-15",
    dueDate: "2026-04-15",
    companyName: "paPAYaa",
    customer: {
      name: "Sneha Reddy",
      gstn: "36AABCM1234N1Z5",
      address: "Banjara Hills, Hyderabad, Telangana 500034"
    },
    merchantDetails: {
      name: "Myntra Designs Pvt Ltd",
      gstn: "29AABCM1735L1ZZ",
      address: "AKR Tech Park, 7th Mile, Hosur Road, Bangalore 560068"
    },
    items: [
      { description: "Fashion Checkout Integration", qty: 1, rate: 18000, discount: 1000 },
      { description: "COD Reconciliation Module", qty: 1, rate: 8000, discount: 0 },
      { description: "Refund Automation Setup", qty: 1, rate: 6000, discount: 500 }
    ],
    taxRate: 18,
    notes: "Overdue by 13 days. Please remit immediately."
  }
];

// GET all invoices
router.get("/", authenticateToken, (req, res) => {
  let result = [...invoices];

  // If merchant, filter only their invoices
  if (req.user && req.user.role === "merchant") {
    result = result.filter(inv => inv.merchant === req.user.firstName);
  }

  res.json({ invoices: result });
});

// GET single invoice
router.get("/:id", authenticateToken, (req, res) => {
  const invoice = invoices.find(inv => inv.id === req.params.id);
  if (!invoice) {
    return res.status(404).json({ message: "Invoice not found" });
  }
  // Merchant can only see their own
  if (req.user.role === "merchant" && invoice.merchant !== req.user.firstName) {
    return res.status(403).json({ message: "Access denied" });
  }
  res.json({ invoice });
});

// CREATE invoice
router.post("/", authenticateToken, (req, res) => {
  const { customer, merchantDetails, items, taxRate, notes, dueDate, status } = req.body;

  const newInvoice = {
    id: "INV-" + uuidv4().replace(/-/g, "").substring(0, 8).toUpperCase(),
    merchant: req.user.firstName,
    status: status || "Draft",
    createdAt: new Date().toISOString().split("T")[0],
    dueDate: dueDate || "",
    companyName: "paPAYaa",
    customer: customer || { name: "", gstn: "", address: "" },
    merchantDetails: merchantDetails || { name: "", gstn: "", address: "" },
    items: items || [],
    taxRate: taxRate || 18,
    notes: notes || ""
  };

  invoices.unshift(newInvoice);
  res.status(201).json({ message: "Invoice created", invoice: newInvoice });
});

// UPDATE invoice
router.put("/:id", authenticateToken, (req, res) => {
  const idx = invoices.findIndex(inv => inv.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ message: "Invoice not found" });
  }
  if (req.user.role === "merchant" && invoices[idx].merchant !== req.user.firstName) {
    return res.status(403).json({ message: "Access denied" });
  }

  const { customer, merchantDetails, items, taxRate, notes, dueDate, status } = req.body;
  invoices[idx] = {
    ...invoices[idx],
    customer: customer || invoices[idx].customer,
    merchantDetails: merchantDetails || invoices[idx].merchantDetails,
    items: items || invoices[idx].items,
    taxRate: taxRate !== undefined ? taxRate : invoices[idx].taxRate,
    notes: notes !== undefined ? notes : invoices[idx].notes,
    dueDate: dueDate || invoices[idx].dueDate,
    status: status || invoices[idx].status
  };

  res.json({ message: "Invoice updated", invoice: invoices[idx] });
});

// DELETE invoice
router.delete("/:id", authenticateToken, (req, res) => {
  const idx = invoices.findIndex(inv => inv.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ message: "Invoice not found" });
  }
  if (req.user.role === "merchant" && invoices[idx].merchant !== req.user.firstName) {
    return res.status(403).json({ message: "Access denied" });
  }

  invoices.splice(idx, 1);
  res.json({ message: "Invoice deleted" });
});

module.exports = router;
