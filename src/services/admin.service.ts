import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { MembresListResponse, CreateMembreDto, VerifIdResult } from '../models/membre.model';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly URL = `${environment.apiUrl}/Administrateur`;

  constructor(private http: HttpClient) {}

  // GET /api/Admin/verifier-id/{idSalle}
  verifierIdSalle(idSalle: string): Observable<VerifIdResult> {
    return this.http.get<VerifIdResult>(`${this.URL}/verifier-id/${idSalle}`);
  }

  // GET /api/Admin/membres?search=xxx
  getMembres(search?: string): Observable<MembresListResponse> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    return this.http.get<MembresListResponse>(`${this.URL}/membres`, { params });
  }

  // POST /api/Admin/membres — body: CreateMembreDto
  creerMembre(dto: CreateMembreDto): Observable<any> {
    return this.http.post(`${this.URL}/membres`, dto);
  }
}