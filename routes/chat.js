const express = require('express');
const { chat, mealPlan } = require('../controllers/chatController');
const rateLimiter = require('../middleware/rateLimiter');

const router = express.Router();
router.post('/', rateLimiter({ windowMs: 60_000, max: 12 }), chat);
router.post('/meal-plan', rateLimiter({ windowMs: 60_000, max: 4 }), mealPlan);
module.exports = router;
