// services/plan-abonnement.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PlanAbonnement, CreerPlanDto } from '@models/plan-abonnement.model';

import { environment } from '../environments/environment';

@Injectable({ providedIn: 'root' })
export class PlanAbonnementService {
  private url = `${environment.apiUrl}/PlanAbonnement`;

  constructor(private http: HttpClient) {}

  getAll(actifSeulement?: boolean): Observable<PlanAbonnement[]> {
    const params = actifSeulement ? '?actifSeulement=true' : '';
    return this.http.get<PlanAbonnement[]>(`${this.url}${params}`);
  }

  getById(id: number): Observable<PlanAbonnement> {
    return this.http.get<PlanAbonnement>(`${this.url}/${id}`);
  }

  creer(dto: CreerPlanDto): Observable<PlanAbonnement> {
    return this.http.post<PlanAbonnement>(this.url, dto);
  }

  modifier(id: number, dto: CreerPlanDto): Observable<PlanAbonnement> {
    return this.http.put<PlanAbonnement>(`${this.url}/${id}`, dto);
  }

  toggleActif(id: number): Observable<PlanAbonnement> {
    return this.http.patch<PlanAbonnement>(`${this.url}/${id}/toggle`, {});
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}