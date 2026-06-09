import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import {
  AbonnementResponse,
  AffecterAbonnementDto,
  PlanAbonnement
} from '@models/abonnement.model';

@Injectable({ providedIn: 'root' })
export class AbonnementService {
  private api = `${environment.apiUrl}`;

  constructor(private http: HttpClient) {}

  // Admin : affecter abonnement à un membre
  affecter(dto: AffecterAbonnementDto): Observable<AbonnementResponse> {
    return this.http.post<AbonnementResponse>(`${this.api}/abonnement/affecter`, dto);
  }

  // Admin : liste tous les abonnements
  getTous(membreId?: number): Observable<AbonnementResponse[]> {
    let params = new HttpParams();
    if (membreId) params = params.set('membreId', membreId);
    return this.http.get<AbonnementResponse[]>(`${this.api}/abonnement`, { params });
  }

  // Membre : son abonnement actif
  getMonAbonnement(): Observable<AbonnementResponse | null> {
    return this.http.get<AbonnementResponse | null>(`${this.api}/abonnement/mon-abonnement`);
  }

  // Plans disponibles (pour le select dans le modal)
  getPlans(): Observable<PlanAbonnement[]> {
    return this.http.get<PlanAbonnement[]>(`${this.api}/planabonnement?actifSeulement=true`);
  }
}