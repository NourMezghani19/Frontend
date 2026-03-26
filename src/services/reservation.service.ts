import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { Reservation, CreateReservationDto } from '../models/reservation.model';

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private readonly URL = `${environment.apiUrl}/reservation`;

  constructor(private http: HttpClient) {}

  effectuer(dto: CreateReservationDto): Observable<any> {
    return this.http.post(`${this.URL}`, dto);
  }

  annuler(id: number): Observable<any> {
    return this.http.delete(`${this.URL}/${id}`);
  }

  getMesReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.URL}/mes-reservations`);
  }
}