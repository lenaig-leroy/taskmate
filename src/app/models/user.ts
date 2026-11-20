// Modèle de données User
export interface User {
  /** Identifiant unique de l'utilisateur (généré par le backend) */
  id?: number;

  /** Nom d'utilisateur unique (obligatoire) */
  username: string;

  /** Adresse email unique (obligatoire, utilisée pour la connexion) */
  email: string;

  /** Mot de passe haché (optionnel, utilisé uniquement lors de l'inscription ou modification) */
  password?: string;

  /** Date de création du compte (gérée automatiquement par Sequelize) */
  createdAt?: Date;

  /** Date de dernière modification (gérée automatiquement par Sequelize) */
  updatedAt?: Date;
}
