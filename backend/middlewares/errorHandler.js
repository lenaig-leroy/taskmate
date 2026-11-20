// Centralized error handling. With Express 5, errors thrown in async handlers land here too.
const errorHandler = (err, req, res, _next) => {
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({ error: 'Données invalides' });
  }
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ error: 'Ressource existante' });
  }
  if (err.name === 'SequelizeDatabaseError') {
    return res.status(400).json({ error: 'Erreur BDD' });
  }
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'Token invalide' });
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'Token expiré' });
  }
  // Request body is not valid JSON (thrown by express.json())
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON invalide' });
  }

  // Expected errors (e.g. 409 thrown by a service): the message is meant for the client
  if (err.statusCode && err.statusCode < 500) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  // Unexpected error: details go to the server logs, never to the response
  console.error(err);
  res.status(500).json({ error: 'Erreur serveur' });
};

const notFoundHandler = (req, res) => res.status(404).json({ error: 'Route non trouvée' });

module.exports = { errorHandler, notFoundHandler };
