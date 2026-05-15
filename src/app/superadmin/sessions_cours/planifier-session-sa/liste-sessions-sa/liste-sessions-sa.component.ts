// src/app/superadmin/liste-sessions-sa/liste-sessions-sa.component.ts
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CoursService } from '@services/cours.service';
import { SessionCours } from '@models/cours.model';

@Component({
  selector: 'app-liste-sessions-sa',
  templateUrl: './liste-sessions-sa.component.html',
  styleUrls: ['./liste-sessions-sa.component.css'],
})
export class ListeSessionsSaComponent implements OnInit {
  sessions: SessionCours[] = [];
  loading = true;
  coursId!: number;
  nomCours = '';

  constructor(
    private route: ActivatedRoute,
    private svc: CoursService,
  ) {}

  get sessionsActives(): number {
    return this.sessions.filter((s) => s.statut === 'Planifie').length;
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe((p) => {
      const id = p.get('coursId');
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
      next: (c) => (this.nomCours = c.nom),
      error: () => (this.nomCours = 'Sessions'),
    });
  }
  chargerNomsalle(s: SessionCours): string {
    return s.salleNom || 'Non assignée';
  }

  charger(): void {
    this.loading = true;
    this.svc.getSessionsByCours(this.coursId).subscribe({
      next: (r) => {
        this.sessions = r;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  statusClass(s: string): string {
    switch (s) {
      case 'Planifie':
        return 'badge-green';
      case 'Annule':
        return 'badge-red';
      case 'Termine':
        return 'badge-gray';
      default:
        return 'badge-gray';
    }
  }

  statusLabel(s: string): string {
    switch (s) {
      case 'Planifie':
        return 'Planifiée';
      case 'Annule':
        return 'Annulée';
      case 'Termine':
        return 'Terminée';
      default:
        return s;
    }
  }
}
