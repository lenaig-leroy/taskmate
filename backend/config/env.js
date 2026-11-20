// Loads .env once (every module that needs process.env requires this file)
// and checks the configuration when the server starts.

// quiet: since v17, dotenv logs a message every time it loads
require('dotenv').config({ quiet: true });

const REQUIRED_VARS = ['JWT_SECRET', 'DB_HOST', 'DB_NAME', 'DB_USER'];
const EXAMPLE_JWT_SECRET = 'replace_with_a_long_random_secret'; // Placeholder from .env.example
const MIN_JWT_SECRET_LENGTH = 32;

// Better to refuse to start than to fail later, on the first login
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

  // In production, a weak secret would allow forged tokens
  if (process.env.NODE_ENV === 'production') {
    console.error(`${reason}.`);
    process.exit(1);
  }
  console.warn(`Warning: ${reason} (tolerated outside production).`);
};

module.exports = { checkEnv };
