import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs/internal/Observable";
import { environment } from "src/environments/environment.prod";

@Injectable({ providedIn: 'root' })
export class AdminService {
  private url = `${environment.apiUrl}/admin`;

  constructor(private http: HttpClient) {}

  getMembres(): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.url}/membres`
    );
    // JWT ajouté auto par AuthInterceptor ↑
  }

  supprimerMembre(id: number) {
    return this.http.delete(
      `${this.url}/membres/${id}`
    );
  }
}