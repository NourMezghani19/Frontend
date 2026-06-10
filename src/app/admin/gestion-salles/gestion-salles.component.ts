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

  showAddModal = false;
  addLoading = false;
  addError = '';

  form!: FormGroup;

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

  load(): void {
    this.loading = true;
    this.error = '';
    this.cdr.markForCheck();

    this.svc.getSalles().subscribe({
      next: (data) => {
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


submitAdd(): void {
  if (this.form.invalid) {
    this.form.markAllAsTouched();
    return;
  }
  
  this.addLoading = true;
  this.cdr.markForCheck();

  const payload = {
    Nom: this.form.value.nom,
    Capacite: Number(this.form.value.capacite),
    Description: this.form.value.description || "",
    Disponible: true,     
    IsAvailable: true    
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
      
      this.addError = err?.error?.title || err?.error?.message || 'Une erreur est survenue lors de la création.';
      this.addLoading = false;
      this.cdr.markForCheck();
    },
  });
}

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

 

  get totalPlaces(): number {
    return this.salles.reduce((total, s) => total + (s.capacite || 0), 0);
  }

  getCapacitePourcentage(capacite: number): number {
    const maxReference = 50; 
    return Math.min(100, (capacite / maxReference) * 100);
  }

  trackById(_: number, s: Salle): number { 
    return s.id; 
  }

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