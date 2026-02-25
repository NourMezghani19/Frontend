export interface Admin {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone: string | null;
  dateCreation: string;
}

// CreateCompteDto.cs — role: 'Administrateur' ou 'SuperAdministrateur'
export interface CreateCompteDto {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  role: string;
  motDePasse: string;
}

// Réponse de GET /api/SuperAdmin/administrateur
export interface AdminsListResponse {
  count: number;
  admins: Admin[];
}
export interface SuperAdminsListResponse {
  count: number;
  superAdmins: Admin[];
}