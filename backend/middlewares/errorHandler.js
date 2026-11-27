const { ERRORS } = require('../errors');

const KNOWN_ERRORS = {
  SequelizeValidationError: [400, ERRORS.INVALID_DATA],
  SequelizeUniqueConstraintError: [409, ERRORS.CONFLICT],
  SequelizeDatabaseError: [400, ERRORS.BAD_REQUEST],
  JsonWebTokenError: [401, ERRORS.TOKEN_INVALID],
  TokenExpiredError: [401, ERRORS.TOKEN_EXPIRED],
};

const errorHandler = (err, req, res, _next) => {
  const known = KNOWN_ERRORS[err.name];
  if (known) return res.status(known[0]).json({ error: known[1] });

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: ERRORS.INVALID_JSON });
  }

  if (err.code && err.statusCode < 500) {
    return res.status(err.statusCode).json({ error: err.code });
  }

  console.error(err);
  res.status(500).json({ error: ERRORS.SERVER_ERROR });
};

const notFoundHandler = (req, res) => res.status(404).json({ error: ERRORS.ROUTE_NOT_FOUND });

module.exports = { errorHandler, notFoundHandler };
