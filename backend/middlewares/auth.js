const jwt = require('jsonwebtoken');
const { ERRORS } = require('../errors');

// Checks the JWT and exposes the authenticated user as req.user.
// An invalid or expired token makes jwt.verify throw: the error is handled by the errorHandler.
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: ERRORS.TOKEN_MISSING });
  }

  const decoded = jwt.verify(authHeader.slice('Bearer '.length), process.env.JWT_SECRET);
  req.user = { id: decoded.id, username: decoded.username, email: decoded.email };
  next();
};

module.exports = authMiddleware;
