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

  
get reservationsEnAttente() {
  return this.reservations.filter(r => 
    r.statut === StatutReservation.EnAttente
  );
}
chargerReservations(): void {
  this.loading = true;
  this.resaSvc.getAllReservations().subscribe({
    next: (data: Reservation[]) => {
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
  private supprimerLigneLocalement(id: number): void {
    this.reservations = this.reservations.filter((r) => r.id !== id);
  }

  confirmer(id: number): void {
    this.resaSvc.confirmerReservation(id).subscribe({
      next: () => {
        this.showToast('ok', 'Réservation confirmée.');

        const resa = this.reservations.find((r) => r.id === id);
        if (resa) {
          resa.statut = StatutReservation.Confirmee;
        }

        this.supprimerLigneLocalement(id);
      },
      error: () => this.showToast('err', 'Erreur lors de la confirmation'),
    });
  }
refuser(id: number): void {
  this.resaSvc.rejeterReservation(id).subscribe({
    next: () => {
      this.showToast('ok', 'Demande rejetée.');
      this.supprimerLigneLocalement(id);
    },
    error: (err) => {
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
