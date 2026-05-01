const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true
    },
    lastName: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true
    },
    phone: {
      type: String,
      required: true,
      trim: true
    },
    password: {
      type: String,
      default: null
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    verifyToken: {
      type: String,
      default: null
    },
    twoFactorEnabled: {
      type: Boolean,
      default: false
    },
    otp: {
      type: String,
      default: null
    },
    otpExpires: {
      type: Date,
      default: null
    },
    clientId: {
      type: String,
      default: null
    },
    clientSecret: {
      type: String,
      default: null
    },
    businessEntityType: { type: String, default: "Private Limited" },
    businessIndustry: { type: String, default: "Financial Services" },
    businessPAN: { type: String, default: "ABCDE1234F" },
    designation: { type: String, default: "Director" },
    businessID: { type: String, default: "BIZ-89012" },
    registeredNumber: { type: String, default: "U74999MH2021PTC123456" },
    turnover: { type: String, default: "₹50,000,000" },
    role: {
      type: String,
      enum: ["admin", "merchant"],
      default: "merchant"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);