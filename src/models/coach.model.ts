export interface Coach {
    id:           number;
    nom:          string;
    prenom:       string;
    nomComplet:   string;
    email:        string;
    telephone?:   string;
    specialite:   string;
    disponible:   boolean;
    photoUrl?:    string;
    nbSessions:   number;
    dateCreation: string;
}
export interface CalendrierEvent {
  edtId     : number;
  coachId   : number;  // ← nécessaire pour modifier
  jour      : string;
  title     : string;
  color     : string;
  heureDebut: string;
  heureFin  : string;
}
export interface CreateCoachDto {
    nom:        string;
    prenom:     string;
    specialite: string;
    email:      string;
    telephone?: string;
    photoUrl?:  string | null;  // ← base64 ou null
}
export type UpdateCoachDto = Partial<CreateCoachDto> ;
export interface CoachDisponible {
  coachId:   number;
  prenom:    string;
  nom:       string;
  photo?:    string | null;
  specialite?: string;
  creneaux:  PlageHoraire[];
  estEnSession?: boolean;
}
 
export interface PlageHoraire {
  heureDebut: string;   // "HH:mm"
  heureFin:   string;
  note?:      string;
}