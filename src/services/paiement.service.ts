import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import {
  PaiementResponse,
  FiltragePaiement,
  StatJournalier
} from '@models/paiement.model';

@Injectable({ providedIn: 'root' })
export class PaiementService {
  private api = `${environment.apiUrl}`;

  constructor(private http: HttpClient) {}

  // Admin : liste avec filtres
  getTous(filtre: FiltragePaiement = {}): Observable<PaiementResponse[]> {
    let params = new HttpParams();
    if (filtre.membreId)  params = params.set('membreId',  filtre.membreId);
    if (filtre.dateDebut) params = params.set('dateDebut', filtre.dateDebut);
    if (filtre.dateFin)   params = params.set('dateFin',   filtre.dateFin);
    if (filtre.annee)     params = params.set('annee',     filtre.annee);
    if (filtre.mois)      params = params.set('mois',      filtre.mois);
    if (filtre.statut)    params = params.set('statut',    filtre.statut);
    return this.http.get<PaiementResponse[]>(`${this.api}/paiement`, { params });
  }

  // Admin : stats journalières
  getStats(annee?: number, mois?: number): Observable<StatJournalier[]> {
    let params = new HttpParams();
    if (annee) params = params.set('annee', annee);
    if (mois)  params = params.set('mois',  mois);
    return this.http.get<StatJournalier[]>(`${this.api}/paiement/stats`, { params });
  }

  // Admin : valider un paiement
  valider(id: number): Observable<PaiementResponse> {
    return this.http.put<PaiementResponse>(`${this.api}/paiement/${id}/valider`, {});
  }

  // Membre : son historique
  getMesPaiements(annee?: number): Observable<PaiementResponse[]> {
    let params = new HttpParams();
    if (annee) params = params.set('annee', annee);
    return this.http.get<PaiementResponse[]>(`${this.api}/paiement/mes-paiements`, { params });
  }
}