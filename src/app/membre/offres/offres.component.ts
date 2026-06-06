// pages/membre/offres/offres.component.ts
import { Component, OnInit } from '@angular/core';
import { PlanAbonnementService } from '@services/plan-abonnement.service';
import { PlanAbonnement } from '../../../models/plan-abonnement.model';

interface Colonne {
  nom: string;
  plans: { duree: string; prix: number | null }[];
}

@Component({
  selector: 'app-offres',
  templateUrl: './offres.component.html',
  styleUrls: ['./offres.component.css']
})
export class OffresComponent implements OnInit {

  loading = true;
  error   = '';

  // Durées lignes
  readonly durees = [
    { label: '1 Mois',  mois: 1  },
    { label: '3 Mois',  mois: 3  },
    { label: '6 Mois',  mois: 6  },
    { label: '1 An',    mois: 12 },
  ];

  // Colonnes = noms uniques de plans
  colonnes: string[] = [];

  // Map [nomPlan][dureeEnMois] = prix
  table: Record<string, Record<number, number>> = {};

  constructor(private svc: PlanAbonnementService) {}

  ngOnInit() {
    this.svc.getAll(true).subscribe({
      next: (plans) => {
        this.buildTable(plans);
        this.loading = false;
      },
      error: () => {
        this.error   = 'Impossible de charger les offres.';
        this.loading = false;
      }
    });
  }

  private buildTable(plans: PlanAbonnement[]) {
    // Colonnes uniques dans l'ordre d'apparition
    const noms = [...new Set(plans.map(p => p.nom))];
    this.colonnes = noms;

    // Remplir la table
    for (const nom of noms) {
      this.table[nom] = {};
    }
    for (const p of plans) {
      this.table[p.nom][p.dureeEnMois] = p.prix;
    }
  }

  getPrix(nom: string, mois: number): number | null {
    return this.table[nom]?.[mois] ?? null;
  }

  // Vérifie si une colonne a au moins un prix pour les durées affichées
  hasAnyPrix(nom: string): boolean {
    return this.durees.some(d => this.getPrix(nom, d.mois) !== null);
  }
}