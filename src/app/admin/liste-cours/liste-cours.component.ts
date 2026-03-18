// liste-cours.component.ts

import { Component, OnInit } from "@angular/core";
import { CoursService } from "@services/cours.service";
import { Cours, GenreCours } from "@models/cours.model";

@Component({
  selector: "app-liste-cours",
  templateUrl: "./liste-cours.component.html",
  styleUrls: ["./liste-cours.component.css"]
})
export class ListeCoursComponent implements OnInit {

  cours: Cours[] = [];
  loading = true;
  search = "";
  filtreGenre: GenreCours | "" = "";
  toast: "ok" | "err" | null = null;
  coursASuppr: Cours | null = null;

  genreOptions = [
    { value: "",      label: "Tous les genres" },
    { value: "Mixte", label: "🟢 Mixte" },
    { value: "Homme", label: "🔵 Hommes" },
    { value: "Femme", label: "🔴 Femmes" }
  ];

  constructor(private svc: CoursService) {}

  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.loading = true;

    const genre = this.filtreGenre ? this.filtreGenre as GenreCours : undefined;

    this.svc.getCours(this.search || undefined, genre)
      .subscribe({
        next: r => {
          this.cours = r;
          this.loading = false;
        },
        error: () => { this.loading = false; }
      });
  }

  genreBadgeClass(g: string): string {
    if (g === "Homme") return "genre-h";
    if (g === "Femme") return "genre-f";
    return "genre-m";
  }

  supprimerCours(): void {
    if (!this.coursASuppr) return;

    this.svc.deleteCours(this.coursASuppr.id)
      .subscribe({
        next: () => {
          this.cours = this.cours.filter(c => c.id !== this.coursASuppr!.id);
          this.coursASuppr = null;
          this.toast = "ok";
          setTimeout(() => this.toast = null, 3000);
        },
        error: () => this.toast = "err"
      });
  }

}