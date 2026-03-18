import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { PlanifierSessionDto, Cours } from '@models/cours.model';
import { CoursService } from '@services/cours.service';

@Component({
  selector: "app-planifier-session",
  templateUrl: "./planifier-session.component.html",
  styleUrls: ["./planifier-session.component.css"]
})
export class PlanifierSessionComponent implements OnInit {

  loading = false;
  error = "";

  coursList: Cours[] = [];  // Liste des cours pour le select

  form = this.fb.group({
    coursId: [null, Validators.required],
    dateHeure: ["", Validators.required]
  });

  constructor(
    private fb: FormBuilder,
    private coursSvc: CoursService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // Récupérer le coursId depuis l'URL si nécessaire
    const id = +this.route.snapshot.paramMap.get("coursId")!;
    //if (id) this.form.patchValue({ coursId: id });

    // Charger la liste des cours pour le select
    this.coursSvc.getCours().subscribe({
      next: c => this.coursList = c,
      error: () => this.coursList = []
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.error = "";

    const dto: PlanifierSessionDto = {
      coursId: this.form.value.coursId!,
      coachId: 1, // à remplacer par un vrai coachId si tu ajoutes le select des coachs
      dateHeure: this.form.value.dateHeure!
    };

    this.coursSvc.planifierSession(dto).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(["/admin/cours", dto.coursId, "sessions"]);
      },
      error: e => {
        this.loading = false;
        this.error = e.error?.message ?? "Erreur";
      }
    });
  }

  // Validation simple
  inv(f: string): boolean {
    const c = this.form.get(f);
    return !!(c?.invalid && c?.touched);
  }

}