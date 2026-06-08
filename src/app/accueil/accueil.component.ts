import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';

import { CoursService }          from '../../services/cours.service';
import { PlanAbonnementService } from '../../services/plan-abonnement.service';
import { SalleInfoService }      from '../../services/salle-info.service';
import { CoachService }          from '../../services/coach.service';
import { AvisService }           from '../../services/avis.service';

import { PlanAbonnement }  from '../../models/plan-abonnement.model';
import {
  SalleInfoResponse,
  StatutSalleResponse,
  GroupeHoraire
} from '../../models/salle-info.model';
import { Coach }           from '../../models/coach.model';
import { AvisResponse, CreerAvisDto } from '../../models/avis.model';
import {Reservation } from '../../models/reservation.model';
import { SessionCours } from '../../models/cours.model';
// Adapte le chemin selon ton projet
import { AuthService } from '../../services/auth.service'; // ou ton service JWT

@Component({
  selector: 'app-accueil',
  templateUrl: './accueil.component.html',
  styleUrls: ['./accueil.component.css']
})
export class AccueilComponent implements OnInit, OnDestroy {

  private destroy$ = new Subject<void>();

  /* ── Auth ─────────────────────────────────────── */
  //isLoggedIn  = false;
  membrePrenom = '';
  //memberRole: string | null = null;
isLoggedIn = this.authService.isLoggedIn();
memberRole = this.authService.getRole() ?? '';
  /* ── Navbar ───────────────────────────────────── */
  isScrolled = false;
  menuOpen   = false;

  /* ── Cours ────────────────────────────────────── */
  cours:         any[] = [];
  coursAffiches: any[] = [];
  loadingCours   = true;
  sessions: SessionCours[] = [];
  mesReservations: Reservation[] = [];
  reserving = false;
  toast: 'ok' | 'err' | null = null;
  toastMsg = '';
  plansAffiches: PlanAbonnement[] = [];
genreOptions = [
  { label: 'Tous',    value: 'tous'   },
  { label: 'Mixte',   value: 'Mixte'  },
  { label: 'Hommes',  value: 'Homme'  },
  { label: 'Femmes',  value: 'Femme'  },
  { label: 'Enfants', value: 'Enfant' },
];
selectedGenre: string = 'tous';

  /* ── Plans ────────────────────────────────────── */
  plans:        PlanAbonnement[] = [];
  loadingPlans  = true;
  showTousPlans = false;
  private plansVisibles = 3;

  


  /* ── Salle ────────────────────────────────────── */
  salleInfo:     SalleInfoResponse | null = null;
  salleStatut:   StatutSalleResponse | null = null;
  groupesHoraires: GroupeHoraire[] = [];

  /* ── Coaches ──────────────────────────────────── */
  coaches:       Coach[] = [];
  loadingCoaches = true;
  showTousCoaches = false;

  /* ── Avis ─────────────────────────────────────── */
  avisVisibles:  AvisResponse[] = [];
  loadingAvis    = true;
  submittingAvis = false;
  avisSuccess    = false;
  avisError      = '';
  avisForm: CreerAvisDto & { nomAnonyme?: string } = {
    commentaire: '',
    note: 5
  };

  /* ── Stats hero ───────────────────────────────── */
  stats = [
    { value: '500+', label: 'Membres actifs'   },
    { value: '20+',  label: 'Cours par semaine' },
    { value: '8',    label: 'Coachs certifiés'  },
    { value: '3',    label: 'Espaces sportifs'  }
  ];

  currentYear = new Date().getFullYear();

  /* ── Emoji mapping ────────────────────────────── */
  private coursIcons: Record<string, string> = {
    musculation : '🏋️',
    cardio      : '🏃',
    fitness     : '💪',
    pilates     : '🧘',
    yoga        : '🌿',
    boxe        : '🥊',
    natation    : '🏊',
    cycling     : '🚴',
    zumba       : '💃',
    crossfit    : '⚡',
  };
showTousCours = false;
showScrollTop = false;


  constructor(
    private coursService:   CoursService,
    private planService:    PlanAbonnementService,
    private salleService:   SalleInfoService,
    private coachService:   CoachService,
    private avisService:    AvisService,
    private router:         Router,
    private authService:    AuthService   // adapte à ton service
  ) {}

