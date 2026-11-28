// Loads .env once and checks the configuration when the server starts.

require('dotenv').config({ quiet: true }); // quiet: no log line every time .env is loaded

// The database is set either by one URL (hosted database, e.g. Neon) or by separate variables
const REQUIRED_VARS = process.env.DATABASE_URL
  ? ['JWT_SECRET']
  : ['JWT_SECRET', 'DB_HOST', 'DB_NAME', 'DB_USER'];
const EXAMPLE_JWT_SECRET = 'replace_with_a_long_random_secret'; // Value from .env.example
const MIN_JWT_SECRET_LENGTH = 32;

const checkEnv = () => {
  const missing = REQUIRED_VARS.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    console.error(`Missing environment variables: ${missing.join(', ')}`);
    console.error('Copy backend/.env.example to backend/.env and fill them in.');
    process.exit(1);
  }

  const secret = process.env.JWT_SECRET;
  const isWeak = secret === EXAMPLE_JWT_SECRET || secret.length < MIN_JWT_SECRET_LENGTH;
  if (!isWeak) return;

  const reason =
    secret === EXAMPLE_JWT_SECRET
      ? 'JWT_SECRET still has its example value'
      : `JWT_SECRET must be at least ${MIN_JWT_SECRET_LENGTH} characters long`;

  // In production, a weak secret would let anyone forge valid tokens
  if (process.env.NODE_ENV === 'production') {
    console.error(`${reason}.`);
    process.exit(1);
  }
  console.warn(`Warning: ${reason} (tolerated outside production).`);
};

module.exports = { checkEnv };
