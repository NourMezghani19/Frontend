import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { CoursService } from '../../../services/cours.service';
import { Cours } from '../../../models/cours.model';

@Component({
  selector:    'app-liste-cours',
  templateUrl: './liste-cours.component.html',
  styleUrls:   ['./liste-cours.component.css']
})
export class ListeCoursComponent implements OnInit {

  cours:       Cours[] = [];
  loading      = true;
  search       = '';
  filtreGenre: string = ''; // Utilise string pour le binding du <select>
  toast:       'ok' | 'err' | null = null;
  toastMsg     = '';
  coursASuppr: Cours | null = null;
  toggleDropdown = false;


  constructor(
    private svc:    CoursService,
    private router: Router
  ) {}

  ngOnInit(): void { 
    this.charger(); 
  }

  charger(): void {
    this.loading = true;
    
    // Conversion sécurisée du genre pour l'API
    const genreParam = this.filtreGenre !== '' ? Number(this.filtreGenre) : undefined;

    this.svc.getCours(this.search || undefined, genreParam).subscribe({
      next:  (r: Cours[]) => { 
        this.cours = r; 
        this.loading = false; 
      },
      error: () => { 
        this.loading = false;
        this.showToast('err', 'Impossible de charger les cours');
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

  voirSessions(c: Cours): void {
    this.router.navigate(['/admin/cours', c.id, 'sessions']);
  }

  
  private showToast(t: 'ok'|'err', msg: string): void {
    this.toast    = t;
    this.toastMsg = msg;
    setTimeout(() => this.toast = null, 3500);
  }
  selectGenre(val: string) {
  this.filtreGenre = val;
  this.toggleDropdown = false;
  this.charger();
}

getDotClass(val: string): string {
  const map: Record<string, string> = {
    '':  'dot-all',
    '0': 'dot-mixte',
    '1': 'dot-homme',
    '2': 'dot-femme',
    '3': 'dot-enfant',
  };
  return map[val] ?? 'dot-all';
}

getGenreLabel(val: string): string {
  const map: Record<string, string> = {
    '':  'Tous les genres',
    '0': 'Mixte',
    '1': 'Hommes',
    '2': 'Femmes',
    '3': 'Enfants',
  };
  return map[val] ?? 'Tous les genres';
}
}