const express = require('express');
const ContactMessage = require('../models/ContactMessage');
const Subscriber = require('../models/Subscriber');
const rateLimiter = require('../middleware/rateLimiter');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();
const contactLimiter = rateLimiter({ windowMs: 60 * 60 * 1000, max: 5 });
const newsletterLimiter = rateLimiter({ windowMs: 60 * 60 * 1000, max: 5 });

router.get('/messages', authMiddleware, adminMiddleware, async (req, res) => {
  try { res.json(await ContactMessage.find().sort({ createdAt: -1 }).lean()); }
  catch { res.status(500).json({ message: 'Messages could not be loaded.' }); }
});

router.patch('/messages/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    if (!['new', 'read'].includes(req.body.status)) return res.status(400).json({ message: 'Invalid message status.' });
    const message = await ContactMessage.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
    if (!message) return res.status(404).json({ message: 'Message not found.' });
    res.json(message);
  } catch { res.status(400).json({ message: 'Message could not be updated.' }); }
});

router.delete('/messages/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const message = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!message) return res.status(404).json({ message: 'Message not found.' });
    res.json({ message: 'Message deleted.' });
  } catch { res.status(400).json({ message: 'Message could not be deleted.' }); }
});

router.post('/message', contactLimiter, async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    const contact = await ContactMessage.create({ name, email, subject, message });
    res.status(201).json({ message: 'Your message has been received.', id: contact._id });
  } catch (error) {
    res.status(error.name === 'ValidationError' ? 400 : 500).json({ message: error.name === 'ValidationError' ? 'Please check the submitted fields.' : 'Message could not be sent.' });
  }
});

router.post('/newsletter', newsletterLimiter, async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: 'Enter a valid email address.' });
    await Subscriber.findOneAndUpdate({ email }, { $set: { status: 'subscribed' }, $setOnInsert: { email } }, { upsert: true, new: true, runValidators: true });
    res.status(200).json({ message: 'You are subscribed to the HealthCove newsletter.' });
  } catch (error) {
    res.status(500).json({ message: 'Subscription could not be saved.' });
  }
});

router.post('/newsletter/unsubscribe', newsletterLimiter, async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: 'Enter a valid email address.' });
    await Subscriber.findOneAndUpdate({ email }, { $set: { status: 'unsubscribed' } }, { runValidators: true });
    res.json({ message: 'If this address was subscribed, it has been unsubscribed.' });
  } catch { res.status(500).json({ message: 'Unsubscribe request could not be completed.' }); }
});

module.exports = router;
