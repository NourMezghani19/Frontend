import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { CoursService } from '../../../../services/cours.service';
import { Cours } from '../../../../models/cours.model';
import { Coach } from '@models/coach.model';
import { CoachService } from '@services/coach.service';

@Component({
  selector:    'app-liste-cours',
  templateUrl: './liste-cours.component.html',
  styleUrls:   ['./liste-cours.component.css']
})
export class ListeCoursComponentsuper implements OnInit {

  cours:       Cours[] = [];
  loading      = true;
  search       = '';
  filtreGenre: number | '' = '';
  toast:       'ok' | 'err' | null = null;
  toastMsg     = '';
  coursASuppr: Cours | null = null;
  togglingId: number | null = null;

  // ── Résumé modal ──────────────────────────────────────
  showResume = false;
  coursList: Cours[] = [];
  coachList: Coach[] = [];

  genreOptions = [
    { value: '' as any, label: 'Tous les genres' },
    { value: 0,         label: '🟢 Mixte'         },
    { value: 1,         label: '🔵 Hommes'         },
    { value: 2,         label: '🔴 Femmes'         },
    { value: 3,         label: '🟡 Enfants'        }
  ];

  constructor(
    private svc:      CoursService,
    private router:   Router,
    private coursSvc: CoursService,
    private coachSvc: CoachService,
  ) {}

  ngOnInit(): void {
    this.charger();

    this.coursSvc.getCours().subscribe({
      next:  r  => this.coursList = r.filter(c => c.actif),
      error: () => this.coursList = []
    });

    this.coachSvc.getCoachs().subscribe({
      next:  r  => this.coachList = r.filter(c => c.disponible),
      error: () => this.coachList = []
    });
  }

  charger(): void {
    this.loading = true;
    const genre = this.filtreGenre !== ''
      ? Number(this.filtreGenre)
      : undefined;

    this.svc.getCours(this.search || undefined, genre).subscribe({
      next:  (r: Cours[]) => { this.cours = r; this.loading = false; },
      error: ()           => { this.loading = false; }
    });
  }

  toggleActif(cours: Cours): void {
    this.togglingId = cours.id;
    this.svc.toggleActif(cours.id).subscribe({
      next: (updated) => {
        const index = this.cours.findIndex(c => c.id === cours.id);
        if (index !== -1) this.cours[index].actif = updated.actif;
        this.togglingId = null;
      },
      error: () => {
        this.togglingId = null;
        this.toast    = 'err';
        this.toastMsg = 'Erreur lors du changement de statut';
        setTimeout(() => this.toast = null, 3000);
      }
    });
  }

  genreBadgeClass(g: any): string {
    if (g === 1 || g === 'Homme') return 'genre-h';
    if (g === 2 || g === 'Femme') return 'genre-f';
    if (g === 3 || g === 'Enfant') return 'genre-e';
    return 'genre-m';
  }

  genreText(g: any): string {
    if (g === 1 || g === 'Homme') return 'Hommes';
    if (g === 2 || g === 'Femme') return 'Femmes';
    if (g === 3 || g === 'Enfant') return 'Enfants';
    return 'Mixte';
  }

  genreLabel(g: any): string {
    if (g === 1 || g === 'Homme') return '🔵 Hommes';
    if (g === 2 || g === 'Femme') return '🔴 Femmes';
    if (g === 3 || g === 'Enfant') return '🟡 Enfants';
    return '🟢 Mixte';
  }

  voirSessions(c: Cours): void {
    this.router.navigate(['/admin/cours', c.id, 'sessions']);
  }

  ouvrirModal(c: Cours): void { this.coursASuppr = c; }
  fermerModal():          void { this.coursASuppr = null; }

  supprimerCours(): void {
    if (!this.coursASuppr) return;
    const idASuppr = this.coursASuppr.id;
    this.svc.deleteCours(idASuppr).subscribe({
      next: () => {
        this.cours = this.cours.filter(c => c.id !== idASuppr);
        this.showToast('ok', 'Cours supprimé avec succès');
        this.fermerModal();
      },
      error: (e: HttpErrorResponse) => {
        this.showToast('err', e.error?.message || 'Erreur lors de la suppression');
        this.fermerModal();
      }
    });
  }

  private showToast(t: 'ok' | 'err', msg: string): void {
    this.toast    = t;
    this.toastMsg = msg;
    setTimeout(() => this.toast = null, 3500);
  }

  // ── Getters stats résumé ──────────────────────────────
 get totalSessions(): number {
  return this.coursList.reduce((acc, c) => acc + (c.nbSessions ?? 0), 0);
}

  get totalPlaces(): number {
    return this.coursList.reduce((acc, c) => acc + c.capaciteMax, 0);
  }

  get coursHommes(): number {
    return this.coursList.filter(c =>
      c.genre === 1 || (c.genre as any) === 'Homme'
    ).length;
  }
    get coursFemmes(): number {
    return this.coursList.filter(c =>
      c.genre === 2 || (c.genre as any) === 'Femme'
    ).length;
  }

  get coursMixte(): number {
    return this.coursList.filter(c =>
      c.genre === 0 || (c.genre as any) === 'Mixte'
    ).length;
  }

  get coursEnfants(): number {
    return this.coursList.filter(c =>
      c.genre === 3 || (c.genre as any) === 'Enfant'
    ).length;
  }
  get maxCapacite(): number {
    return Math.max(...this.coursList.map(c => c.capaciteMax), 1);
  }

  get topCours(): Cours[] {
    return [...this.coursList]
      .sort((a, b) => b.capaciteMax - a.capaciteMax)
      .slice(0, 3);
  }

  pctCapacite(cap: number): number {
    return Math.round((cap / this.maxCapacite) * 100);
  }

  pctGenre(count: number): number {
    return this.coursList.length === 0
      ? 0
      : Math.round((count / this.coursList.length) * 100);
  }
}