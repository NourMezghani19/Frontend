// src/app/superadmin/planifier-session-sa/planifier-session-sa.component.ts
import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CoursService } from '../../../../services/cours.service';
import { CoachService } from '../../../../services/coach.service';
import { Cours, PlanifierSessionDto } from '../../../../models/cours.model';
import { Coach } from '../../../../models/coach.model';
import { SalleService } from '../../../../services/salle.service';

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
  sallesList: any[] = [];
  jours = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

  form = this.fb.group({
    coursId: ['', Validators.required],
    coachId: ['', Validators.required],
    salleId: ['', Validators.required],
    jourSemaine: ['', Validators.required],
    heureDebut: ['10:00', [Validators.required]],
    heureFin: ['11:00', [Validators.required]]
  });

  constructor(
    private fb:       FormBuilder,
    private coursSvc: CoursService,
    private coachSvc: CoachService,
    private salleSvc: SalleService,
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

    // Charger les salles disponibles
    this.salleSvc.getSalles().subscribe({
      next: r => this.sallesList = r.filter(s => s.disponible),
      error: () => this.sallesList = []
    });
  }

  get coachSelectionne(): Coach | null {
    const id = Number(this.form.get('coachId')?.value);
    return this.coachList.find(c => c.id === id) ?? null;
  }

  get salleSelectionnee(): any | null {
    const id = Number(this.form.get('salleId')?.value);
    return this.sallesList.find(s => s.id === id) ?? null;
  }

  get coursSelectionne(): Cours | null {
    const id = Number(this.form.get('coursId')?.value);
    return this.coursList.find(c => c.id === id) ?? null;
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

  // 🟢 Fonction utilitaire interne pour formater "10:00 AM" ou "03:30 PM" en strict "10:00" ou "15:30"
  private formatTimeTo24h(timeStr: string): string {
    if (!timeStr) return '';
    const upperTime = timeStr.toUpperCase().trim();
    
    if (upperTime.includes('AM') || upperTime.includes('PM')) {
      const isPM = upperTime.includes('PM');
      // On extrait uniquement les chiffres (ex: "10:00")
      const cleanTime = upperTime.replace('AM', '').replace('PM', '').trim();
      const parts = cleanTime.split(':');
      let hours = parseInt(parts[0], 10);
      const minutes = parts[1] || '00';

      if (isPM && hours < 12) hours += 12;
      if (!isPM && hours === 12) hours = 0;

      return `${hours.toString().padStart(2, '0')}:${minutes}`;
    }
    return upperTime; // Si c'est déjà au bon format (ex: "14:00")
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.error   = '';

    // 🟢 Reconstruction propre et sécurisée du DTO avec conversion 24h et injection de la Salle
    const dto: PlanifierSessionDto = {
      coursId: Number(this.form.value.coursId),
      coachId: Number(this.form.value.coachId),
      salleId: this.form.value.salleId ? Number(this.form.value.salleId) : null, // 👈 Fix Salle manquante !
      jourSemaine: this.form.value.jourSemaine!,
      heureDebut: this.formatTimeTo24h(this.form.value.heureDebut!), // 👈 Fix 400 Bad Request !
      heureFin: this.formatTimeTo24h(this.form.value.heureFin!)      // 👈 Fix 400 Bad Request !
    };

    this.coursSvc.planifierSession(dto).subscribe({
      next: s => {
        this.loading = false;
        this.success = true;
        setTimeout(() => {
          this.router.navigate([
            '/superadmin/cours', s.coursId, 'sessions'
          ]);
        }, 1500);
      },
      error: e => {
        this.loading = false;
        // On récupère le message exact du serveur (ex: problème de chevauchement) s'il y en a un
        this.error = e.error?.message || e.error || 'Erreur — vérifiez la disponibilité du coach ou de la salle';
      }
    });
  }
}