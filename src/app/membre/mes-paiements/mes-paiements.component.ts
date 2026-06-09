import { Component, OnInit } from '@angular/core';
import { PaiementService } from '@services/paiement.service';
import { PaiementResponse } from '@models/paiement.model';

@Component({
  selector: 'app-mes-paiements',
  templateUrl: './mes-paiements.component.html',
  styleUrls: ['./mes-paiements.component.css']
})
export class MesPaiementsComponent implements OnInit {
  paiements: PaiementResponse[] = [];
  loading   = true;
  error     = '';
  annee: number | '' = '';

  readonly annees = Array.from({ length: 5 },
    (_, i) => new Date().getFullYear() - i);

  constructor(private svc: PaiementService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.svc.getMesPaiements(this.annee ? +this.annee : undefined).subscribe({
      next:  p  => { this.paiements = p; this.loading = false; },
      error: e  => { this.error = e.error?.message ?? 'Erreur'; this.loading = false; }
    });
  }

  get total(): number {
    return this.paiements
      .filter(p => p.statut === 'Valide')
      .reduce((s, p) => s + p.montant, 0);
  }

  statutClass(s: string): string {
    switch (s) {
      case 'Valide':    return 'badge-valide';
      case 'EnAttente': return 'badge-attente';
      case 'Refuse':    return 'badge-refuse';
      default:          return 'badge-inactive';
    }
  }
}