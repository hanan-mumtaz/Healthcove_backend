const User = require('../models/User');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const sendPasswordResetEmail = async (email, resetUrl) => {
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) throw new Error('Password reset email is not configured. Set RESEND_API_KEY and EMAIL_FROM.');
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [email], subject: 'Reset your HealthCove password', html: `<p>We received a request to reset your HealthCove password.</p><p><a href="${resetUrl}">Reset password</a></p><p>This link expires in 30 minutes. If you did not request this, ignore this email.</p>` }),
  });
  if (!response.ok) throw new Error(`Reset email provider returned ${response.status}`);
};

exports.requestPasswordReset = async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: 'Enter a valid email address.' });
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM || !(process.env.FRONTEND_URL || process.env.CLIENT_URL)) {
    return res.status(503).json({ message: 'Password reset is temporarily unavailable. Please try again later.' });
  }
  try {
    const user = await User.findOne({ email });
    // Same response for unknown addresses and OAuth-only accounts prevents account discovery.
    if (!user || !user.password) return res.json({ message: 'If the account can reset by email, a reset link will be sent shortly.' });
    const rawToken = crypto.randomBytes(32).toString('hex');
    user.passwordResetTokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();
    const origin = process.env.FRONTEND_URL || process.env.CLIENT_URL;
    if (!origin) throw new Error('FRONTEND_URL is not configured');
    const resetUrl = `${origin.replace(/\/$/, '')}/#/reset-password?token=${rawToken}`;
    await sendPasswordResetEmail(email, resetUrl);
    res.json({ message: 'If the account can reset by email, a reset link will be sent shortly.' });
  } catch (error) {
    console.error('Password reset request failed:', error.message);
    res.json({ message: 'If the account can reset by email, a reset link will be sent shortly.' });
  }
};

exports.resetPassword = async (req, res) => {
  const { token, password } = req.body;
  if (typeof token !== 'string' || typeof password !== 'string' || password.length < 8 || password.length > 128) {
    return res.status(400).json({ message: 'Use a valid reset link and a password between 8 and 128 characters.' });
  }
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  try {
    const user = await User.findOne({ passwordResetTokenHash: tokenHash, passwordResetExpires: { $gt: new Date() } }).select('+passwordResetTokenHash +passwordResetExpires');
    if (!user) return res.status(400).json({ message: 'This reset link is invalid or expired. Request a new one.' });
    user.password = password;
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpires = undefined;
    await user.save();
    res.json({ message: 'Password updated. You can now sign in.' });
  } catch (error) { res.status(400).json({ message: 'Password could not be updated.' }); }
};

// ✅ Standardized Token Generator
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// 1. Manual Register
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'User already exists' });

    user = new User({ name, email, password });
    await user.save();

    const token = generateToken(user._id, user.role);
    res.status(201).json({ token, user: { id: user._id, name, email, role: user.role } });
  } catch (error) {
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// 2. Manual Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user._id, user.role);
    // ✅ Include name/picture in response so login feels instant
    res.json({ 
      token, 
      user: { 
        id: user._id, 
        name: user.name, 
        email, 
        role: user.role,
        picture: user.picture 
      } 
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during login' });
  }
};

// 3. Google OAuth Callback
exports.googleCallback = (req, res) => {
  try {
    if (!req.user) {
      return res.redirect(`${process.env.FRONTEND_URL || process.env.CLIENT_URL}/#/signin?error=no_user`);
    }

    // Passport might nest the object differently; this check keeps it safe
    const userObj = req.user.user ? req.user.user : req.user;
    
    // Create token with ID and Role
    const token = generateToken(userObj._id, userObj.role);

    // ✅ Redirect to the #/auth-success route for HashRouter compatibility
    res.redirect(`${process.env.FRONTEND_URL || process.env.CLIENT_URL}/#/auth-success?token=${token}`);
  } catch (error) {
    console.error("Google Callback Error:", error);
    res.redirect(`${process.env.FRONTEND_URL || process.env.CLIENT_URL}/#/signin?error=server_error`);
  }
};

// 4. Get Current User (The "Sync" Route)
exports.getMe = async (req, res) => {
  try {
    // req.user.id is added by your authMiddleware (protect)
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: "User not found" });
    
    res.json({ ...user.toObject(), id: user._id.toString() });
  } catch (error) {
    res.status(500).json({ message: "Server Error fetching profile" });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const updates = {};
    if (typeof req.body.name === 'string') updates.name = req.body.name.trim();
    if (typeof req.body.bio === 'string') updates.bio = req.body.bio.trim();
    if (typeof req.body.picture === 'string') {
      const picture = req.body.picture;
      if (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(picture) || picture.length > 2_800_000) {
        return res.status(400).json({ message: 'Choose a PNG, JPEG, or WebP image under 2 MB.' });
      }
      updates.picture = picture;
    }
    const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ ...user.toObject(), id: user._id.toString() });
  } catch (error) {
    res.status(400).json({ message: 'Profile update failed', error: error.message });
  }
};

// 5. Logout
exports.logout = async (req, res) => {
  res.json({ message: "Logged out successfully" });
};
