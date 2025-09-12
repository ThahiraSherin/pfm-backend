const express = require('express');
const User = require('../models/User');
const { validationResult } = require('express-validator');
const { sendTokenResponse } = require('../utils/authutils');
const bcrypt = require('bcrypt');
// const crypto = require('crypto').promises;
const crypto = require('crypto');
const jwt  = require('jsonwebtoken');
const OtpToken = require('../models/OtpToken');
const { sendOtpMail } = require('../utils/mailer');

// ---------------- Update Profile ----------------
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id; // from authMiddleware
    const { name, email, currency } = req.body;

    // Only allow these fields
    const updates = {};
    if (name) updates.name = name;
    if (email) updates.email = email;
    if (currency) updates.currency = currency;

    // Handle avatar if uploaded
    if (req.file) {
      updates.avatar = `/uploads/${req.file.filename}`;
    }

    // If user tries to change email, check if already exists
    if (email) {
      const existingUser = await User.findOne({ email, _id: { $ne: userId } });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: "Email already in use"
        });
      }
    }

    const updatedUser = await User.findByIdAndUpdate(userId, updates, {
      new: true,
      runValidators: true, // apply schema validation
    }).select("-password");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.json({ success: true, user: updatedUser });
  } catch (error) {
    console.error("Profile Update error:", error);
    res.status(500).json({
      success: false,
      message: "Server error updating profile"
    });
  }
};

// ---------------- Register ----------------

async function hashPassword(password) {
  const salt = (await crypto.randomBytes(16)).toString('hex'); 
  let test = '';
  const derivedKey = await crypto.scrypt(password, salt, 64, (err, der) => { test = der.toString(); });
  return salt + ':' + test.toString('hex');
}

async function verifyPassword(storedHash, passwordAttempt) {
  const [salt, key] = storedHash.split(':');
  let test = '';
  const derivedKey = await crypto.scrypt(passwordAttempt, salt, 64, (err, der) => { test = der.toString(); });
  console.log(test.toString('hex'), key, salt);
  return storedHash === salt;
}

const register = async (req, res) => {
  try {
    const { name, email, password, currency } = req.body;

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    if (!name || !email || !password || !currency) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    if (password.length < 8) {
      return res.status(400).json({ success: false, message: "Password must be at least 8 characters" });
    }

    // const hashedPassword = await bcrypt.hash(password.trim(), 10);
    const hashedPassword = await hashPassword(password);
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const codeHash = await bcrypt.hash(otpCode, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword,
      currency,
      emailVerified: false,
    });
    await user.save();

    await OtpToken.create({
      email,
      codeHash,
      purpose: 'register',
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    await sendOtpMail(email, otpCode, 'registration');

    return res.status(201).json({
      success: true,
      message: 'User registered. Please verify OTP sent to your email.',
      userId: user._id,
    });

  } catch (error) {
    console.error('Register Error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration',
      error: error.message,
     });
  }
};


// ---------------- Verify OTP ----------------
const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const otpRecord = await OtpToken.findOne({ email, purpose: 'register' }).sort({ createdAt: -1 });
    if (!otpRecord) {
      return res.status(400).json({ success: false, message: 'OTP not found or expired' });
    }

    if (otpRecord.expiresAt < new Date()) {
      await OtpToken.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({ success: false, message: 'OTP expired' });
    }

    if (otpRecord.attempts >= 5) {
      return res.status(429).json({ success: false, message: 'Too many attempts, try again later' });
    }

    const isValid = await bcrypt.compare(otp, otpRecord.codeHash);
    if (!isValid) {
      otpRecord.attempts += 1;
      await otpRecord.save();
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }

    const user = await User.findOneAndUpdate({ email }, { emailVerified: true }, { new: true });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    await OtpToken.deleteOne({ _id: otpRecord._id });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        currency: user.currency,
      },
    });

  } catch (error) {
    console.error('OTP verification Error:', error);
    res.status(500).json({ success: false, message: 'Server error during OTP verification' });
  }
};

// ---------------- Login ----------------
const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    let { email, password } = req.body;

    // Convert email to lowercase to avoid case sensitivity issues
    email = email.trim().toLowerCase();

    console.log("Login attempt with email:", email);
    console.log("Password entered:", password);

    const user = await User.findOne({ email }).select('+password');
    console.log("Found user:", user);

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (!user.emailVerified) {
      return res.status(403).json({ success: false, message: 'Please verify your email first' });
    }

    // const isMatch = await bcrypt.compare(password.trim(), user.password);
    // const isMatch2 = await bcrypt.compareSync(password.trim(), user.password);
    const isMatch = await verifyPassword(user.password, password.trim());
    console.log("Password match:", user.password, password, isMatch);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    user.lastLogin = new Date();
    await user.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1h" });

    console.log("Login successful for:", email);

    return res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        currency: user.currency,
      }
    });

  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
};


// ---------------- Get Profile ----------------
const getMe = async (req, res) => {
  try {
    console.log("GetMe for user:", req.user);
    const user = await User.findById(req.user._id).select('-password -__v');
    res.status(200).json({ success: true, user });
  } catch (error) {
    console.error('Me Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error while fetching user data' });
  }
};

// ---------------- Logout ----------------
const logout = async (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });
  sessionStorage.clear();
  localStorage.clear();
  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
};

module.exports = {
  register,
  login,
  getMe,
  logout,
  verifyOtp,
  updateProfile
};
