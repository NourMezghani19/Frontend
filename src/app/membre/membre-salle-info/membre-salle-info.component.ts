import { Component, OnInit } from '@angular/core';
import { SalleInfoService } from '../../../services/salle-info.service';
import {
  SalleInfoResponse,
  StatutSalleResponse,
  HoraireJour,
  GroupeHoraire
} from '../../../models/salle-info.model';

@Component({
  selector: 'app-membre-salle-info',
  templateUrl: './membre-salle-info.component.html',
  styleUrls: ['./membre-salle-info.component.css']
})
export class MembreSalleInfoComponent implements OnInit {

  loading = false;
  error   = '';

  salle:  SalleInfoResponse | null = null;
  statut: StatutSalleResponse | null = null;

  // ← remplace les 3 anciennes propriétés par celle-ci
  groupesHoraires: GroupeHoraire[] = [];

  constructor(private salleService: SalleInfoService) {}

  ngOnInit(): void {
    this.loading = true;
    this.salleService.getInfo().subscribe({
      next: (data) => {
        this.salle = data;
        this.buildHoraires(data.horaires);
        this.loading = false;
      },
      error: () => {
        this.error   = 'Impossible de charger les informations';
        this.loading = false;
      }
    });
    this.salleService.getStatut().subscribe({
      next:  (s) => this.statut = s,
      error: ()  => {}
    });
  }

  private buildHoraires(horaires: HoraireJour[]): void {
    // Ordre fixe de la semaine
    const ordre = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];

    // Trier les horaires selon l'ordre de la semaine
    const tries = ordre
      .map(j => horaires.find(h => h.jour === j))
      .filter((h): h is HoraireJour => !!h);

    const groupes: GroupeHoraire[] = [];

    for (const h of tries) {
      const dernier = groupes[groupes.length - 1];

      // Même horaire que le groupe précédent ? → on fusionne
      const memeHoraire =
        dernier &&
        dernier.heureOuverture === h.heureOuverture &&
        dernier.heureFermeture === h.heureFermeture &&
        dernier.estOuvert      === h.estOuvert;

      if (memeHoraire) {
        dernier.jours.push(h.jour);
        dernier.label = this.buildLabel(dernier.jours);
      } else {
        groupes.push({
          jours:          [h.jour],
          label:          this.capitalize(h.jour),
          heureOuverture: h.heureOuverture,
          heureFermeture: h.heureFermeture,
          estOuvert:      h.estOuvert
        });
      }
    }

    this.groupesHoraires = groupes;
  }

  // "lundi, mardi, mercredi" → "Lundi – Mercredi"
  private buildLabel(jours: string[]): string {
    if (jours.length === 1) return this.capitalize(jours[0]);
    return `${this.capitalize(jours[0])} – ${this.capitalize(jours[jours.length - 1])}`;
  }

  private capitalize(s: string): string {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
}