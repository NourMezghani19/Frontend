import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { MembreProfil, UpdateMembreDto, ChangePasswordDto } from '@models/membre.model';
export interface MembreStats {
  total: number;
  genre: { homme: number; femme: number };
  creationParMois: { mois: string; count: number }[];
}

@Injectable({ providedIn: 'root' })
export class MembreService {
  private readonly URL     = `${environment.apiUrl}/membres`;
  private readonly BASE_URL = 'http://localhost:5253';

  constructor(private http: HttpClient) {}
  getStats(): Observable<MembreStats> {
    return this.http.get<MembreStats>(`${this.URL}/stats`);
  }
  getProfil(id: number): Observable<MembreProfil> {
    return this.http.get<MembreProfil>(`${this.URL}/${id}`);
  }

  modifierProfil(id: number, dto: UpdateMembreDto): Observable<any> {
    return this.http.put(`${this.URL}/${id}`, dto);
  }

  uploadPhoto(id: number, file: File): Observable<any> {
    const fd = new FormData();
    fd.append('photo', file);
    return this.http.post(`${this.URL}/${id}/photo`, fd);
  }

  supprimerPhoto(id: number): Observable<any> {
    return this.http.delete(`${this.URL}/${id}/photo`);
  }

  changerMotDePasse(dto: ChangePasswordDto): Observable<any> {
    return this.http.put(`${this.URL}/modifier-mot-de-passe`, dto);
  }

  photoUrl(path: string | null | undefined): string {
    if (!path) return 'assets/avatar-default.png';
    if (path.startsWith('http')) return path;
    return `${this.BASE_URL}/${path}`;
  }
}