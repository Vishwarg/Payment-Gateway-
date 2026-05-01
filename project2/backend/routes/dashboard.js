const express = require("express");
const router = express.Router();
const authenticateToken = require("../utils/authMiddleware");

// 🔥 FAKE DATA GENERATOR
const generateTransactions = (user) => {
  const methods = ["UPI", "Card", "Net Banking"];
  const gateways = ["Razorpay", "closeXpay", "PayBolt"];
  const merchants = ["Amazon", "Flipkart", "Myntra", "Zomato"];

  const transactions = [];

  for (let i = 1; i <= 80; i++) {
    const randomDate = new Date();
    randomDate.setDate(randomDate.getDate() - Math.floor(Math.random() * 30));

    const statusRand = Math.random();

    let status = "Success";
    if (statusRand < 0.2) status = "Failed";
    else if (statusRand < 0.3) status = "Pending";

    let transactionMerchant = merchants[Math.floor(Math.random() * merchants.length)];
    
    // If the user is a merchant and their name matches one of the defaults, use that.
    // Otherwise, arbitrarily pick one they can see if we just want them to have data,
    // OR we actually filter them so that they ONLY see transactions labeled for them.
    // Let's ensure they have data by forcing half their transactions to match their name if they are a merchant.
    // But the easiest way as per the user's instructions "use the merchants examples which are already there being used":
    // if role is merchant, filter after generation or force generation to have their name.
    
    transactions.push({
      id: "TXN" + i,
      date: randomDate.toISOString().split("T")[0],
      merchant: transactionMerchant,
      gateway: gateways[Math.floor(Math.random() * gateways.length)],
      method: methods[Math.floor(Math.random() * methods.length)],
      amount: Math.floor(Math.random() * 5000) + 100,
      status,
    });
  }

  // Filter transactions for merchant
  if (user && user.role === "merchant") {
    // If their name matches one of the default merchants, show only those.
    if (merchants.includes(user.firstName)) {
      return transactions.filter(t => t.merchant === user.firstName);
    } else {
      // If none match, let's just show them the transactions for one of the merchants (e.g. Amazon)
      // to make sure the dashboard is not empty, representing "their" data from the examples.
      return transactions.filter(t => t.merchant === merchants[0]);
    }
  }

  return transactions;
};

router.get("/", authenticateToken, async (req, res) => {
  const transactions = generateTransactions(req.user);

  return res.json({
    transactions,
  });
});

module.exports = router;