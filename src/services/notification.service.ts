import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { Notification } from '@models/reservation.model';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly URL = `${environment.apiUrl}/notifications`;

  constructor(private http: HttpClient) {}

  getByMembre(membreId: number): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${this.URL}/membre/${membreId}`);
  }

  getNonLues(membreId: number): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${this.URL}/membre/${membreId}/non-lues`);
  }

  marquerLue(id: number): Observable<any> {
    return this.http.patch(`${this.URL}/${id}/lue`, {});
  }

  toutMarquerLu(membreId: number): Observable<any> {
    return this.http.patch(`${this.URL}/membre/${membreId}/tout-lire`, {});
  }


// Nouveau : marquer lue via PUT /api/notification/{id}/lue (endpoint du nouveau controller)
marquerLueApi(id: number): Observable<any> {
  return this.http.put(`${environment.apiUrl}/notification/${id}/lue`, {});
}

// Nouveau : récupérer notifications via le nouveau endpoint
getMesNotificationsApi(): Observable<any[]> {
  return this.http.get<any[]>(`${environment.apiUrl}/notification`);
}
}