import { Component, OnInit } from '@angular/core';
import { PaiementService } from '@services/paiement.service';
import { PaiementResponse, StatJournalier, FiltragePaiement } from '@models/paiement.model';

@Component({
  selector: 'app-paiements-list',
  templateUrl: './paiements-list.component.html',
  styleUrls: ['./paiements-list.component.css']
})
export class PaiementsListComponent implements OnInit {
  paiements:  PaiementResponse[] = [];
  stats:      StatJournalier[]   = [];
  loading     = true;
  statsLoading = false;
  error       = '';
  toast: 'ok' | 'err' | null = null;
  toastMsg    = '';

  // Filtres
  filtreAnnee: number | '' = '';
  filtreMois:  number | '' = '';
  filtreStatut = '';

  // Stats
  statsAnnee: number | '' = new Date().getFullYear();
  statsMois:  number | '' = '';

  totalMontant = 0;

  readonly mois = [
    { v: 1, l: 'Janvier' }, { v: 2, l: 'Février' }, { v: 3, l: 'Mars' },
    { v: 4, l: 'Avril' },   { v: 5, l: 'Mai' },      { v: 6, l: 'Juin' },
    { v: 7, l: 'Juillet' }, { v: 8, l: 'Août' },     { v: 9, l: 'Septembre' },
    { v: 10, l: 'Octobre' },{ v: 11, l: 'Novembre' },{ v: 12, l: 'Décembre' }
  ];

  readonly annees = Array.from({ length: 5 },
    (_, i) => new Date().getFullYear() - i);

  constructor(private svc: PaiementService) {}

  ngOnInit(): void {
    this.load();
    this.loadStats();
  }

  load(): void {
    this.loading = true;
    this.error   = '';

    const filtre: FiltragePaiement = {};
    if (this.filtreAnnee)  filtre.annee  = +this.filtreAnnee;
    if (this.filtreMois)   filtre.mois   = +this.filtreMois;
    if (this.filtreStatut) filtre.statut = this.filtreStatut;

    this.svc.getTous(filtre).subscribe({
      next: p => {
        this.paiements    = p;
        this.totalMontant = p.reduce((s, x) => s + x.montant, 0);
        this.loading      = false;
      },
      error: e => {
        this.error   = e.error?.message ?? 'Erreur de chargement';
        this.loading = false;
      }
    });
  }

  loadStats(): void {
    this.statsLoading = true;
    this.svc.getStats(
      this.statsAnnee ? +this.statsAnnee : undefined,
      this.statsMois  ? +this.statsMois  : undefined
    ).subscribe({
      next:  s  => { this.stats = s; this.statsLoading = false; },
      error: () => { this.statsLoading = false; }
    });
  }

  valider(id: number): void {
    this.svc.valider(id).subscribe({
      next: updated => {
        const i = this.paiements.findIndex(p => p.id === id);
        if (i !== -1) this.paiements[i] = updated;
        this.showToast('ok', 'Paiement validé ✅');
      },
      error: () => this.showToast('err', 'Erreur lors de la validation')
    });
  }

  reinitialiserFiltres(): void {
    this.filtreAnnee  = '';
    this.filtreMois   = '';
    this.filtreStatut = '';
    this.load();
  }

  statutClass(s: string): string {
    switch (s) {
      case 'Valide':    return 'badge-valide';
      case 'EnAttente': return 'badge-attente';
      case 'Refuse':    return 'badge-refuse';
      case 'Rembourse': return 'badge-rembourse';
      default:          return '';
    }
  }

  statsTotal(): number {
    return this.stats.reduce((s, x) => s + x.totalMontant, 0);
  }

  private showToast(type: 'ok' | 'err', msg: string): void {
    this.toast    = type;
    this.toastMsg = msg;
    setTimeout(() => { this.toast = null; this.toastMsg = ''; }, 3500);
  }
}