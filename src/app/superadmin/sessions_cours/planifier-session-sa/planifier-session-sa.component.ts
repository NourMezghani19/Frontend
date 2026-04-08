// src/app/superadmin/planifier-session-sa/planifier-session-sa.component.ts
import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CoursService } from '../../../../services/cours.service';
import { CoachService } from '../../../../services/coach.service';
import { Cours, PlanifierSessionDto } from '../../../../models/cours.model';
import { Coach } from '../../../../models/coach.model';

@Component({
  selector:    'app-planifier-session-sa',
  templateUrl: './planifier-session-sa.component.html',
  styleUrls:   ['./planifier-session-sa.component.css']
})
export class PlanifierSessionSaComponent implements OnInit {

  loading    = false;
  success    = false;
  error      = '';
  coursList: Cours[]  = [];
  coachList: Coach[]  = [];
  jours = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

  form = this.fb.group({
    coursId: ['', Validators.required],
    coachId: ['', Validators.required],
    jourSemaine: ['', Validators.required],
    heureDebut: ['10:00', [Validators.required]],
    heureFin: ['11:00', [Validators.required]]
  });

  constructor(
    private fb:       FormBuilder,
    private coursSvc: CoursService,
    private coachSvc: CoachService,
    private router:   Router
  ) {}

  ngOnInit(): void {
    // Charger les cours actifs
    this.coursSvc.getCours().subscribe({
      next:  r  => this.coursList = r.filter(c => c.actif),
      error: () => this.coursList = []
    });

    // Charger les coachs disponibles
    this.coachSvc.getCoachs().subscribe({
      next:  r  => this.coachList = r.filter(c => c.disponible),
      error: () => this.coachList = []
    });
  }

  // Cours sélectionné pour afficher ses infos
  get coursSelectionne(): Cours | null {
    const id = Number(this.form.get('coursId')?.value);
    return this.coursList.find(c => c.id === id) ?? null;
  }

  // Coach sélectionné pour afficher ses infos
  get coachSelectionne(): Coach | null {
    const id = Number(this.form.get('coachId')?.value);
    return this.coachList.find(c => c.id === id) ?? null;
  }

  genreLabel(g: any): string {
    if (g === 1 || g === 'Homme') return '🔵 Hommes';
    if (g === 2 || g === 'Femme') return '🔴 Femmes';
    if (g === 3 || g === 'Enfant') return '🟡 Enfants';
    return '🟢 Mixte';
  }

  inv(f: string): boolean {
    const c = this.form.get(f);
    return !!(c?.invalid && (c?.dirty || c?.touched));
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.error   = '';

   const dto: PlanifierSessionDto = {
  coursId: Number(this.form.value.coursId),
  coachId: Number(this.form.value.coachId),
  jourSemaine: this.form.value.jourSemaine!,
  heureDebut: this.form.value.heureDebut!,
  heureFin: this.form.value.heureFin!
  // On remplit 'heure' avec 'heureDebut' pour ne pas casser le modèle
};

    this.coursSvc.planifierSession(dto).subscribe({
      next: s => {
        this.loading = false;
        this.success = true;
        // Rediriger vers les sessions du cours après 1.5s
        setTimeout(() => {
          this.router.navigate([
            '/superadmin/cours', s.coursId, 'sessions'
          ]);
        }, 1500);
      },
      error: e => {
        this.loading = false;
        this.error = e.error?.message
          ?? 'Erreur — vérifiez la disponibilité du coach';
      }
    });
  }
}