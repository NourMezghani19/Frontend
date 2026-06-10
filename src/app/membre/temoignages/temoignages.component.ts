import { Component, OnInit } from '@angular/core';
import { AvisService } from '@services/avis.service';
import { AvisResponse, CreerAvisDto } from '../../../models/avis.model';

@Component({
  selector: 'app-temoignages',
  templateUrl: './temoignages.component.html',
  styleUrls: ['./temoignages.component.css']
})
export class TemoignagesComponent implements OnInit {

  avisPublics: AvisResponse[] = [];
  mesAvis: AvisResponse[] = [];
  loading = true;
  loadingForm = false;
  success = '';
  error = '';
  avisASupprimer: AvisResponse | null = null;
  suppressionEnCours = false;
  modeForm: 'aucun' | 'creer' | 'modifier' = 'aucun';
  avisSelectionne: AvisResponse | null = null;
  form: CreerAvisDto = { commentaire: '', note: 5 };
  readonly etoiles = [1, 2, 3, 4, 5];

  constructor(private svc: AvisService) {}

  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.loading = true;
    this.svc.getVisibles().subscribe({
      next: data => { this.avisPublics = data; this.loading = false; },
      error: () => { this.loading = false; }
    });
    this.svc.getMesAvis().subscribe({
      next: data => { this.mesAvis = data; },
      error: () => { this.mesAvis = []; }
    });
  }

  supprimerAvis(avis: AvisResponse): void {
    this.avisASupprimer = avis;
  }

  fermerSuppression(): void {
    this.avisASupprimer = null;
    this.suppressionEnCours = false;
  }

  confirmerSuppression(): void {
    if (!this.avisASupprimer) return;
    this.suppressionEnCours = true;
    this.svc.supprimer(this.avisASupprimer.id).subscribe({
      next: () => {
        this.mesAvis = this.mesAvis.filter(a => a.id !== this.avisASupprimer!.id);
        this.success = 'Avis supprimé avec succès.';
        this.fermerSuppression();
        this.charger();
        setTimeout(() => this.success = '', 3000);
      },
      error: () => {
        this.error = 'Erreur lors de la suppression.';
        this.suppressionEnCours = false;
      }
    });
  }

  ouvrirCreer(): void {
    this.form = { commentaire: '', note: 5 };
    this.avisSelectionne = null;
    this.modeForm = 'creer';
    this.clearMsg();
  }

  ouvrirModifier(avis: AvisResponse): void {
    this.avisSelectionne = avis;
    this.form = { commentaire: avis.commentaire, note: avis.note };
    this.modeForm = 'modifier';
    this.clearMsg();
  }

  annuler(): void {
    this.modeForm = 'aucun';
    this.avisSelectionne = null;
    this.clearMsg();
  }

  setNote(note: number): void { this.form.note = note; }

  submit(): void {
    if (!this.form.commentaire.trim()) {
      this.error = 'Le commentaire est obligatoire.';
      return;
    }
    this.loadingForm = true;
    this.clearMsg();
    const isEdit = this.modeForm === 'modifier';
    const request = isEdit && this.avisSelectionne
      ? this.svc.modifier(this.avisSelectionne.id, this.form)
      : this.svc.creerMembre(this.form);
    request.subscribe({
      next: () => {
        this.loadingForm = false;
        this.modeForm = 'aucun';
        this.avisSelectionne = null;
        this.success = isEdit ? 'Avis modifié avec succès.' : 'Avis publié avec succès.';
        this.charger();
        setTimeout(() => this.success = '', 3000);
      },
      error: err => {
        this.loadingForm = false;
        this.error = err?.error ?? err?.error?.message ?? 'Une erreur est survenue.';
      }
    });
  }

  getInitiales(nom: string): string {
    if (!nom) return '?';
    return nom.trim().split(' ').map(x => x.charAt(0)).join('').substring(0, 2).toUpperCase();
  }

  private clearMsg(): void { this.success = ''; this.error = ''; }
}