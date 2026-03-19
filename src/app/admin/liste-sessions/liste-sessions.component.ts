import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { SessionCours, Cours } from '@models/cours.model';
import { CoursService } from '@services/cours.service';

@Component({
  selector: 'app-liste-sessions',
  templateUrl: './liste-sessions.component.html',
  styleUrls: ['./liste-sessions.component.css']
})
export class ListeSessionsComponent implements OnInit {
  sessions: SessionCours[] = [];
  loading = true;
  coursId!: number;
  nomCours: string = ""; // Pour afficher le nom du cours en haut
  toast: "ok" | "err" | null = null;

  constructor(
    private route: ActivatedRoute,
    private svc: CoursService
  ) {}

  get sessionsActivesCount(): number {
    return this.sessions.filter(s => s.statut === 'Planifie').length;
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get("coursId");
      if (id) {
        this.coursId = +id;
        this.chargerInfosCours();
        this.chargerSessions();
      } else {
        this.loading = false;
        console.error("ID du cours non trouvé dans l'URL");
      }
    });
  }

  chargerInfosCours(): void {
    this.svc.getCoursById(this.coursId).subscribe({
      next: (c) => this.nomCours = c.nom,
      error: () => this.nomCours = "Sessions"
    });
  }

  chargerSessions(): void {
    this.loading = true;
    this.svc.getSessionsByCours(this.coursId).subscribe({
      next: (r) => {
        this.sessions = r;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.showToast("err");
        console.error("Erreur API :", err);
      }
    });
  }

  annuler(id: number): void {
    if (!confirm("Voulez-vous vraiment annuler cette session ?")) return;
    this.svc.annulerSession(id).subscribe({
      next: () => {
        const s = this.sessions.find(x => x.id === id);
        if (s) s.statut = "Annule";
        this.showToast("ok");
      },
      error: () => this.showToast("err")
    });
  }

  statusClass(s: string): string {
    switch (s) {
      case 'Annule': return 'badge-red';
      case 'Termine': return 'badge-gray';
      case 'Planifie': return 'badge-green';
      default: return 'badge-gray';
    }
  }

  private showToast(t: "ok" | "err"): void {
    this.toast = t;
    setTimeout(() => this.toast = null, 3000);
  }
}