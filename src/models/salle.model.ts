// src/app/models/salle.model.ts

export interface Salle {
  id:           number;
  nom:          string;
  capacite:     number;
  description?: string;
  disponible: boolean; // 👈 Assure-toi que cette ligne existe avec la bonne casse
}

export interface CreateSalleDto {
  nom:          string;
  capacite:     number;
  description?: string;
}

// Ajout de l'enum qui manquait à l'import
export enum OccupancyLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  FULL = 'FULL'
}

export interface EmploiSalle {
  id: number;
  salleId: number;
  jour: string;         // ou Jour
  heureDebut: string;   // ou HeureDebut
  heureFin: string;     // ou HeureFin
  coursNom: string;     // ou CoursNom
  coachNom: string;     // ou CoachNom
  placesDispo: number;  // ou PlacesDispo
  placesTotal: number;  // ou PlacesTotal
}