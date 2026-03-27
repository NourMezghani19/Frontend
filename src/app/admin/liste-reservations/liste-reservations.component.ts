import { Component, OnInit } from '@angular/core';
import { ReservationService } from '@services/reservation.service';
import { Reservation, StatutReservation } from '@models/reservation.model';

@Component({
  selector: 'app-liste-reservations',
  templateUrl: './liste-reservations.component.html',
  styleUrls: ['./liste-reservations.component.css'],
})
export class ListeReservationsComponent implements OnInit {
  reservations: Reservation[] = [];
  loading = true;
  toast: 'ok' | 'err' | null = null;
  toastMsg = '';

  constructor(private resaSvc: ReservationService) {}

  ngOnInit(): void {
    this.chargerReservations();
  }

  // --- FILTRE DYNAMIQUE ---
  // Ce getter garantit que si un membre annule (statut passe à 'annulee'),
  // la ligne disparaît aussi de l'écran de l'admin au prochain refresh ou action.
get reservationsEnAttente() {
  // On filtre le tableau principal pour ne garder QUE les demandes vierges
  return this.reservations.filter(r => 
    // Si le statut est 'Confirmee', la ligne est rejetée par ce filtre
    r.statut === StatutReservation.EnAttente
  );
}
chargerReservations(): void {
  this.loading = true;
  this.resaSvc.getAllReservations().subscribe({
    next: (data: Reservation[]) => {
      // ✅ On ne stocke QUE ce qui est réellement "EnAttente" en base de données
      this.reservations = data.filter(r => 
        r.statut?.toLowerCase().trim() === 'enattente'
      );
      this.loading = false;
    },
    error: () => {
      this.showToast('err', "Erreur de chargement");
      this.loading = false;
    }
  });
}
  // Supprime la ligne de l'affichage après une action de l'admin
  private supprimerLigneLocalement(id: number): void {
    // On crée une nouvelle référence de tableau pour déclencher la détection de changement Angular
    this.reservations = this.reservations.filter((r) => r.id !== id);
  }

  confirmer(id: number): void {
    this.resaSvc.confirmerReservation(id).subscribe({
      next: () => {
        this.showToast('ok', 'Réservation confirmée.');

        // 1. On met à jour le statut dans la liste locale
        const resa = this.reservations.find((r) => r.id === id);
        if (resa) {
          resa.statut = StatutReservation.Confirmee;
        }

        // 2. On supprime de la vue locale (ton filtre getter fera le reste)
        this.supprimerLigneLocalement(id);
      },
      error: () => this.showToast('err', 'Erreur lors de la confirmation'),
    });
  }
  // Dans liste-reservations.component.ts
refuser(id: number): void {
  this.resaSvc.rejeterReservation(id).subscribe({
    next: () => {
      // ✅ Le serveur a bien mis à jour la base de données
      this.showToast('ok', 'Demande rejetée.');
      this.supprimerLigneLocalement(id);
    },
    error: (err) => {
      // ❌ La base de données n'a pas été modifiée
      console.error("Échec du rejet :", err);
      this.showToast('err', "Erreur : La base n'a pas été mise à jour.");
    }
  });
}

  private showToast(type: 'ok' | 'err', msg: string): void {
    this.toast = type;
    this.toastMsg = msg;
    setTimeout(() => (this.toast = null), 3000);
  }
}
