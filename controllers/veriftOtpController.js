const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const OtpToken = require('../models/OtpToken');
const User = require('../models/User');

const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const otpRecord = await OtpToken.findOne({ email, purpose: 'register' }).sort({ createdAt: -1 });
    if (!otpRecord) return res.status(400).json({ success: false, message: 'OTP not found or expired' });

    if (otpRecord.expiresAt < new Date()) return res.status(400).json({ success: false, message: 'OTP expired' });

    const isValid = await bcrypt.compare(otp, otpRecord.codeHash);
    if (!isValid) {
      otpRecord.attempts += 1;
      await otpRecord.save();
      // Optional: block after 5 attempts
      if (otpRecord.attempts >= 5) {
        await OtpToken.deleteOne({ _id: otpRecord._id });
        return res.status(400).json({ success: false, message: 'OTP invalid. Max attempts reached.' });
      }
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }

    const user = await User.findOneAndUpdate({ email }, { emailVerified: true }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    await OtpToken.deleteOne({ _id: otpRecord._id });

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(200).json({ success: true, message: 'OTP verified successfully', token, user });
  } catch (error) {
    console.error('OTP verification error:', error);
    res.status(500).json({ success: false, message: 'Server error during OTP verification' });
  }
};

module.exports = { verifyOtp };
