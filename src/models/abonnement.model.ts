export interface AbonnementResponse {
  id: number;
  membreId: number;
  membreNom: string;
  membreEmail: string;
  planId: number;
  planNom: string;
  dureeEnMois: number;
  dureeLibelle: string;
  prix: number;
  dateDebut: string;
  dateFin: string;
  statut: 'Actif' | 'Expire' | 'Suspendu' | 'Annule';
  joursRestants: number;
  creeLe: string;
}

export interface AffecterAbonnementDto {
  membreId: number;
  planAbonnementId: number;
  dateDebut?: string;
}

export interface PlanAbonnement {
  id: number;
  nom: string;
  description?: string;
  dureeEnMois: number;
  dureeLibelle: string;
  prix: number;
  estActif: boolean;
}