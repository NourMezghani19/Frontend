import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CoursService } from '@services/cours.service';
import { SessionCours } from '@models/cours.model';

@Component({
  selector: 'app-cours-membre',
  templateUrl: './cours-membre.component.html',
  styleUrls:  ['./cours-membre.component.css']
})
export class CoursMembreComponent implements OnInit {

  sessions: SessionCours[] = [];
  filtered: SessionCours[] = [];
  loading   = true;
  search    = '';

  constructor(
    private svc:    CoursService,
    private router: Router
  ) {}

  ngOnInit(): void { this.charger(); }

  charger(): void {
    this.loading = true;
    this.svc.getDisponibles().subscribe({
      next: s => {
        this.sessions = s;
        this.appliquerFiltre();
        this.loading = false;
      },
      error: err => {
        console.error('Erreur :', err);
        this.loading = false;
      }
    });
  }

  appliquerFiltre(): void {
    const q = this.search.toLowerCase().trim();
    this.filtered = q
      ? this.sessions.filter(s => s.coursNom.toLowerCase().includes(q))
      : [...this.sessions];
  }

  reset(): void {
    this.search = '';
    this.appliquerFiltre();
  }

  voirDetail(sessionId: number): void {
    this.router.navigate(['/membre/cours', sessionId]);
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