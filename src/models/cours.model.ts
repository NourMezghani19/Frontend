// src/app/models/cours.model.ts

export interface Cours {
id: number;
  nom: string;
  description?: string; // Le '?' permet d'éviter l'erreur 'undefined'
  dureeMinutes: number; // Ajouté
  capaciteMax:  number;
  genre:        number;      // 0=Mixte 1=Homme 2=Femme
  genreLabel:   string;
  actif:        boolean;
  nbSessions:   number;
  dateCreation: string;
}

export interface SessionCours {
  id:                number;
  coursId:           number;
  coursNom:          string;
  coursGenre:        string;
  coursGenreLabel:   string;
  coachId:           number;
  coachNom:          string;
  coachPrenom:       string;
  coachNomComplet:   string;
  coachSpecialite:   string;
  dateHeure:         string;
  placesDisponibles: number;
  dureeMinutes: number; // Ajouté
  capaciteMax: number;   // Ajouté
  genre: number;
  statut:            string;
}

export interface CreateCoursDto {
  nom:          string;
  capaciteMax:  number;
  genre:        number;   // 0=Mixte 1=Homme 2=Femme
  description?: string;
}

export interface UpdateCoursDto {
  nom?:         string;
  capaciteMax?: number;
  genre?:       number;
  description?: string;
  actif?:       boolean;
}

export interface PlanifierSessionDto {
  coursId:   number;
  coachId:   number;
  dateHeure: string;
}

export interface ModifierHoraireDto {
  nouvelleDate: string;
}