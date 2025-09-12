//import express 
const express = require('express');
const { register, login, getMe, logout, verifyOtp , updateProfile } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { body } = require('express-validator');
const upload = require('../middleware/uploadMiddleware');

//create a router object
const router = express.Router();

//validation middleware for registration
const registrationValidation = [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').trim().isEmail().withMessage('Valid email is required'),
    body('password').trim().isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').optional().trim().isIn(['user', 'admin']).withMessage('Role must be either user or admin'),
    body('currency').trim().notEmpty().withMessage('Currency is required')
];

//login route validation
const loginValidation = [
    body('email').isEmail().withMessage('Please provide a valid email address'),
    body('password').notEmpty().withMessage(' Password is required')
]


router.post('/register', registrationValidation, register);
router.post('/login',loginValidation, login);
router.get('/me',protect, getMe);
router.put('/me', protect, updateProfile);
router.get('/logout', protect, logout);
router.post('/verify-otp', [
    body("email", "Please provide a valid email").isEmail(),
    body("otp", "OTP is required").not().isEmpty(),
], verifyOtp);
router.put("/profile", protect, upload.single("avatar"), updateProfile);
// routes/auth.js
router.post('/verify-otp', verifyOtp);

//export the router
module.exports = router;