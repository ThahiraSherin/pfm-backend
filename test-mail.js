require('dotenv').config();
const { sendOtpMail } = require('./utils/mailer');

sendOtpMail('your_email@gmail.com', 123456, 'Test')
  .then(() => console.log('Email sent'))
  .catch(console.error);
