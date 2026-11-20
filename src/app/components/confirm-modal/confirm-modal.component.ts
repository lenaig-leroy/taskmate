// Modale de confirmation réutilisable

import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './confirm-modal.component.html',
  styleUrls: ['./confirm-modal.component.css'],
})
export class ConfirmModalComponent {
  /** Titre de la modale (ex: "Confirmer la suppression") */
  @Input() title = 'Confirmation';

  /** Message principal de confirmation (ex: "Êtes-vous sûr de vouloir supprimer cette tâche ?") */
  @Input() message = 'Êtes-vous sûr de vouloir continuer ?';

  /** Nom de l'élément concerné, affiché dans un bloc bleu clair (optionnel) */
  @Input() itemName?: string;

  /** Texte d'avertissement affiché sous le nom de l'élément */
  @Input() warningText = 'Cette action est irréversible.';

  /** Texte du bouton de confirmation (ex: "Supprimer", "Confirmer") */
  @Input() confirmText = 'Confirmer';

  /** Icône Font Awesome pour le bouton de confirmation (ex: "fa-trash", "fa-check") */
  @Input() confirmIcon = 'fa-check';

  /** Texte du bouton d'annulation */
  @Input() cancelText = 'Annuler';

  /** Si true, bouton de confirmation rouge (danger), sinon bleu */
  @Input() isDanger = false;

  /** Événement émis lors de la confirmation (click sur bouton confirmer) */
  @Output() confirm = new EventEmitter<void>();

  /** Événement émis lors de l'annulation (click sur bouton annuler, X, ou overlay) */
  @Output() cancel = new EventEmitter<void>();

  /**
   * Émet l'événement de confirmation
   * Appelé par le bouton de confirmation dans le template
   */
  onConfirm() {
    this.confirm.emit();
  }

  /**
   * Émet l'événement d'annulation
   * Appelé par le bouton annuler, le bouton X, ou le click sur l'overlay
   */
  onCancel() {
    this.cancel.emit();
  }
}
