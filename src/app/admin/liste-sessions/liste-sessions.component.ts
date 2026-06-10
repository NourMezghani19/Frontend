import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CoursService } from '../../../services/cours.service';
import { AuthService } from '../../../services/auth.service';
import { SessionCours } from '../../../models/cours.model';

@Component({
  selector:    'app-liste-sessions',
  templateUrl: './liste-sessions.component.html',
  styleUrls:   ['./liste-sessions.component.css']
})
export class ListeSessionsComponent implements OnInit {

  sessions:  SessionCours[] = [];
  loading    = true;
  coursId!:  number;
  nomCours   = '';
  toast:     'ok' | 'err' | null = null;
  toastMsg   = '';
jours = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  modifId:      number | null = null;
  nouveauJour = '';    
  nouvelleHeure = '';  

  constructor(
    private route:    ActivatedRoute,
    private router:   Router,
    private svc:      CoursService,
    private authSvc:  AuthService
  ) {}

  get isSuperAdmin(): boolean {
    const user = this.authSvc.getCurrentUser();
    return user?.role === 'SuperAdministrateur';
  }

  get sessionsActives(): number {
    return this.sessions.filter(s => s.statut === 'Planifie').length;
  }

ngOnInit(): void {
  this.route.paramMap.subscribe(p => {

    const id = p.get('coursId') ?? p.get('id');

    if (id) {
      this.coursId = +id;
      this.chargerNom();
      this.charger();
    } else {
      this.loading = false;
    }
  });
}
  chargerNom(): void {
    this.svc.getCoursById(this.coursId).subscribe({
      next:  c  => this.nomCours = c.nom,
      error: () => this.nomCours = 'Sessions'
    });
  }

  charger(): void {
  this.loading = true;
  this.svc.getSessionsByCours(this.coursId).subscribe({
    next: r => {
      this.sessions = r;
      this.loading  = false;
    },
    error: e => {
      this.loading  = false;  
      console.error('Erreur sessions:', e);
      this.showToast('err', e.error?.message || 'Erreur chargement');
    }
  });
}
  annuler(id: number): void {
    if (!confirm('Annuler cette session ?')) return;
    this.svc.annulerSession(id).subscribe({
      next: () => {
        const s = this.sessions.find(x => x.id === id);
        if (s) s.statut = 'Annule';
        this.showToast('ok', 'Session annulée');
      },
      error: e => this.showToast('err',
        e.error?.message || 'Erreur')
    });
  }

 ouvrirModif(id: number): void {
    this.modifId      = id;
    this.nouveauJour  = '';
    this.nouvelleHeure = '';
  }

  fermerModif(): void {
    this.modifId      = null;
    this.nouveauJour  = '';
    this.nouvelleHeure = '';
  }

 confirmerModif(): void {
    if (!this.modifId || !this.nouveauJour || !this.nouvelleHeure) return;
    
    this.svc.modifierHoraire(this.modifId, {
      nouveauJour: this.nouveauJour,
nouvelleHeureDebut: this.nouvelleHeure
    }).subscribe({
      next: () => {
        this.fermerModif();
        this.charger(); 
        this.showToast('ok', 'Horaire modifié');
      },
      error: e => this.showToast('err', e.error?.message || 'Erreur')
    });
  }

  planifier(): void {
    if (this.isSuperAdmin) {
      this.router.navigate(['/superadmin/sessions/planifier']);
    }
  }

  statusClass(s: string): string {
    switch (s) {
      case 'Planifie': return 'badge-green';
      case 'Annule':   return 'badge-red';
      case 'Termine':  return 'badge-gray';
      default:         return 'badge-gray';
    }
  }

  statusLabel(s: string): string {
    switch (s) {
      case 'Planifie': return 'Planifiée';
      case 'Annule':   return 'Annulée';
      case 'Termine':  return 'Terminée';
      default:         return s;
    }
  }

  private showToast(t: 'ok' | 'err', msg: string): void {
    this.toast    = t;
    this.toastMsg = msg;
    setTimeout(() => this.toast = null, 3500);
  }
}