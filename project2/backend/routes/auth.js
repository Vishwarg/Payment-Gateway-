const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");

const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");
const authenticateToken = require("../utils/authMiddleware");

const router = express.Router();
const mockAPIKeys = {};

/* ================= SIGNUP ================= */
router.post("/signup", async (req, res) => {
  try {
    const { firstName, lastName, email, phone } = req.body;

    let user = await User.findOne({ email });

    if (user) {
      if (!user.isVerified) {
        const link = `http://localhost:3000/set-password/${user.verifyToken}`;
        await sendEmail(email, "Verify your email", `<h2>Verify your email</h2><p>Click below:</p><a href="${link}">Verify Email</a>`);
        return res.json({ message: "Verification email resent" });
      }

      return res.status(400).json({ message: "User already exists. Please login." });
    }

    const token = uuidv4();

    user = new User({
      firstName,
      lastName,
      email,
      phone,
      verifyToken: token,
      isVerified: false,
      // Generate initial API credentials
      clientId: `cl_live_${uuidv4().replace(/-/g, "").substring(0, 16)}`,
      clientSecret: `cs_live_${uuidv4().replace(/-/g, "").substring(0, 24)}`
    });

    await user.save();
    
    const link = `http://localhost:3000/set-password/${token}`;
    await sendEmail(email, "Verify your email", `<h2>Verify your email</h2><p>Click below:</p><a href="${link}">Verify Email</a>`);

    res.json({ message: "Verification email sent" });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Signup error" });
  }
});

/* ================= SET PASSWORD ================= */
router.post("/set-password", async (req, res) => {
  try {
    const { token, password } = req.body;

    const user = await User.findOne({ verifyToken: token });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired link" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    user.password = hashedPassword;
    user.isVerified = true;
    user.verifyToken = null;

    await user.save();

    res.json({ message: "Password created successfully" });

  } catch (error) {
    res.status(500).json({ message: "Error creating password" });
  }
});

/* ================= LOGIN ================= */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Hardcoded merchant login check
    const merchantsArr = ["amazon", "flipkart", "myntra", "zomato"];
    const emailPrefix = email.split('@')[0].toLowerCase();
    
    if (merchantsArr.includes(emailPrefix) && email.toLowerCase().endsWith('@gmail.com') && password === "12345") {
      const merchantName = emailPrefix.charAt(0).toUpperCase() + emailPrefix.slice(1);
      
      const token = jwt.sign({ id: `mock_${merchantName}`, role: "merchant", firstName: merchantName }, "secretkey", { expiresIn: "1d" });
      
      return res.json({
        token,
        user: {
          id: `mock_${merchantName}`,
          name: merchantName,
          email: email,
          phone: "0000000000",
          twoFactorEnabled: false,
          role: "merchant"
        }
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    if (!user.isVerified || !user.password) {
      return res.status(400).json({ message: "Please verify email and set password first" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    // Check for 2FA
    if (user.twoFactorEnabled) {
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      user.otp = otp;
      user.otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
      await user.save();

      await sendEmail(
        user.email,
        "Your Login OTP",
        `<h2>Your OTP</h2><p>Your 6-digit verification code is: <strong>${otp}</strong></p><p>It will expire in 10 minutes.</p>`
      );

      return res.json({ requires2FA: true, message: "OTP sent to your email" });
    }

    const token = jwt.sign({ id: user._id, role: "admin", firstName: user.firstName }, "secretkey", { expiresIn: "1d" });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.firstName,
        email: user.email,
        phone: user.phone,
        twoFactorEnabled: user.twoFactorEnabled,
        role: "admin"
      }
    });

  } catch (error) {
    res.status(500).json({ message: "Login failed" });
  }
});

/* ================= VERIFY OTP ================= */
router.post("/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });

    if (!user || user.otp !== otp || user.otpExpires < Date.now()) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    // Clear OTP
    user.otp = null;
    user.otpExpires = null;
    await user.save();

    const token = jwt.sign({ id: user._id, role: "admin", firstName: user.firstName }, "secretkey", { expiresIn: "1d" });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.firstName,
        email: user.email,
        phone: user.phone,
        twoFactorEnabled: user.twoFactorEnabled,
        role: "admin"
      }
    });

  } catch (error) {
    res.status(500).json({ message: "Verification failed" });
  }
});

/* ================= CHANGE PASSWORD ================= */
router.post("/change-password", authenticateToken, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id);

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ message: "Password updated successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to change password" });
  }
});

/* ================= TOGGLE 2FA ================= */
router.post("/toggle-2fa", authenticateToken, async (req, res) => {
  try {
    const { enabled } = req.body;
    const user = await User.findById(req.user.id);

    user.twoFactorEnabled = enabled;
    await user.save();

    res.json({ message: `2FA ${enabled ? "enabled" : "disabled"} successfully`, twoFactorEnabled: enabled });
  } catch (error) {
    res.status(500).json({ message: "Failed to toggle 2FA" });
  }
});

/* ================= GET PROFILE ================= */
router.get("/profile", authenticateToken, async (req, res) => {
  try {
    if (String(req.user.id).startsWith("mock_")) {
      const merchantName = req.user.firstName;
      if (!mockAPIKeys[merchantName]) {
        mockAPIKeys[merchantName] = {
          clientId: `cl_live_${uuidv4().replace(/-/g, "").substring(0, 16)}`,
          clientSecret: `cs_live_${uuidv4().replace(/-/g, "").substring(0, 24)}`
        };
      }
      return res.json({
        firstName: merchantName,
        role: req.user.role,
        clientId: mockAPIKeys[merchantName].clientId,
        clientSecret: mockAPIKeys[merchantName].clientSecret
      });
    }

    const user = await User.findById(req.user.id).select("-password -otp -otpExpires");
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch profile" });
  }
});

/* ================= REGENERATE API KEYS ================= */
router.post("/regenerate-keys", authenticateToken, async (req, res) => {
  try {
    if (String(req.user.id).startsWith("mock_")) {
      const merchantName = req.user.firstName;
      mockAPIKeys[merchantName] = {
        clientId: `cl_live_${uuidv4().replace(/-/g, "").substring(0, 16)}`,
        clientSecret: `cs_live_${uuidv4().replace(/-/g, "").substring(0, 24)}`
      };
      return res.json(mockAPIKeys[merchantName]);
    }

    const user = await User.findById(req.user.id);
    user.clientId = `cl_live_${uuidv4().replace(/-/g, "").substring(0, 16)}`;
    user.clientSecret = `cs_live_${uuidv4().replace(/-/g, "").substring(0, 24)}`;
    await user.save();

    res.json({ clientId: user.clientId, clientSecret: user.clientSecret });
  } catch (error) {
    res.status(500).json({ message: "Failed to regenerate keys" });
  }
});

module.exports = router;