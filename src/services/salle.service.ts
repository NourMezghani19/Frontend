// src/services/salle.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Salle, CreateSalleDto, EmploiSalle } from '@models/salle.model';

@Injectable({
  providedIn: 'root'
})
export class SalleService {
  // Adaptation de l'URL selon la configuration de votre API Gateway / Backend
private readonly apiUrl = `${environment.apiUrl}/salle`;
  constructor(private http: HttpClient) {}

  /* ── GESTION DES SALLES CRUD ───────────────────────────────── */

  /**
   * Récupère la liste de toutes les salles physiques
   */
  getSalles(): Observable<Salle[]> {
    return this.http.get<Salle[]>(this.apiUrl);
  }
  getEmploiGlobal(): Observable<any[]> {
  return this.http.get<any[]>(`${this.apiUrl}/emploi-global`);
}

  /**
   * Crée une nouvelle salle de cours / fitness
   */
  createSalle(dto: CreateSalleDto): Observable<Salle> {
    return this.http.post<Salle>(this.apiUrl, dto);
  }

  /**
   * Supprime une salle par son identifiant unique
   */
  deleteSalle(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  /* ── GESTION DE L'EMPLOI DU TEMPS ─────────────────────────── */

  /**
   * Récupère le planning hebdomadaire complet d'une salle spécifique
   */
  getEmploiSalle(salleId: number): Observable<EmploiSalle[]> {
    return this.http.get<EmploiSalle[]>(`${this.apiUrl}/${salleId}/emploi`);
  }

  /* ── METRICS & HELPERS UTILITAIRES ────────────────────────── */

  /**
   * Convertit une chaîne de caractères horaire (ex: "08:30" ou "14:00") en entier (heure)
   */
  private heureToInt(heureStr: string): number {
    if (!heureStr) return 0;
    const [heures] = heureStr.split(':');
    return parseInt(heures, 10);
  }

  /**
   * Calcule le nombre d'heures (slots) qu'occupe une session dans le planning
   * (Utilisé pour définir les spans ou hauteurs d'affichage si nécessaire)
   */
  calculerDuree(session: EmploiSalle): number {
    if (!session.heureFin || !session.heureDebut) return 1;
    return this.heureToInt(session.heureFin) - this.heureToInt(session.heureDebut) || 1;
  }
}