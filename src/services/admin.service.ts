import { Injectable }                       from '@angular/core';
import { HttpClient, HttpHeaders }          from '@angular/common/http';
import { Observable }                       from 'rxjs';
import { environment }                      from '../environments/environment';
import { AuthService }                      from './auth.service';

export interface CreateMembreDto {
  idSalleSport: string;
  nom:          string;
  prenom:       string;
  genre:        string;
  email:        string;
  telephone?:   string;
  taille:       number;
  poids:        number;
}

export interface MembreResponse {
  id:              number;
  idSalleSport:    string;
  nom:             string;
  prenom:          string;
  genre:           string;
  email:           string;
  telephone?:      string;
  taille:          number;
  poids:           number;
  imc:             number;
  photoProfile?:   string;
  dateInscription: string;
}

@Injectable({ providedIn: 'root' })
export class AdminService {

  private api = `${environment.apiUrl}/Administrateur`;

  constructor(private http: HttpClient, private auth: AuthService) {}

  private headers(): HttpHeaders {
    return new HttpHeaders({
      'Authorization': `Bearer ${this.auth.getToken()}`,
      'Content-Type':  'application/json'
    });
  }

  verifierIdSalle(idSalle: string): Observable<any> {
    return this.http.get(
      `${this.api}/verifier-id/${idSalle}`,
      { headers: this.headers() }
    );
  }

  creerMembre(dto: CreateMembreDto): Observable<any> {
    return this.http.post(
      `${this.api}/membres`,
      dto,
      { headers: this.headers() }
    );
  }

  getMembres(search?: string): Observable<any> {
    const params = search ? `?search=${encodeURIComponent(search)}` : '';
    return this.http.get(
      `${this.api}/membres${params}`,
      { headers: this.headers() }
    );
  }

  supprimerMembre(id: number): Observable<any> {
    return this.http.delete(
      `${this.api}/membres/${id}`,
      { headers: this.headers() }
    );
  }

  getStatutIds(): Observable<any> {
    return this.http.get(
      `${this.api}/ids-statut`,
      { headers: this.headers() }
    );
  }
}