
export type JourSemaine =
  | 'Lundi' | 'Mardi' | 'Mercredi' | 'Jeudi'
  | 'Vendredi' | 'Samedi' | 'Dimanche';

export const JOURS: JourSemaine[] = [
  'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'
];

export const JOURS_MAP: Record<JourSemaine, number> = {
  Dimanche: 0, Lundi: 1, Mardi: 2, Mercredi: 3,
  Jeudi: 4, Vendredi: 5, Samedi: 6
};

export const HEURES: number[] = Array.from({ length: 19 }, (_, i) => i + 6); // 6h → 00h (24)

export const COULEURS = [
  '#e03030', '#4f8ef7', '#3ecf8e', '#f7934f',
  '#c084fc', '#f7d44f', '#38bdf8', '#fb7185'
];
export interface CalendrierEvent {
  id      : string;
  edtId   : number;
  title   : string;
  coachId : number;
  jour    : JourSemaine;
  heureDebut: string;  
  heureFin  : string;   
  note    ?: string;
  color   : string;
  photo   ?: string;
}

export interface CreneauResponse {
  id        : number;
  coachId   : number;
  coachNom  : string;
  coachPhoto?: string;
  jour      : string;
  heureDebut: string;
  heureFin  : string;
  note      ?: string;
  creeLe    : string;
}

export interface CreerCreneauDto {
  coachId   : number;
  jour      : number;      
  heureDebut: string;       
  heureFin  : string;       
  note      ?: string;
}

export interface CoachSuggestion {
  id        : number;
  prenom    : string;
  nom       : string;
  nomComplet: string;
  photoUrl ?: string;
  specialite: string;
}


export interface StatsCoach {
  coachId         : number;
  coachNom        : string;
  nbCreneaux      : number;
  heuresParSemaine: number;
}

export interface Slot {
  jour : JourSemaine;
  heure: number;           
}