  /* ════════════════════════════════════════════════
     LIFECYCLE
  ════════════════════════════════════════════════ */
  ngOnInit(): void {
    this.checkAuth();
    this.loadCours();
    this.loadPlans();
    this.loadSalleInfo();
    this.loadCoaches();
    this.loadAvis();

  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /* ════════════════════════════════════════════════
     SCROLL / NAVBAR
  ════════════════════════════════════════════════ */
  @HostListener('window:scroll')
  onScroll(): void {
    this.isScrolled = window.scrollY > 60;
    this.showScrollTop = window.scrollY > 400; 
  }

  scrollTo(id: string): void {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  scrollToTop(): void {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  /* ════════════════════════════════════════════════
     AUTH
  ════════════════════════════════════════════════ */
  private checkAuth(): void {
    // Adapte selon ton AuthService (isLoggedIn$, getToken, etc.)
   // this.isLoggedIn   = this.authService.isLoggedIn();
    this.membrePrenom = this.authService.getCurrentUser()?.prenom ?? '';
   // this.memberRole  = this.authService.getRole();
  }

  logout(): void {
    this.authService.logout();
    this.isLoggedIn = false;
    this.router.navigate(['/']);
  }

  /* ════════════════════════════════════════════════
     COURS
  ════════════════════════════════════════════════ */
private loadCours(): void {
  this.loadingCours = true;
  this.coursService.getSessionsDisponibles()
    .pipe(
      takeUntil(this.destroy$),
      finalize(() => this.loadingCours = false)
    )
    .subscribe({
      next: (sessions) => {
        const map = new Map<string, any>();
        sessions
          .filter(s => s.statut?.includes('Planifie'))
          .forEach(s => {
            if (!map.has(s.coursNom)) {
              map.set(s.coursNom, {
                id:             s.coursId,
                nom:            s.coursNom,
                genre:          s.coursId,
                coursGenre:     s.coursGenre,
                genreLabel:     s.coursGenreLabel,
                actif:          true,
                capaciteMax:    s.capaciteMax,
                jourSemaine:    s.jourSemaine,
                heureDebut:     s.heureDebut,    // ✅
                heureFin:       s.heureFin,      // ✅
                coachNomComplet: s.coachNomComplet, // ✅
              });
            }
          });
        this.cours         = Array.from(map.values());
        this.coursAffiches = [...this.cours];
      },
      error: () => {}
    });
}
allerAuxSessions(coursNom: string): void {
  this.router.navigate(['/membre/sessions-disponibles'], {
    queryParams: { cours: coursNom }
  });
}
filterGenre(genre: string): void {
  this.selectedGenre = genre;
  this.coursAffiches = genre === 'tous'
    ? [...this.cours]
    : this.cours.filter((c: any) => 
        c.coursGenre === genre || c.coursGenre === 'Mixte'
      );
}
getCoursIcon(nom: string): string {
  const key = nom.toLowerCase();
  for (const [k, v] of Object.entries(this.coursIcons)) {
    if (key.includes(k)) return v;
  }
  return '🏅';
}

  /* ════════════════════════════════════════════════
     PLANS
  ════════════════════════════════════════════════ */
  private loadPlans(): void {
    this.loadingPlans = true;
    this.planService.getAll(true)
      .pipe(takeUntil(this.destroy$), finalize(() => this.loadingPlans = false))
      .subscribe({
      next: data => {
        this.plans = data;
        this.plansAffiches = this.plans.slice(0, this.plansVisibles); // ← ajoute cette ligne
      },
        error: () => { this.loadingPlans = false; }
      });
  }
  voirPlusPlans(): void {
    this.plansVisibles += 3;
    this.plansAffiches = this.plans.slice(0, this.plansVisibles);
  }

  voirMoinsPlans(): void {
    this.plansVisibles = 3;
    this.plansAffiches = this.plans.slice(0, this.plansVisibles);
  }
  getPlanFeatures(plan: PlanAbonnement): string[] {
    if (!plan.description) return [];
    // Supporte description avec "\n" ou ";" comme séparateur
    return plan.description
      .split(/[\n;]/)
      .map(f => f.trim())
      .filter(f => f.length > 0);
  }

  choisirPlan(plan: PlanAbonnement): void {
    if (this.isLoggedIn) {
      this.router.navigate(['/membre/abonnement'], { queryParams: { planId: plan.id } });
    } else {
      this.router.navigate(['/auth/register'], { queryParams: { planId: plan.id } });
    }
  }

  /* ════════════════════════════════════════════════
     SALLE INFO
  ════════════════════════════════════════════════ */
  private loadSalleInfo(): void {
    this.salleService.getInfo()
      .pipe(takeUntil(this.destroy$))
      .subscribe({ next: data => {
        this.salleInfo      = data;
        this.groupesHoraires = this.grouperHoraires(data);
      }});

    this.salleService.getStatut()
      .pipe(takeUntil(this.destroy$))
      .subscribe({ next: s => this.salleStatut = s });
  }

  private readonly joursOrdre = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

  private grouperHoraires(info: SalleInfoResponse): GroupeHoraire[] {
    const map = new Map<string, string[]>();
    for (const h of info.horaires) {
      const key = h.estOuvert ? `${h.heureOuverture}-${h.heureFermeture}` : 'FERME';
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(this.normaliserJour(h.jour));
    }

    const groupes: GroupeHoraire[] = [];
    for (const [key, jours] of map.entries()) {
      const sorted = jours.slice().sort((a, b) => this.joursOrdre.indexOf(a) - this.joursOrdre.indexOf(b));
      const label = this.formaterJoursEnPlage(sorted);

      if (key === 'FERME') {
        groupes.push({ jours: sorted, label, heureOuverture: '', heureFermeture: '', estOuvert: false });
      } else {
        const [o, f] = key.split('-');
        groupes.push({ jours: sorted, label, heureOuverture: o, heureFermeture: f, estOuvert: true });
      }
    }
    return groupes;
  }

  private formaterJoursEnPlage(jours: string[]): string {
    if (!jours.length) return '';

    const ranges: string[] = [];
    let start = jours[0];
    let previous = jours[0];

    for (let i = 1; i < jours.length; i++) {
      const current = jours[i];
      if (this.indexJour(current) === this.indexJour(previous) + 1) {
        previous = current;
        continue;
      }

      ranges.push(start === previous ? start : `${start}..${previous}`);
      start = current;
      previous = current;
    }

    ranges.push(start === previous ? start : `${start}..${previous}`);
    return ranges.join(', ');
  }

  private indexJour(jour: string): number {
    return this.joursOrdre.indexOf(this.normaliserJour(jour));
  }

  private normaliserJour(jour: string): string {
    if (!jour) return '';
    const normalized = jour.trim().toLowerCase();
    switch (normalized) {
      case 'lundi': return 'Lundi';
      case 'mardi': return 'Mardi';
      case 'mercredi': return 'Mercredi';
      case 'jeudi': return 'Jeudi';
      case 'vendredi': return 'Vendredi';
      case 'samedi': return 'Samedi';
      case 'dimanche': return 'Dimanche';
      default: return jour;
    }
  }

  /* ════════════════════════════════════════════════
     COACHES
  ════════════════════════════════════════════════ */
  private loadCoaches(): void {
    this.loadingCoaches = true;
    this.coachService.getCoachs()
      .pipe(takeUntil(this.destroy$), finalize(() => this.loadingCoaches = false))
      .subscribe({
        next: data => { this.coaches = data.filter(c => c.disponible); },
        error: () => { this.loadingCoaches = false; }
      });
  }

  onImgError(event: Event): void {
    (event.target as HTMLImageElement).style.display = 'none';
  }

  /* ════════════════════════════════════════════════
     AVIS
  ════════════════════════════════════════════════ */
  private loadAvis(): void {
    this.loadingAvis = true;
    this.avisService.getVisibles()
      .pipe(takeUntil(this.destroy$), finalize(() => this.loadingAvis = false))
      .subscribe({ next: data => { this.avisVisibles = data; }});
  }

  getStars(note: number): boolean[] {
    return Array.from({ length: 5 }, (_, i) => i < note);
  }

  setNote(n: number): void {
    this.avisForm.note = n;
  }

  submitAvis(): void {
    if (!this.avisForm.commentaire.trim()) return;
    this.submittingAvis = true;
    this.avisSuccess    = false;
    this.avisError      = '';

    const obs = this.isLoggedIn
      ? this.avisService.creerMembre({ commentaire: this.avisForm.commentaire, note: this.avisForm.note })
      : this.avisService.creerAnonyme({
          commentaire: this.avisForm.commentaire,
          note: this.avisForm.note,
          nomAnonyme: this.avisForm.nomAnonyme || 'Anonyme'
        });

    obs.pipe(takeUntil(this.destroy$), finalize(() => this.submittingAvis = false))
      .subscribe({
        next: newAvis => {
          this.avisSuccess    = true;
          this.avisForm       = { commentaire: '', note: 5 };
          this.avisVisibles   = [newAvis, ...this.avisVisibles];
        },
        error: err => {
          this.avisError = err?.error?.message || 'Une erreur est survenue.';
        }
      });
  }
}