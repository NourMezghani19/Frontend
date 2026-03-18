// create-cours.component.ts

import { Component } from "@angular/core";
import { FormBuilder, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import { CoursService } from "@services/cours.service";
import { CreateCoursDto, GenreCours } from "@models/cours.model";

@Component({
  selector: "app-create-cours",
  templateUrl: "./create-cours.component.html",
  styleUrls: ["./create-cours.component.css"]
})
export class CreateCoursComponent {

  loading = false;
  error = "";
  message = "";

  genreOptions = [
    { value: "Mixte", label: "🟢 Mixte — tous les membres" },
    { value: "Homme", label: "🔵 Hommes uniquement" },
    { value: "Femme", label: "🔴 Femmes uniquement" }
  ];

  form = this.fb.group({
    nom: [
      "", 
      [Validators.required, Validators.minLength(3), Validators.maxLength(100)]
    ],
    description: [""],
    capaciteMax: [
      20, 
      [Validators.required, Validators.min(1), Validators.max(30)]
    ],
    genre: ["Mixte", Validators.required]
  });

  constructor(
    private fb: FormBuilder,
    private svc: CoursService,
    private router: Router
  ) {}

  get genrePreview(): string {
    switch (this.form.get("genre")?.value) {
      case "Homme": return "🔵 Hommes uniquement";
      case "Femme": return "🔴 Femmes uniquement";
      default: return "🟢 Mixte — accessible à tous";
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.error = "";

    const dto: CreateCoursDto = {
      nom: this.form.value.nom!,
      capaciteMax: this.form.value.capaciteMax!,
      genre: this.form.value.genre as GenreCours, // <-- conversion ici
      description: this.form.value.description || undefined
    };

    this.svc.createCours(dto).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(["/admin/cours"]);
      },
      error: e => {
        this.loading = false;
        this.error = e.error?.message ?? "Erreur";
      }
    });
  }

  inv(f: string): boolean {
    const c = this.form.get(f);
    return !!(c?.invalid && c?.touched);
  }

}