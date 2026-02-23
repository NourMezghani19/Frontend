export interface LoginDto {
  email:      string;
  motDePasse: string;
}

// Ce que .NET 9 retourne après login :
export interface AuthResponse {
  token: string;
  role: string;
  userId: number;
  nom: string;
  prenom: string;
  email: string;
  expiration: string;
  message: string;
}

// Stocké dans localStorage (sans token) :
export interface CurrentUser {
  userId:     number;
  role:       string;
  nom: string;
  prenom: string;
  email:      string;
}