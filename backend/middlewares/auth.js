// Middleware JWT : vérifie le token et injecte req.user

const jwt = require('jsonwebtoken');

// Protection des routes authentifiées
const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token manquant' });
    }

    const token = authHeader.substring(7);

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = { id: decoded.id, username: decoded.username, email: decoded.email };
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError')
      return res.status(401).json({ error: 'Token invalide' });
    if (error.name === 'TokenExpiredError') return res.status(401).json({ error: 'Token expiré' });
    return res.status(500).json({ error: 'Erreur auth' });
  }
};

module.exports = authMiddleware;
