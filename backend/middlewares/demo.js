// Protections of the online demo (DEMO_MODE=true): visitors share the demo account,
// so they can't sign up, rename it or change its password.

const { rateLimit } = require('express-rate-limit');
const { ERRORS } = require('../errors');

const isDemo = () => process.env.DEMO_MODE === 'true';

// Blocks the route in the demo, with the given error code
const blockedInDemo = (code) => (req, res, next) =>
  isDemo() ? res.status(403).json({ error: code }) : next();

// Against password guessing: 10 attempts per IP address every 15 minutes, in production only
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skip: () => process.env.NODE_ENV !== 'production',
  handler: (req, res) => res.status(429).json({ error: ERRORS.TOO_MANY_ATTEMPTS }),
});

module.exports = { isDemo, blockedInDemo, loginLimiter };
