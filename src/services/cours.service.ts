import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { 
  Cours, 
  SessionCours, 
  CreateCoursDto,
  UpdateCoursDto, 
  PlanifierSessionDto,
  ModifierHoraireDto 
} from '../models/cours.model'; // Ajuste le chemin si nécessaire

@Injectable({ providedIn: 'root' })
export class CoursService {

  private readonly api = `${environment.apiUrl}/Cours`;

  constructor(private http: HttpClient) {}

  // ── Super Admin + Admin ───────────────────────────
  getCours(search?: string, genre?: number): Observable<Cours[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (genre !== undefined && genre !== null) params = params.set('genre', genre.toString());
    
    return this.http.get<Cours[]>(this.api, { params });
  }

  getCoursById(id: number): Observable<Cours> {
    return this.http.get<Cours>(`${this.api}/${id}`);
  }

  getSessionsByCours(coursId: number): Observable<SessionCours[]> {
    return this.http.get<SessionCours[]>(`${this.api}/${coursId}/sessions`);
  }

  // ── Super Admin ───────────────────────────────────
  createCours(dto: CreateCoursDto): Observable<Cours> {
    return this.http.post<Cours>(this.api, dto);
  }

  updateCours(id: number, dto: UpdateCoursDto): Observable<void> {
    return this.http.put<void>(`${this.api}/${id}`, dto);
  }

  deleteCours(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }

  planifierSession(dto: PlanifierSessionDto): Observable<SessionCours> {
    return this.http.post<SessionCours>(`${this.api}/sessions`, dto);
  }

  // ── Admin ─────────────────────────────────────────
  annulerSession(id: number): Observable<void> {
    return this.http.put<void>(`${this.api}/sessions/${id}/annuler`, {});
  }

  modifierHoraire(id: number, dto: ModifierHoraireDto): Observable<void> {
    return this.http.put<void>(`${this.api}/sessions/${id}/horaire`, dto);
  }

  // ── Membre — filtre genre via JWT auto ────────────
  getSessionsDisponibles(): Observable<SessionCours[]> {
    return this.http.get<SessionCours[]>(`${this.api}/disponibles`);
  }
  // modifier statut
  toggleActif(id: number): Observable<Cours> {
    return this.http.patch<Cours>(`${this.api}/${id}/actif`, {});
}
}