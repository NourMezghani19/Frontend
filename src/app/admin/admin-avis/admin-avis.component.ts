import { Component, OnInit } from '@angular/core';
import { AvisService } from '@services/avis.service';
import { AvisResponse } from '../../../models/avis.model';

@Component({
  selector: 'app-admin-avis',
  templateUrl: './admin-avis.component.html',
  styleUrls: ['./admin-avis.component.css']
})
export class AdminAvisComponent implements OnInit {

  avis: AvisResponse[] = [];
  loading = true;
  error = '';

  search = '';
  filtreBloques = false;

  togglingId: number | null = null;
  deletingId:  number | null = null;

  avisDetail:    AvisResponse | null = null;
  avisASupprimer: AvisResponse | null = null;

  toast: { type: 'ok' | 'err'; msg: string } | null = null;

  stats = { total: 0, bloques: 0, visibles: 0, moyenneNote: 0 };

  readonly etoiles = [1, 2, 3, 4, 5];

  constructor(private svc: AvisService) {}

  ngOnInit(): void {
    this.charger();
  }

  // ── Chargement ─────────────────────────────────────
  charger(): void {
    this.loading = true;
    this.error   = '';

    this.svc.getTous().subscribe({
      next: data => {
        this.avis    = data;
        this.loading = false;
        this.calculerStats();
      },
      error: () => {
        this.error   = 'Impossible de charger les avis.';
        this.loading = false;
      }
    });
  }

  // ── Stats locales ───────────────────────────────────
  calculerStats(): void {
    this.svc.getStats().subscribe({
      next: s => { this.stats = s; },
      error: () => {}
    });
  }

  // ── Filtre & recherche ──────────────────────────────
  get avisFiltres(): AvisResponse[] {
    let liste = this.avis;

    if (this.filtreBloques) {
      liste = liste.filter(a => a.estBloque);
    }

    const q = this.search.trim().toLowerCase();
    if (q) {
      liste = liste.filter(a =>
        a.auteurNom.toLowerCase().includes(q) ||
        a.commentaire.toLowerCase().includes(q)
      );
    }

    return liste;
  }

  toggleFiltreBloques(): void { this.filtreBloques = !this.filtreBloques; }
  resetSearch(): void         { this.search = ''; this.filtreBloques = false; }

  // ── Toggle blocage ──────────────────────────────────
  toggleBlocage(avis: AvisResponse): void {
    this.togglingId = avis.id;

    this.svc.toggleBloque(avis.id).subscribe({
      next: updated => {
        const idx = this.avis.findIndex(a => a.id === avis.id);
        if (idx !== -1) this.avis[idx] = updated;

        // met à jour la modale si ouverte
        if (this.avisDetail?.id === avis.id) {
          this.avisDetail = updated;
        }

        this.togglingId = null;
        this.calculerStats();

        this.showToast('ok',
          updated.estBloque
            ? `Avis de ${updated.auteurNom} bloqué.`
            : `Avis de ${updated.auteurNom} débloqué.`
        );
      },
      error: () => {
        this.togglingId = null;
        this.showToast('err', 'Erreur lors du changement de statut.');
      }
    });
  }

  // ── Suppression ─────────────────────────────────────
  ouvrirSuppression(avis: AvisResponse): void {
    this.avisDetail    = null;
    this.avisASupprimer = avis;
  }

  fermerSuppression(): void { this.avisASupprimer = null; }

  confirmerSuppression(): void {
    if (!this.avisASupprimer) return;

    this.deletingId = this.avisASupprimer.id;
    const nom = this.avisASupprimer.auteurNom;

    this.svc.supprimerAdmin(this.avisASupprimer.id).subscribe({
      next: () => {
        this.avis        = this.avis.filter(a => a.id !== this.deletingId);
        this.deletingId  = null;
        this.avisASupprimer = null;
        this.calculerStats();
        this.showToast('ok', `Avis de ${nom} supprimé.`);
      },
      error: () => {
        this.deletingId = null;
        this.showToast('err', 'Erreur lors de la suppression.');
      }
    });
  }

  // ── Détail ──────────────────────────────────────────
  ouvrirDetail(avis: AvisResponse): void  { this.avisDetail = avis; }
  fermerDetail(): void                     { this.avisDetail = null; }

  // ── Toast ───────────────────────────────────────────
  showToast(type: 'ok' | 'err', msg: string): void {
    this.toast = { type, msg };
    setTimeout(() => this.toast = null, 3500);
  }

  // ── Utilitaire ──────────────────────────────────────
  getInitiales(nom: string): string {
    if (!nom) return '?';
    return nom.trim().split(' ')
      .map(x => x.charAt(0))
      .join('')
      .substring(0, 2)
      .toUpperCase();
  }
}