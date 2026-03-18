// liste-sessions.component.ts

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
  cours: Cours | null = null;
  modifId: number | null = null;
  nouvelleDate = "";
  toast: "ok" | "err" | null = null;

  constructor(
    private route: ActivatedRoute,
    private svc: CoursService
  ) {}

  ngOnInit(): void {
    this.coursId = +this.route.snapshot.paramMap.get("coursId")!;
    this.charger();
  }

  charger(): void {
    this.svc.getSessionsByCours(this.coursId)
      .subscribe({
        next: r => {
          this.sessions = r;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.showToast("err");
        }
      });
  }

  annuler(id: number): void {
    this.svc.annulerSession(id)
      .subscribe({
        next: () => {
          const s = this.sessions.find(x => x.id === id)!;
          s.statut = "Annule";
          this.showToast("ok");
        },
        error: () => this.showToast("err")
      });
  }

  modifierHoraire(id: number): void {
    if (!this.nouvelleDate) return;

    this.svc.modifierHoraire(id, { nouvelleDate: this.nouvelleDate })
      .subscribe({
        next: r => {
          const idx = this.sessions.findIndex(x => x.id === id);
          if (idx !== -1) this.sessions[idx] = r;
          this.modifId = null;
          this.showToast("ok");
        },
        error: () => this.showToast("err")
      });
  }

  statusClass(s: string): string {
    if (s === "Annule") return "badge-red";
    if (s === "Termine") return "badge-gray";
    return "badge-green";
  }

  private showToast(t: "ok" | "err"): void {
    this.toast = t;
    setTimeout(() => this.toast = null, 3000);
  }

}