// src/app/models/cours.model.ts
// cours.model.ts
export enum GenreCours {
  Mixte = 0,
  Homme = 1,
  Femme = 2
}

export interface CreateCoursDto {
  nom:          string;
  capaciteMax:  number;
  genre:        number;   // ← number pas string
  description?: string;
}
export interface Cours {
    id:           number;
    nom:          string;
    description?: string;
    capaciteMax:  number;
    genre:        GenreCours;
    genreLabel:   string;
    actif:        boolean;
    nbSessions:   number;
    dateCreation: string;
}

export interface SessionCours {
    id:                number;
    coursId:           number;
    coursNom:          string;
    coursGenre:        GenreCours;
    coursGenreLabel:   string;
    coursCapaciteMax:  number;
    coachId:           number;
    coachNom:          string;
    coachPrenom:       string;
    coachNomComplet:   string;
    coachSpecialite:   string;
    dateHeure:         string;
    placesDisponibles: number;
    statut:            string;
}

export interface UpdateCoursDto {
    nom?:          string;
    capaciteMax?:  number;
    genre?:        GenreCours;
    description?:  string;
    actif?:        boolean;
}

export interface PlanifierSessionDto {
    coursId:   number;
    coachId:   number;
    dateHeure: string;
}
export interface ModifierHoraireDto {
    nouvelleDate: string;
}


// Réponse après réservation
export interface ReservationResponseDto {
  id:              number;
  membreId:        number;
  sessionId:       number;
  nomCours:        string;
  dateReservation: string;
  statut:          string;
  placesRestantes: number;
}