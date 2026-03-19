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
  errorMessage: string = "";  
  // ✅ Ajout de la variable pour traquer quel cours est en train d'être supprimé
  deletingId: number | null = null; 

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

  genreBadgeClass(g: any): string {
    if (g === 1 || g === 'Homme') return 'genre-h';
    if (g === 2 || g === 'Femme') return 'genre-f';
    return 'genre-m';
  }

 annulerSuppression(): void {
  this.coursASuppr = null;
  this.deletingId = null;
  this.toast = null; // On reset le toast pour que la prochaine ouverture soit propre
  this.errorMessage = "";
}

supprimerCours(): void {
  if (!this.coursASuppr) return;
  const idASupprimer = this.coursASuppr.id;
  this.deletingId = idASupprimer;

  this.svc.deleteCours(idASupprimer).subscribe({
    next: () => {
      this.cours = this.cours.filter(c => c.id !== idASupprimer);
      this.toast = "ok";
      this.annulerSuppression();
      setTimeout(() => this.toast = null, 3000);
    },
    error: (err) => {
      // ✅ On met le message en valeur
      this.errorMessage = err.error?.message || "Impossible de supprimer ce cours.";
      this.toast = "err";
      this.deletingId = null; 
      // Note : On ne ferme pas la modal ici pour laisser l'utilisateur lire l'erreur
    }
  });
}
}