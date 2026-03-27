import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { Reservation, CreateReservationDto } from '../models/reservation.model';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  // ✅ apiUrl est "http://localhost:5253/api/reservation"
  private apiUrl = `${environment.apiUrl}/reservation`;

  constructor(private http: HttpClient) {}

  /**
   * MÉTHODES MEMBRE
   */
  effectuer(dto: CreateReservationDto): Observable<Reservation> {
    return this.http.post<Reservation>(this.apiUrl, dto);
  }

  getMesReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.apiUrl}/mes-reservations`);
  }

  annulerMaDemande(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/annuler-membre`, {});
  }

  /**
   * MÉTHODES ADMIN (REJET ET CONFIRMATION)
   */

// reservation.service.ts

// ✅ Correction pour éviter le double "reservation" dans l'URL
rejeterReservation(id: number): Observable<any> {
  return this.http.put(`${this.apiUrl}/${id}/rejeter`, {});
}
  // ✅ CORRIGÉ : L'URL sera http://localhost:5253/api/reservation/ID/confirmer
  confirmerReservation(id: number): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}/confirmer`, {});
  }

  getAllReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(this.apiUrl);
  }

  // À utiliser avec prudence : supprime physiquement la ligne
  annulerReservation(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}