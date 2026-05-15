export interface HoraireJour {
  jour: string;
  heureOuverture: string;
  heureFermeture: string;
  estOuvert: boolean;
}

export interface SalleInfoResponse {
  id: number;
  nomSalle: string;
  adresse: string;
  telephone: string;
  lienFacebook: string;
  lienInstagram: string;
  horaires: HoraireJour[];
  actif: boolean;
  updatedAt: string;
}

export interface UpdateInfoGlobaleDto {
  nomSalle?: string;
  adresse?: string;
  telephone?: string;
  lienFacebook?: string;
  lienInstagram?: string;
  actif?: boolean;
}

export interface UpdateHoraireJourDto {
  heureOuverture?: string | null;
  heureFermeture?: string | null;
  estOuvert?: boolean;
}

export interface StatutSalleResponse {
  estOuverte: boolean;
  jourActuel: string;
  heureActuelle: string;
  message: string;
}
export interface GroupeHoraire {
  jours: string[];      
  label: string;         
  heureOuverture: string;
  heureFermeture: string;
  estOuvert: boolean;
}