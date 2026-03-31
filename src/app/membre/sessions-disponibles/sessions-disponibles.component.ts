import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CoursService } from '@services/cours.service';
import { SessionCours } from '@models/cours.model';
import { ReservationService } from '@services/reservation.service';
import { AuthService } from '@services/auth.service';
import { CreateReservationDto, Reservation } from '@models/reservation.model';

@Component({
  selector: 'app-sessions-disponibles',
  templateUrl: './sessions-disponibles.component.html',
  styleUrls: ['./sessions-disponibles.component.css'],
})
export class SessionsDisponiblesComponent implements OnInit {
  sessions: SessionCours[] = [];
  loading = true;
  mesReservations: Reservation[] = [];
  reserving = false;
  toast: 'ok' | 'err' | null = null;
  toastMsg = '';
  search = '';

  constructor(
    private coursSvc: CoursService,
    private resaSvc: ReservationService,
    private authSvc: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.chargerToutesLesSessions();
    this.chargerMesReservations();
  }

  // sessions-disponibles.component.ts
// 1. Amélioration de la détection du statut
getStatutReservation(sessionId: number): string {
  const resa = this.mesReservations.find((r) => Number(r.sessionId) === Number(sessionId));
  if (!resa) return '';

  const statutRaw = resa.statut ? resa.statut.toLowerCase().trim() : '';
  
  // Debug pour voir ce que le serveur envoie exactement après le rejet
  console.log(`Session ${sessionId} - Statut Brut:`, statutRaw);

  if (statutRaw.includes('confirm') || statutRaw.includes('valid')) return 'confirmee';
  
  // On capture toutes les variantes de rejet/annulation
  if (statutRaw.includes('rejet') || 
      statutRaw.includes('refus') || 
      statutRaw.includes('reject') || 
      statutRaw.includes('annule')) {
    return 'rejetee';
  }
  
  return 'en_attente';
}


  chargerToutesLesSessions(): void {
    this.loading = true;
    this.coursSvc.getSessionsDisponibles().subscribe({
      next: (res) => {
        this.sessions = res;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.showToast('err', 'Impossible de charger les sessions');
      },
    });
  }

chargerMesReservations(): void {
  this.resaSvc.getMesReservations().subscribe({
    next: (resas) => {
      // ✅ On garde tout, y compris les statuts 'rejetee'
      this.mesReservations = resas; 
      this.cdr.detectChanges();
    },
    error: () => console.error('Erreur chargement réservations'),
  });
}
  estDejaReserve(sessionId: number): boolean {
    return this.mesReservations.some((r) => Number(r.sessionId) === Number(sessionId));
  }

  get sessionsFiltrees(): SessionCours[] {
    if (!this.search.trim()) return this.sessions;
    const s = this.search.toLowerCase();
    return this.sessions.filter(
      (sess) =>
        sess.coursNom.toLowerCase().includes(s) ||
        sess.coachNom.toLowerCase().includes(s) ||
        sess.coachPrenom.toLowerCase().includes(s)
    );
  }

  demanderReservation(session: SessionCours): void {
    const user = this.authSvc.getCurrentUser();
    if (!user) return;

    this.reserving = true;
    const dto: CreateReservationDto = { sessionId: session.id, membreId: user.userId };

    this.resaSvc.effectuer(dto).subscribe({
      next: (nouvelleResa: Reservation) => {
        this.reserving = false;
        if (!nouvelleResa.sessionId) nouvelleResa.sessionId = session.id;
        this.mesReservations = [...this.mesReservations, nouvelleResa];
        if (session.placesDisponibles > 0) session.placesDisponibles--;
        this.showToast('ok', ' Demande envoyée !');
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.reserving = false;
        const msg: string = err?.error?.message ?? '';

        if (msg.includes('inactif'))
            this.showToast('err', 'Ce cours est actuellement inactif');
        else if (msg.includes('indisponible'))
            this.showToast('err', 'Le coach de cette session est indisponible');
        else if (msg.includes('annulée') || msg.includes('annule'))
            this.showToast('err', 'Cette session a été annulée');
        else if (msg.includes('complète') || msg.includes('places'))
            this.showToast('err', 'Plus de places disponibles');
        else if (msg.includes('déjà'))
            this.showToast('err', 'Vous avez déjà réservé cette session');
        else
            this.showToast('err', msg || 'Erreur lors de la réservation');
      },
    });
  }

  annulerRapide(sessionId: number): void {
    const res = this.mesReservations.find((r) => Number(r.sessionId) === Number(sessionId));
    if (!res) return;

    const statut = this.getStatutReservation(sessionId);
    let msg = "Voulez-vous annuler votre demande ?";
    
    if (statut === 'confirmee') msg = "Votre place est confirmée. Se désister ?";
    if (statut === 'rejetee') msg = "Effacer cette notification de refus ?";

    if (confirm(msg)) {
      this.reserving = true;
      this.resaSvc.annulerReservation(res.id).subscribe({
        next: () => {
          this.reserving = false;
          this.showToast('ok', 'Action effectuée');
          this.mesReservations = this.mesReservations.filter(r => r.id !== res.id);
          
          // On ne rend une place que si c'était confirmé
          const session = this.sessions.find(s => s.id === sessionId);
          if (session && statut === 'confirmee') session.placesDisponibles++;

          this.cdr.detectChanges();
        },
        error: () => {
          this.reserving = false;
          this.showToast('err', "Erreur lors de l'annulation");
        }
      });
    }
  }

  private showToast(type: 'ok' | 'err', msg: string) {
    this.toast = type;
    this.toastMsg = msg;
    setTimeout(() => (this.toast = null), 4000);
  }
}