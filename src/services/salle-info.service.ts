import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import {
  SalleInfoResponse,
  UpdateInfoGlobaleDto,
  UpdateHoraireJourDto,
  StatutSalleResponse
} from '../models/salle-info.model';

@Injectable({ providedIn: 'root' })
export class SalleInfoService {

  private readonly api = `${environment.apiUrl}/SalleInformation`;

  constructor(private http: HttpClient) {}

  getInfo(): Observable<SalleInfoResponse> {
    return this.http.get<SalleInfoResponse>(this.api);
  }

  getStatut(): Observable<StatutSalleResponse> {
    return this.http.get<StatutSalleResponse>(`${this.api}/statut`);
  }

  updateInfo(dto: UpdateInfoGlobaleDto): Observable<SalleInfoResponse> {
    return this.http.patch<SalleInfoResponse>(`${this.api}/info`, dto);
  }

  updateHoraire(jour: string, dto: UpdateHoraireJourDto): Observable<SalleInfoResponse> {
      return this.http.patch<SalleInfoResponse>(`${this.api}/horaire/${jour}`, dto);
  }
  initSalle(): Observable<SalleInfoResponse> {
    return this.http.post<SalleInfoResponse>(`${this.api}/init`, {});
  }
}