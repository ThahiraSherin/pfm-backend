const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS,
  },
});

const sendOtpMail = async (email, otpCode, purpose = 'verification') => {
  const mailOptions = {
    from: `"FinanceApp" <${process.env.GMAIL_USER}>`,
    to: email,
    subject: 'Your OTP Code',
    text: `Your OTP code for ${purpose} is ${otpCode}. It will expire in 10 minutes.`,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { sendOtpMail };
