import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http'; // Ajouté
import { CoursService } from '../../../../services/cours.service';
import { Cours } from '../../../../models/cours.model';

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


  genreOptions = [
    { value: '' as any, label: 'Tous les genres' },
    { value: 0,         label: '🟢 Mixte'         },
    { value: 1,         label: '🔵 Hommes'         },
    { value: 2,         label: '🔴 Femmes'         }
  ];

  constructor(
    private svc:    CoursService,
    private router: Router
  ) {}

  ngOnInit(): void { this.charger(); }

  charger(): void {
    this.loading = true;
    const genre = this.filtreGenre !== ''
      ? Number(this.filtreGenre)
      : undefined;

    // Typage de 'r' comme Cours[]
    this.svc.getCours(this.search || undefined, genre).subscribe({
      next:  (r: Cours[])  => { 
        this.cours = r; 
        this.loading = false; 
      },
      error: () => { this.loading = false; }
    });
  }
  //modifier statut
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
            this.toast = 'err';
            this.toastMsg = 'Erreur lors du changement de statut';
            setTimeout(() => this.toast = null, 3000);
        }
    });
}
  // ... (genreBadgeClass et genreText restent identiques) ...
  genreBadgeClass(g: any): string {
    if (g === 1 || g === 'Homme') return 'genre-h';
    if (g === 2 || g === 'Femme') return 'genre-f';
    return 'genre-m';
  }

  genreText(g: any): string {
    if (g === 1 || g === 'Homme') return 'Hommes';
    if (g === 2 || g === 'Femme') return 'Femmes';
    return 'Mixte';
  }

  voirSessions(c: Cours): void {
    this.router.navigate(['/admin/cours', c.id, 'sessions']);
  }

  ouvrirModal(c: Cours): void  { this.coursASuppr = c; }
  fermerModal():          void  { this.coursASuppr = null; }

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
        const msg = e.error?.message || 'Erreur lors de la suppression';
        this.showToast('err', msg);
        this.fermerModal();
      }
    });
  }

  private showToast(t: 'ok'|'err', msg: string): void {
    this.toast    = t;
    this.toastMsg = msg;
    setTimeout(() => this.toast = null, 3500);
  }
}