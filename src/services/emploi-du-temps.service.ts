// src/app/services/emploi-du-temps.service.ts

import { Injectable }  from '@angular/core';
import { HttpClient }  from '@angular/common/http';
import { Observable }  from 'rxjs';
import { environment } from '../environments/environment';
import {
  CalendrierEvent,
  CreneauResponse,
  CreerCreneauDto,
  CoachSuggestion,
  StatsCoach
} from '../models/emploi-du-temps.model';
import { CoachDisponible } from '@models/coach.model';

@Injectable({ providedIn: 'root' })
export class EmploiDuTempsService {

  private readonly api      = `${environment.apiUrl}/EmploiDuTemps`;
  private readonly coachApi = `${environment.apiUrl}/Coach`;

  constructor(private http: HttpClient) {}

  // ── Calendrier complet (tous les créneaux hebdo) ─────────────
  getCalendrier(coachId?: number): Observable<CalendrierEvent[]> {
    const params: any = {};
    if (coachId != null) params['coachId'] = coachId;
    return this.http.get<CalendrierEvent[]>(`${this.api}/calendrier`, { params });
  }

  // ── Créer un créneau ─────────────────────────────────────────
  creer(dto: CreerCreneauDto): Observable<CreneauResponse> {
    return this.http.post<CreneauResponse>(this.api, dto);
  }

  // ── Supprimer un créneau ─────────────────────────────────────
  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }

  // ── Stats ────────────────────────────────────────────────────
  getStats(): Observable<StatsCoach[]> {
    return this.http.get<StatsCoach[]>(`${this.api}/stats`);
  }

  // ── Autocomplete coach (search) ──────────────────────────────
  searchCoachs(q: string): Observable<CoachSuggestion[]> {
    return this.http.get<CoachSuggestion[]>(
      `${this.coachApi}/search`, { params: { q } }
    );
  }
   getDisponiblesAujourdhui(): Observable<CoachDisponible[]> {
  return this.http.get<CoachDisponible[]>(`${this.api}/disponibles-aujourdhui`);
}
modifier(id: number, dto: CreerCreneauDto): Observable<any> {
    return this.http.put(`${this.api}/${id}`, dto);
  }
}