// services/contact.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';

export interface EnvoyerMessageDto {
  nomPrenom: string;
  email:     string;
  sujet:     string;
  message:   string;
}

export interface MessageResponse {
  id:        number;
  nomPrenom: string;
  email:     string;
  sujet:     string;
  message:   string;
  lu:        boolean;
  envoyeLe:  string;
  membreNom: string | null;
}

@Injectable({ providedIn: 'root' })
export class ContactService {
  private url = `${environment.apiUrl}/Contact`;

  constructor(private http: HttpClient) {}

  envoyer(dto: EnvoyerMessageDto): Observable<MessageResponse> {
    return this.http.post<MessageResponse>(this.url, dto);
  }

  getTous(nonLusSeulement?: boolean): Observable<MessageResponse[]> {
    const params = nonLusSeulement ? '?nonLusSeulement=true' : '';
    return this.http.get<MessageResponse[]>(`${this.url}${params}`);
  }

  getById(id: number): Observable<MessageResponse> {
    return this.http.get<MessageResponse>(`${this.url}/${id}`);
  }

  marquerLu(id: number): Observable<MessageResponse> {
    return this.http.patch<MessageResponse>(`${this.url}/${id}/lu`, {});
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  getStats(): Observable<{ total: number; nonLus: number; lus: number }> {
    return this.http.get<any>(`${this.url}/stats`);
  }
}