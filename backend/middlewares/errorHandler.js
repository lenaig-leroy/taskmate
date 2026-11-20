// Gestion centralisée des erreurs

// Middleware global de gestion des erreurs
const errorHandler = (err, req, res, _next) => {
  if (err.name === 'SequelizeValidationError')
    return res.status(400).json({ error: 'Données invalides' });

  if (err.name === 'SequelizeUniqueConstraintError')
    return res.status(409).json({ error: 'Ressource existante' });

  if (err.name === 'SequelizeDatabaseError') return res.status(400).json({ error: 'Erreur BDD' });

  if (err.name === 'JsonWebTokenError') return res.status(401).json({ error: 'Token invalide' });

  if (err.name === 'TokenExpiredError') return res.status(401).json({ error: 'Token expiré' });

  res.status(err.statusCode || 500).json({ error: err.message || 'Erreur serveur' });
};

// Middleware 404
const notFoundHandler = (req, res) => res.status(404).json({ error: 'Route non trouvée' });

module.exports = { errorHandler, notFoundHandler };
