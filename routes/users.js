const express = require('express');
const router = express.Router();
const { register, login, getMe, updateProfile, requestPasswordReset, resetPassword } = require('../controllers/authController');
const { authMiddleware } = require('../middleware/authMiddleware');
const rateLimiter = require('../middleware/rateLimiter');

/**
 * @route   POST /api/users/register
 * @desc    Register a new user
 * @access  Public
 */
router.post('/register', rateLimiter({ windowMs: 15 * 60 * 1000, max: 5 }), register);

/**
 * @route   POST /api/users/login
 * @desc    Authenticate user & get token
 * @access  Public
 */
router.post('/login', rateLimiter({ windowMs: 15 * 60 * 1000, max: 10 }), login);
router.post('/forgot-password', rateLimiter({ windowMs: 15 * 60 * 1000, max: 5 }), requestPasswordReset);
router.post('/reset-password', rateLimiter({ windowMs: 15 * 60 * 1000, max: 10 }), resetPassword);

/**
 * @route   GET /api/users/me
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/me', authMiddleware, getMe);
router.put('/profile', authMiddleware, updateProfile);

module.exports = router;
