const mongoose = require("mongoose");

const VerificationSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  email: String,
  phone: String,
  token: String,
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 600
  }
});

module.exports = mongoose.model("Verification", VerificationSchema);