import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { CoursService } from '../../../services/cours.service';
//import { ReservationService } from '../../../services/reservation.service';
import { SessionCours } from '../../../models/cours.model';

@Component({
  selector:    'app-sessions-disponibles',
  templateUrl: './sessions-disponibles.component.html',
  styleUrls:   ['./sessions-disponibles.component.css']
})
export class SessionsDisponiblesComponent implements OnInit {

  sessions:   SessionCours[] = [];
  loading     = true;
  reserving:  number | null  = null;
  toast:      'ok' | 'err' | null = null;
  toastMsg    = '';
  search      = '';

  constructor(
    private coursSvc: CoursService,
    //private resaSvc:  ReservationService
  ) {}

  ngOnInit(): void { 
    this.charger(); 
  }

  charger(): void {
    this.loading = true;
    // Le backend filtre automatiquement selon le genre de l'utilisateur (via le token JWT)
    this.coursSvc.getSessionsDisponibles().subscribe({
      next:  (data: SessionCours[]) => { 
        this.sessions = data; 
        this.loading = false; 
      },
      error: () => { 
        this.loading = false;
        this.showToast('err', 'Impossible de charger le planning');
      }
    });
  }

  // Getter pour filtrer la liste affichée
  get sessionsFiltrees(): SessionCours[] {
    if (!this.search.trim()) return this.sessions;
    
    const query = this.search.toLowerCase();
    return this.sessions.filter(s =>
      s.coursNom.toLowerCase().includes(query) ||
      s.coachNomComplet.toLowerCase().includes(query)
    );
  }

  reserver(session: SessionCours): void {
    // Sécurité supplémentaire
    if (session.placesDisponibles <= 0 || this.reserving !== null) return;

    const dateStr = new Date(session.dateHeure).toLocaleDateString('fr-FR', {
      weekday: 'long', 
      day: 'numeric', 
      month: 'long'
    });

    if (!confirm(`Confirmer la réservation pour le cours de ${session.coursNom} (${dateStr}) ?`)) {
      return;
    }

    this.reserving = session.id;
    
    // On suppose que l'API attend un objet { sessionId: number }
    /*this.resaSvc.reserver({ sessionId: session.id }).subscribe({
      next: () => {
        // Mise à jour locale immédiate pour le retour visuel
        session.placesDisponibles--;
        this.reserving = null;
        this.showToast('ok', `Réservation validée ! À bientôt pour votre séance de ${session.coursNom}.`);
      },
      error: (e: HttpErrorResponse) => {
        this.reserving = null;
        const msg = e.error?.message || 'Une erreur est survenue lors de la réservation.';
        this.showToast('err', msg);
      }
    });*/
  }

  // Helpers pour le template
  genreBadgeClass(g: any): string {
    if (g === 1 || g === 'Homme') return 'genre-h';
    if (g === 2 || g === 'Femme') return 'genre-f';
    return 'genre-m';
  }

  placesClass(n: number): string {
    if (n === 0) return 'places-zero';
    if (n <= 3) return 'places-low';
    return 'places-ok';
  }

  private showToast(t: 'ok'|'err', msg: string): void {
    this.toast    = t;
    this.toastMsg = msg;
    setTimeout(() => this.toast = null, 4000);
  }
}