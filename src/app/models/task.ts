// Modèle de données Task
export interface Task {
  /** Identifiant unique de la tâche (généré par le backend) */
  id?: number;

  /** Identifiant de l'utilisateur propriétaire de la tâche */
  userId?: number;

  /** Titre de la tâche (obligatoire) */
  title: string;

  /** Description détaillée de la tâche (obligatoire) */
  description: string;

  /** Statut d'accomplissement : 'à faire' ou 'faite' (obligatoire) */
  status: 'à faire' | 'faite';

  /** Niveau de priorité : 'basse', 'moyenne' ou 'haute' (obligatoire) */
  priority: 'basse' | 'moyenne' | 'haute';

  /** Date d'échéance au format string YYYY-MM-DD (obligatoire) */
  dueDate: string;

  /** Date de création de la tâche (gérée automatiquement par Sequelize) */
  createdAt?: Date;

  /** Date de dernière modification (gérée automatiquement par Sequelize) */
  updatedAt?: Date;
}
