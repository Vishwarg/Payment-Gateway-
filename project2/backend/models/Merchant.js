const mongoose = require("mongoose");

const MerchantSchema = new mongoose.Schema({

  firstName: String,
  lastName: String,
  email: {
    type: String,
    unique: true
  },
  phone: String,

  password: String,

  verified: {
    type: Boolean,
    default: false
  },

  verificationToken: String

});

module.exports = mongoose.model("Merchant", MerchantSchema);