export interface AvisResponse {
  id: number;
  membreId: number | null;
  auteurNom: string;
  estAnonyme: boolean;
  commentaire: string;
  note: number;
  estBloque: boolean;
  creeLe: string;
}

export interface CreerAvisDto {
  commentaire: string;
  note: number;
  nomAnonyme?: string;
}