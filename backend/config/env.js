// Chargement et vérification des variables d'environnement.
// Tout fichier qui a besoin de process.env importe ce module : .env est chargé une seule fois.

// quiet : dotenv 17+ affiche sinon un message à chaque chargement
require('dotenv').config({ quiet: true });

// Vérification au démarrage du serveur :
// mieux vaut refuser de démarrer qu'échouer plus tard, à la première connexion
const REQUIRED_VARS = ['JWT_SECRET', 'DB_HOST', 'DB_NAME', 'DB_USER'];
const EXAMPLE_JWT_SECRET = 'votre_secret_jwt_super_secure_a_changer';
const MIN_JWT_SECRET_LENGTH = 32;

const checkEnv = () => {
  const missing = REQUIRED_VARS.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    console.error(`Variables d'environnement manquantes : ${missing.join(', ')}`);
    console.error('Copiez backend/.env.example vers backend/.env et renseignez-les.');
    process.exit(1);
  }

  const secret = process.env.JWT_SECRET;
  const isWeak = secret === EXAMPLE_JWT_SECRET || secret.length < MIN_JWT_SECRET_LENGTH;
  if (!isWeak) return;

  const reason =
    secret === EXAMPLE_JWT_SECRET
      ? "JWT_SECRET a encore sa valeur d'exemple"
      : `JWT_SECRET doit contenir au moins ${MIN_JWT_SECRET_LENGTH} caractères`;

  // En production, un secret faible permettrait de forger des tokens : on refuse de démarrer
  if (process.env.NODE_ENV === 'production') {
    console.error(`${reason}.`);
    process.exit(1);
  }
  console.warn(`Attention : ${reason} (toléré hors production).`);
};

module.exports = { checkEnv };
