// src/app/admin/emploi-salle/emploi-salle.component.ts

import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { SalleService } from '../../../services/salle.service';

@Component({
  selector: 'app-app-emploi-salle',
  templateUrl: './emploi-salle.component.html',
  styleUrls: ['./emploi-salle.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EmploiSalleComponent implements OnInit {
  loading = false;
  error = '';
  showGraphe = false; // Gestionnaire de la modale de répartition
  heures: number[] = Array.from({ length: 18 }, (_, i) => i + 6); // 06h à 23h
  jours = ['LUNDI', 'MARDI', 'MERCREDI', 'JEUDI', 'VENDREDI', 'SAMEDI', 'DIMANCHE'];
  
  salles: any[] = [];
  globalPlanning: any = {};

  constructor(
    private salleService: SalleService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadGlobalData();
  }

  loadGlobalData(): void {
    this.loading = true;
    this.error = '';
    this.cdr.markForCheck();

    // Step 1 : Charger la liste des salles pour les colonnes
    this.salleService.getSalles().subscribe({
      next: (sallesList) => {
        this.salles = sallesList.sort((a, b) => a.nom.localeCompare(b.nom));
        this.initialiserGrilleGlobale();

        if (this.salles.length === 0) {
          this.error = "Aucune salle disponible.";
          this.loading = false;
          this.cdr.markForCheck();
          return;
        }

        // Step 2 : Charger le planning total unifié
        this.salleService.getEmploiGlobal().subscribe({
          next: (allSessions) => {
            if (allSessions && allSessions.length > 0) {
              allSessions.forEach((session: any) => {
                const jour = session.jour || session.Jour;
                const heureDebut = session.heureDebut || session.HeureDebut;
                const salleId = session.salleId || session.SalleId;

                if (jour && heureDebut && salleId) {
                  const jourKey = jour.toUpperCase();
                  const heureKey = parseInt(heureDebut.split(':')[0], 10);

                  // Assigner le cours à la bonne intersection Jour/Heure/Salle
                  if (this.globalPlanning[jourKey] && this.globalPlanning[jourKey][heureKey]) {
                    this.globalPlanning[jourKey][heureKey][salleId] = {
                      coursNom: session.coursNom || session.CoursNom,
                      coachNom: session.coachNom || session.CoachNom,
                      placesDispo: session.placesDispo || session.PlacesDispo || 0,
                      placesTotal: session.placesTotal || session.PlacesTotal || 0
                    };
                  }
                }
              });
            }
            this.loading = false;
            this.cdr.markForCheck();
          },
          error: (err) => {
            console.error(err);
            this.error = "Erreur lors de la récupération du planning unifié.";
            this.loading = false;
            this.cdr.markForCheck();
          }
        });
      },
      error: (err) => {
        console.error(err);
        this.error = "Impossible de charger la liste des salles.";
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  private initialiserGrilleGlobale(): void {
    this.globalPlanning = {};
    this.jours.forEach(j => {
      this.globalPlanning[j] = {};
      this.heures.forEach(h => {
        this.globalPlanning[j][h] = {};
        this.salles.forEach(s => {
          this.globalPlanning[j][h][s.id] = null; // Case vide par défaut
        });
      });
    });
  }
  isSlotVide(jour: string, heure: number): boolean {
  if (!this.globalPlanning[jour] || !this.globalPlanning[jour][heure]) {
    return true;
  }
  // Renvoie vrai si TOUTES les salles sont à null pour ce créneau
  return Object.values(this.globalPlanning[jour][heure]).every(session => session === null);
}
}