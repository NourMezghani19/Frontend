import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CoursService } from '@services/cours.service';
import { Cours, PlanifierSessionDto } from '@models/cours.model'; // Corrigé ici

@Component({
  selector: "app-planifier-session",
  templateUrl: "./planifier-session.component.html",
  styleUrls: ["./planifier-session.component.css"]
})
export class PlanifierSessionComponent implements OnInit {

  loading = false;
  error = "";
  coursList: Cours[] = []; // Utilisation de l'interface Cours

  form = this.fb.group({
    coursId: ["", Validators.required],
    dateHeure: ["", Validators.required],
    coachId: [1, [Validators.required, Validators.min(1)]]
  });

  constructor(
    private fb: FormBuilder,
    private svc: CoursService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.svc.getCours().subscribe({
      next: (c) => this.coursList = c,
      error: () => this.coursList = []
    });
  }

  inv(fieldName: string): boolean {
    const control = this.form.get(fieldName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.error = "";

    const dto: PlanifierSessionDto = {
      coursId: Number(this.form.value.coursId),
      dateHeure: this.form.value.dateHeure!,
      coachId: Number(this.form.value.coachId)
    };

    this.svc.planifierSession(dto).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/admin/cours']); 
      },
      error: (e) => {
        this.loading = false;
        this.error = e.error?.message || "Erreur lors de la planification (Vérifiez la disponibilité du coach).";
      }
    });
  }
}