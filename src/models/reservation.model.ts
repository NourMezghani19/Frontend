export enum StatutReservation {
  EnAttente = 'EnAttente',
  Confirmee = 'Confirmee',
  Annulee = 'Annulee',
  Rejetee = 'Rejetee' 
}
export interface Reservation {
  id: number;
  membreId: number;
  membreNom?: string;    
  membrePrenom?: string; 
  sessionId: number;
  nomCours: string;
  jourSemaine?: string;  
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
  type:        string;         
  dateEnvoi:   string;
  lue:         boolean;
  sessionId?:  number;          
  reservationId?: number;       
}