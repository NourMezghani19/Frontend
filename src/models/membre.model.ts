// MembreProfilDto.cs → utilisé par Emna (GET /api/membres/{id})
export interface MembreProfil {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone: string | null;
  taille: number;
  poids: number;
  photoProfile: string | null;
  dateInscription: string;
  iMC: number;
  categorieIMC: string;
}

// MembreResponseDto.cs → utilisé par Nour (liste admin)
export interface MembreResponse {
  id: number;
  idSalleSport: string;
  nom: string;
  prenom: string;
  genre: string; // <-- Ajout ici

  email: string;
  telephone: string | null;
  taille: number;
  poids: number;
  photoProfile: string | null;
  dateInscription: string;
}

// Réponse de GET /api/Admin/membres
export interface MembresListResponse {
  count: number;
  search: string;
  membres: MembreResponse[];
}

// CreateMembreDto.cs → body POST /api/Admin/membres
export interface CreateMembreDto {
  idSalleSport: string;
  nom: string;
  prenom: string;
  genre: 'homme' | 'femme' ;

  email: string;
  telephone: string;
  taille: number;
  poids: number;
}

// Réponse verifier-id
export interface VerifIdResult {
  valide: boolean;
  message: string;
}

// UpdateMembreDto.cs → body PUT /api/membres/{id}
export interface UpdateMembreDto {
  nom: string;
  prenom: string;
  telephone: string;
  taille: number;
  poids: number;
}

// ChangePasswordDto.cs → body PUT /api/membres/modifier-mot-de-passe
export interface ChangePasswordDto {
  ancienMotDePasse: string;
  nouveauMotDePasse: string;
  confirmationMotDePasse: string;
}