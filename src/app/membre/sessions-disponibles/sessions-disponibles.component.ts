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
  resaAAnnuler: Reservation | null = null;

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


getStatutReservation(sessionId: number): string {
  const resa = this.mesReservations.find(
    (r) => Number(r.sessionId) === Number(sessionId)
  );
  if (!resa) return '';

  const statutRaw = resa.statut ? resa.statut.toLowerCase().trim() : '';

  if (statutRaw === 'confirmee') return 'confirmee';
  if (statutRaw === 'rejetee') return 'rejetee';
  if (statutRaw === 'annulee') return 'annulee'; // annulation membre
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
      this.mesReservations = resas; 
      this.cdr.detectChanges();
    },
    error: () => console.error('Erreur chargement réservations'),
  });
}
 
  estDejaReserve(sessionId: number): boolean {
    return this.mesReservations.some(
      (r) => Number(r.sessionId) === Number(sessionId) 
          && r.statut?.toLowerCase() !== 'annulee'
          && r.statut?.toLowerCase() !== 'rejetee'
          && r.statut?.toLowerCase() !== 'terminee'
    );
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
       // this.mesReservations = [...this.mesReservations, nouvelleResa];
       this.mesReservations = [
          ...this.mesReservations.filter(
            (r) => Number(r.sessionId) !== Number(session.id)
          ),
          nouvelleResa
        ]; 
       this.chargerMesReservations();  
        this.chargerToutesLesSessions()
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


 /*annulerRapide(sessionId: number): void {
  const res = this.mesReservations.find(
    (r) => Number(r.sessionId) === Number(sessionId)
  );
  
  if (!res) {
    this.showToast('err', 'Réservation introuvable');
    return;
  }

  const statut = this.getStatutReservation(sessionId);
  let msg = "Voulez-vous annuler votre demande ?";
  
  if (statut === 'confirmee') msg = "Votre place est confirmée. Se désister ?";
  if (statut === 'rejetee') msg = "Effacer cette notification de refus ?";

  if (confirm(msg)) {
    this.reserving = true;
    this.resaSvc.annulerReservation(res.id).subscribe({
      next: () => {
        this.reserving = false;
        
        const successMsg = statut === 'rejetee' 
          ? 'Notification supprimée' 
          : 'Réservation annulée';
        this.showToast('ok', successMsg);
      
        this.chargerMesReservations();      
        this.chargerToutesLesSessions();   

        this.cdr.detectChanges();

      },
     
    error: (err: any) => {
  this.reserving = false;

  const errMsg: string = err?.error?.message ?? '';

  if (errMsg.includes('Déjà annulée') || err.status === 404) {
    this.chargerMesReservations();
    this.chargerToutesLesSessions();

    this.showToast('ok', 'Déjà annulée');
  } else {
    this.showToast('err', errMsg || "Erreur lors de l'annulation");
  }
}
    });
  }
}
*/
ouvrirModalAnnulation(sessionId: number): void {
  const res = this.mesReservations.find(
    (r) => Number(r.sessionId) === Number(sessionId)
  );
  if (!res) {
    this.showToast('err', 'Réservation introuvable');
    return;
  }
  this.resaAAnnuler = res;
}

fermerModal(): void {
  this.resaAAnnuler = null;
}

confirmerAnnulation(): void {
  if (!this.resaAAnnuler) return;
  this.reserving = true;
  this.resaSvc.annulerReservation(this.resaAAnnuler.id).subscribe({
    next: () => {
      this.reserving = false;
      this.showToast('ok', 'Réservation annulée');
      this.fermerModal();
      this.chargerMesReservations();
      this.chargerToutesLesSessions();
      this.cdr.detectChanges();
    },
    error: (err: any) => {
      this.reserving = false;
      const errMsg = err?.error?.message ?? '';
      if (errMsg.includes('Déjà annulée') || err.status === 404) {
        this.chargerMesReservations();
        this.chargerToutesLesSessions();
        this.showToast('ok', 'Déjà annulée');
      } else {
        this.showToast('err', errMsg || "Erreur lors de l'annulation");
      }
      this.fermerModal();
    }
  });
}

getSessionName(id: number | undefined): string {
  const s = this.sessions.find((x) => x.id === id);
  return s ? s.coursNom : '';
}
// access de reprendre le reservation au cas de refus par admin
reessayerReservation(session: SessionCours): void {
  const resaRejetee = this.mesReservations.find(
    (r) => Number(r.sessionId) === Number(session.id)
  );

  if (!resaRejetee) return;

  this.resaSvc.annulerReservation(resaRejetee.id).subscribe({
    next: () => {
      this.chargerMesReservations();
      this.chargerToutesLesSessions();
      this.cdr.detectChanges();
    },
    error: () => {
      this.showToast('err', 'Erreur, réessaye plus tard');
    }
  });
}
  private showToast(type: 'ok' | 'err', msg: string) {
    this.toast = type;
    this.toastMsg = msg;
    setTimeout(() => (this.toast = null), 4000);
  }
}