// src/app/admin/gestion-salles/gestion-salles.component.ts

import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SalleService } from '../../../services/salle.service';
import { Salle } from '../../../models/salle.model';

@Component({
  selector: 'app-gestion-salles',
  templateUrl: './gestion-salles.component.html',
  styleUrls: ['./gestion-salles.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GestionSallesComponent implements OnInit {

  salles: Salle[] = [];
  loading = false;
  error = '';

  /* ── États Modal ── */
  showAddModal = false;
  addLoading = false;
  addError = '';

  /* ── Formulaire ── */
  form!: FormGroup;

  /* ── Toasts Notifications ── */
  toasts: { msg: string; type: 'success' | 'error' }[] = [];

  constructor(
    private svc: SalleService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      nom: ['', [Validators.required, Validators.minLength(2)]],
      capacite: [null, [Validators.required, Validators.min(1)]],
      description: [''],
    });
    this.load();
  }

  /* ── CHARGEMENT DES DONNÉES VIA L'API ── */
  load(): void {
    this.loading = true;
    this.error = '';
    this.cdr.markForCheck();

    this.svc.getSalles().subscribe({
      next: (data) => {
        // Tri automatique par nom de salle alphabétique
        this.salles = data.sort((a, b) => a.nom.localeCompare(b.nom));
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.error = 'Impossible de charger les salles depuis le serveur.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  /* ── ACTIONS MODAL : OUVERTURE / ENVOI ── */
  openAdd(): void {
    this.form.reset();
    this.addError = '';
    this.showAddModal = true;
    this.cdr.markForCheck();
  }

  closeAdd(): void {
    this.showAddModal = false;
    this.cdr.markForCheck();
  }

  // src/app/admin/gestion-salles/gestion-salles.component.ts

submitAdd(): void {
  if (this.form.invalid) {
    this.form.markAllAsTouched();
    return;
  }
  
  this.addLoading = true;
  this.cdr.markForCheck();

  // On crée un payload exhaustif pour intercepter toutes les attentes de la BD
  const payload = {
    Nom: this.form.value.nom,
    Capacite: Number(this.form.value.capacite),
    Description: this.form.value.description || "",
    Disponible: true,      // Au cas où le backend l'exige au niveau de l'entité
    IsAvailable: true     // Variante de nommage courante
  };

  this.svc.createSalle(payload as any).subscribe({
    next: (nouvelleSalle) => {
      this.salles = [...this.salles, nouvelleSalle].sort((a, b) => a.nom.localeCompare(b.nom));
      this.addLoading = false;
      this.showAddModal = false;
      this.toast(`La salle "${nouvelleSalle.nom}" a été créée.`, 'success');
      this.cdr.markForCheck();
    },
    error: (err) => {
      console.error('Détails du crash .NET:', err);
      
      // Ajustement pour afficher le message d'erreur précis renvoyé par le serveur s'il existe
      this.addError = err?.error?.title || err?.error?.message || 'Une erreur est survenue lors de la création.';
      this.addLoading = false;
      this.cdr.markForCheck();
    },
  });
}

  /* ── SUPPRESSION D'UNE SALLE ── */
  deleteSalle(salle: Salle): void {
    if (!confirm(`Voulez-vous vraiment supprimer la salle "${salle.nom}" ?`)) return;

    this.svc.deleteSalle(salle.id).subscribe({
      next: () => {
        this.salles = this.salles.filter(x => x.id !== salle.id);
        this.toast(`Salle "${salle.nom}" supprimée avec succès.`, 'success');
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.toast(err?.error?.message ?? 'Suppression impossible (des cours y sont peut-être planifiés).', 'error');
        this.cdr.markForCheck();
      },
    });
  }

  /* ── GETTERS ET CALCULS DE STATISTIQUES ── */
 

  get totalPlaces(): number {
    return this.salles.reduce((total, s) => total + (s.capacite || 0), 0);
  }

  getCapacitePourcentage(capacite: number): number {
    // Évite d'utiliser l'objet JS "Math" directement dans le template HTML
    const maxReference = 50; 
    return Math.min(100, (capacite / maxReference) * 100);
  }

  trackById(_: number, s: Salle): number { 
    return s.id; 
  }

  /* ── AFFICHAGE SYSTEME TOAST ── */
  toast(msg: string, type: 'success' | 'error'): void {
    const t = { msg, type };
    this.toasts = [...this.toasts, t];
    this.cdr.markForCheck();
    
    setTimeout(() => {
      this.toasts = this.toasts.filter(x => x !== t);
      this.cdr.markForCheck();
    }, 4000);
  }
}