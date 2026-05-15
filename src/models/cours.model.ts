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
  jourSemaine: string;  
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
  jourSemaine: string; 
  heure: string;           // <--- CETTE LIGNE EST MANQUANTE OU MAL ORTHOGRAPHIÉE
  heureDebut: string; // Ajouté pour le suivi
  heureFin: string;
  placesDisponibles: number;
  dureeMinutes: number; // Ajouté
  capaciteMax: number;   // Ajouté
  genre: number;
  statut:            string;
  salleNom?: string; // 🟢 ASSURE-TOI QUE CETTE LIGNE EXISTE (ou salleNom selon ton modèle Angular)
}

export interface CreateCoursDto {
  nom:          string;
  capaciteMax:  number;
  genre:        number;   // 0=Mixte 1=Homme 2=Femme
  description?: string;
  jourSemaine?: string;
  
}

export interface UpdateCoursDto {
  nom?:         string;
  capaciteMax?: number;
  genre?:       number;
  description?: string;
  actif?:       boolean;
  jourSemaine?: string;
}

export interface PlanifierSessionDto {
  coursId:   number;
  coachId:   number;
  salleId?:   number | null; // Permet de ne pas forcer la salle à l'avenir
  jourSemaine: string; 
  heureDebut: string; // Format YYYY-MM-DD
  heureFin: string;   // Format YYYY-MM-DD
}

export interface ModifierHoraireDto {
  nouveauJour: string;
  nouvelleHeureDebut:string ;
  }