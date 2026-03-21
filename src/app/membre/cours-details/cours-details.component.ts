import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CoursService } from '@services/cours.service';
import { ReservationService } from '@services/reservation.service';
import { AuthService } from '@services/auth.service';
import { SessionCours } from '@models/cours.model';
import { CreateReservationDto } from '@models/reservation.model';

@Component({
  selector: 'app-cours-details',
  templateUrl: './cours-details.component.html',
  styleUrls: ['./cours-details.component.css']
})
export class CoursDetailsComponent implements OnInit {

  sessions:        SessionCours[] = [];
  coursNom         = '';
  loading          = true;
  reserving        = false;
  showModal        = false;
  toast:           'ok' | 'err' | null = null;
  toastMsg         = '';
  selectedSession: SessionCours | null = null;

  private coursId!: number;

  constructor(
    private route:    ActivatedRoute,
    private coursSvc: CoursService,
    private resaSvc:  ReservationService,
    private authSvc:  AuthService
  ) {}

  ngOnInit(): void {
    this.coursId = +this.route.snapshot.paramMap.get('id')!;
    this.chargerCours();
    this.chargerSessions();
  }

  private chargerCours(): void {
    this.coursSvc.getCoursById(this.coursId).subscribe({
      next:  c  => this.coursNom = c.nom,
      error: () => this.coursNom = 'Détail du cours'
    });
  }

  private chargerSessions(): void {
    this.coursSvc.getSessionsByCours(this.coursId).subscribe({
      next: s => {
        this.sessions = s.filter(
          s => s.statut === 'Planifié' || s.statut === 'Planifie'
        );
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  ouvrirModal(session: SessionCours): void {
    this.selectedSession = session;  // ✅ assigner avant d'ouvrir
    this.showModal = true;
  }

  fermerModal(): void {
    this.showModal       = false;
    this.selectedSession = null;
  }

  reserver(): void {
    if (!this.selectedSession) return;

    const user = this.authSvc.getCurrentUser();
    if (!user) return;

    // ✅ Capturer l'id et les infos AVANT fermerModal()
    const sessionId      = this.selectedSession.id;
    const sessionRef     = this.selectedSession;

    this.reserving = true;
    this.fermerModal(); // fermer après avoir capturé

    const dto: CreateReservationDto = {
      sessionId: sessionId,
      membreId:  user.userId
    };

    this.resaSvc.effectuer(dto).subscribe({
      next: () => {
        // Décrémenter les places localement
        const s = this.sessions.find(s => s.id === sessionId);
        if (s) s.placesDisponibles--;

        this.reserving = false;
        this.showToast('ok', '✅ Réservation confirmée !');
      },
      error: e => {
        this.reserving = false;
        this.showToast('err', e.error?.message || '❌ Erreur lors de la réservation');
      }
    });
  }

  private showToast(type: 'ok' | 'err', msg: string): void {
    this.toast    = type;
    this.toastMsg = msg;
    setTimeout(() => this.toast = null, 3500);
  }

  placesLabel(places: number): string {
    if (places === 0) return 'Complet';
    if (places <= 3)  return `⚠️ ${places} place(s) restante(s)`;
    return `${places} places disponibles`;
  }

  placesClass(places: number): string {
    if (places === 0) return 'badge-full';
    if (places <= 3)  return 'badge-low';
    return 'badge-ok';
  }
}