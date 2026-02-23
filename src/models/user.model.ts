export interface LoginDto {
  email:      string;
  motDePasse: string;
}

// Ce que .NET 9 retourne après login :
export interface AuthResponse {
  token:      string;
  role:       string;
  userId:     number;
  nomComplet: string;
  email:      string;
}

// Stocké dans localStorage (sans token) :
export interface CurrentUser {
  userId:     number;
  role:       string;
  nomComplet: string;
  email:      string;
}