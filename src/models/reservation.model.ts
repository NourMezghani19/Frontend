export enum StatutReservation {
  EnAttente = 'EnAttente',
  Confirmee = 'Confirmee',
  Annulee = 'Annulee',
  Rejetee = 'Rejetee' // <-- Assure-toi que cette ligne existe
}
export interface Reservation {
  id: number;
  membreId: number;
  membreNom?: string;    // Ajouté
  membrePrenom?: string; // Ajouté
  sessionId: number;
  nomCours: string;
  jourSemaine?: string;  // Ajouté
  heureDebut?: string; 
  heureFin?: string; 
  dateReservation: string;
  statut: StatutReservation;
  placesRestantes: number;
}

export interface CreateReservationDto {
  sessionId: number;
  membreId:  number;
}

export interface Notification {
  id:          number;
  titre:       string;
  contenu:     string;
  type:        string;          // 'RESERVATION' | 'ANNULATION'
  dateEnvoi:   string;
  lue:         boolean;
  sessionId?:  number;          // ✅ NOUVEAU — lié à la session concernée
  reservationId?: number;       // ✅ NOUVEAU — lié à la réservation (pour annulation)
}