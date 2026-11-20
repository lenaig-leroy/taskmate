const { ERRORS } = require('../errors');

// Library errors that are the client's fault: [status, error code]
const KNOWN_ERRORS = {
  SequelizeValidationError: [400, ERRORS.INVALID_DATA],
  SequelizeUniqueConstraintError: [409, ERRORS.CONFLICT],
  SequelizeDatabaseError: [400, ERRORS.BAD_REQUEST], // e.g. /api/tasks/abc
  JsonWebTokenError: [401, ERRORS.TOKEN_INVALID],
  TokenExpiredError: [401, ERRORS.TOKEN_EXPIRED],
};

// Centralized error handling. With Express 5, errors thrown in async handlers land here too.
const errorHandler = (err, req, res, _next) => {
  const known = KNOWN_ERRORS[err.name];
  if (known) return res.status(known[0]).json({ error: known[1] });

  // Request body is not valid JSON (thrown by express.json())
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: ERRORS.INVALID_JSON });
  }

  // Expected errors thrown with httpError() (e.g. EMAIL_TAKEN)
  if (err.code && err.statusCode < 500) {
    return res.status(err.statusCode).json({ error: err.code });
  }

  // Unexpected error: details go to the server logs, never to the response
  console.error(err);
  res.status(500).json({ error: ERRORS.SERVER_ERROR });
};

const notFoundHandler = (req, res) => res.status(404).json({ error: ERRORS.ROUTE_NOT_FOUND });

module.exports = { errorHandler, notFoundHandler };
