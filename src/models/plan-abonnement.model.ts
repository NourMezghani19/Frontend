// models/plan-abonnement.model.ts
export interface PlanAbonnement {
  id: number;
  nom: string;
  description?: string;
  dureeEnMois: number;
  dureeLibelle: string;
  prix: number;
  estActif: boolean;
  creeLe: string;
  modifieLe: string;
}

export interface CreerPlanDto {
  nom: string;
  description?: string;
  dureeEnMois: number;
  prix: number;
  estActif: boolean;
}