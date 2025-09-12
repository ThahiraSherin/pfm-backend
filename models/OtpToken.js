const mongoose = require("mongoose");

const otpTokenSchema = new mongoose.Schema({
   email: {
    type: String,
    required: true,
  },
  codeHash: {
    type: String,
    required: true,
  },
  purpose: {
    type: String,
    required: true,
  },
  attempts: {
    type: Number,
    default: 0,
  },
  expiresAt: {
    type: Date,
  },
}, { timestamps: true });

// Automatically remove expired tokens
otpTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("OtpToken", otpTokenSchema);
