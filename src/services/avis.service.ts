import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AvisResponse, CreerAvisDto } from '../models/avis.model';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AvisService {

  private url = `${environment.apiUrl}/Avis`;

  constructor(private http: HttpClient) {}

  // ==========================
  // Public
  // ==========================

  getVisibles(): Observable<AvisResponse[]> {
    return this.http.get<AvisResponse[]>(this.url);
  }

  creerAnonyme(dto: CreerAvisDto): Observable<AvisResponse> {
    return this.http.post<AvisResponse>(
      `${this.url}/anonyme`,
      dto
    );
  }

  // ==========================
  // Membre connecté
  // ==========================

  getMesAvis(): Observable<AvisResponse[]> {
  return this.http.get<AvisResponse[]>(
    `${this.url}/mes-avis`
  );
}

  creerMembre(dto: CreerAvisDto): Observable<AvisResponse> {
    return this.http.post<AvisResponse>(
      `${this.url}/membre`,
      dto
    );
  }

  modifier(id: number, dto: CreerAvisDto): Observable<AvisResponse> {
    return this.http.put<AvisResponse>(
      `${this.url}/${id}`,
      dto
    );
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.url}/${id}`
    );
  }

  // ==========================
  // Admin
  // ==========================

  getTous(): Observable<AvisResponse[]> {
    return this.http.get<AvisResponse[]>(
      `${this.url}/admin`
    );
  }

  toggleBloque(id: number): Observable<AvisResponse> {
    return this.http.patch<AvisResponse>(
      `${this.url}/${id}/toggle-blocage`,
      {}
    );
  }

  supprimerAdmin(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.url}/admin/${id}`
    );
  }

  getStats(): Observable<{
    total: number;
    bloques: number;
    visibles: number;
    moyenneNote: number;
  }> {
    return this.http.get<{
      total: number;
      bloques: number;
      visibles: number;
      moyenneNote: number;
    }>(`${this.url}/stats`);
  }
}