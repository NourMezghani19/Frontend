export interface PaiementResponse {
  id: number;
  reference: string;
  membreId: number;
  membreNom: string;
  membreEmail: string;
  abonnementId: number;
  planNom: string;
  montant: number;
  statut: 'EnAttente' | 'Valide' | 'Refuse' | 'Rembourse';
  datePaiement: string;
  creeLe: string;
}

export interface FiltragePaiement {
  dateDebut?: string;
  dateFin?: string;
  annee?: number;
  mois?: number;
  membreId?: number;
  statut?: string;
}

export interface StatJournalier {
  jour: string;
  totalMontant: number;
  nombrePaiements: number;
}