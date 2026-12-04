// Lightweight in-memory limiter. On serverless deployments each instance has
// its own counter; use a shared store for cross-instance enforcement.
const buckets = new Map();
const rateLimiter = ({ windowMs = 60_000, max = 20 } = {}) => (req, res, next) => {
  const now = Date.now();
  const key = `${req.ip}:${req.baseUrl}${req.path}`;
  let bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) bucket = { count: 0, resetAt: now + windowMs };
  bucket.count += 1;
  buckets.set(key, bucket);
  if (bucket.count > max) return res.status(429).json({ message: 'Too many requests. Please try again shortly.' });
  next();
};
module.exports = rateLimiter;
