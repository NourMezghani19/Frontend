export type StatutReservation = 'Confirmee' | 'Annulee' | 'EnAttente';

export interface Reservation {
  id:              number;
  membreId:        number;
  sessionId:       number;
  nomCours:        string;
  dateReservation: string;
  statut:          StatutReservation;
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