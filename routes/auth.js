const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const User = require("../models/user");
const { isTestMode, sendOTPEmail } = require("../utils/email");

function generateOTP() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function maskEmail(email) {
  const [local, domain] = email.split("@");
  if (!local || !domain) return email;
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}${"*".repeat(Math.max(local.length - visible.length, 1))}@${domain}`;
}

// Signup route
router.post("/signup", async (req, res) => {
  const { username, password, email } = req.body;

  if (!email || !isValidEmail(email)) {
    return res.status(400).send("A valid email address is required.");
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  try {
    const user = new User({
      username,
      password: hashedPassword,
      email: email.trim().toLowerCase()
    });
    await user.save();
    return res.redirect("/login.html");
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).send("Username or email is already registered.");
    }
    res.status(400).send("Signup failed. Please try again.");
  }
});

// Step 1: Initial Login - Generate and Send OTP
router.post("/login-request", async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await User.findOne({ username });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ success: false, message: "Invalid username or password" });
    }

    // Generate OTP
    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    // Save OTP to database
    user.otp = otp;
    user.otpExpiry = otpExpiry;
    await user.save();

    if (!user.email) {
      return res.status(400).json({
        success: false,
        message: "No email on this account. Please sign up again with your email address."
      });
    }

    const emailSent = await sendOTPEmail(user.email, otp, username);

    if (isTestMode) {
      console.log(`⏱️ OTP expires at: ${otpExpiry}\n`);
    } else if (!emailSent) {
      return res.status(500).json({
        success: false,
        message: "Could not send OTP email. Check server email settings and try again."
      });
    }

    res.json({
      success: true,
      message: isTestMode
        ? "OTP generated (check server console)"
        : `OTP sent to ${maskEmail(user.email)}`,
      userId: user._id,
      email: maskEmail(user.email)
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Step 2: Verify OTP and Login
router.post("/verify-otp", async (req, res) => {
  const { userId, otp } = req.body;

  try {
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Check if OTP matches and is not expired
    if (user.otp !== otp) {
      return res.status(401).json({ success: false, message: "Invalid OTP" });
    }

    if (new Date() > user.otpExpiry) {
      return res.status(401).json({ success: false, message: "OTP has expired" });
    }

    // Clear OTP after successful verification
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    // Create session
    req.session.user = {
      _id: user._id,
      username: user.username
    };

    res.json({ success: true, message: "Login successful", redirect: '/home_page.html' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Logout route
router.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ success: false, message: "Logout failed" });
    }
    res.clearCookie("connect.sid");
    res.json({ success: true, redirect: "/login.html" });
  });
});

// Legacy login route (for reference)
router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });

  if (user && await bcrypt.compare(password, user.password)) {
    req.session.user = {
      _id: user._id,
      username: user.username
    };
    return res.redirect('/home_page.html');
  } else {
    res.status(401).send("Invalid credentials");
  }
});

module.exports = router;
