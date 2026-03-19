import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { environment } from "src/environments/environment";
import { 
  Cours, 
  SessionCours, 
  PlanifierSessionDto, 
  ModifierHoraireDto, 
  GenreCours 
} from "@models/cours.model";

@Injectable({ providedIn: "root" })
export class CoursService {
    private readonly api = `${environment.apiUrl}/Cours`;

    constructor(private http: HttpClient) {}

    // --- PARTIE COURS ---

    getCours(search?: string, genre?: GenreCours): Observable<Cours[]> {
        const params: any = {};
        if (search) params["search"] = search;
        if (genre)  params["genre"]  = genre;
        return this.http.get<Cours[]>(this.api, { params });
    }

    getCoursById(id: number): Observable<Cours> {
        return this.http.get<Cours>(`${this.api}/${id}`);
    }

    createCours(dto: any): Observable<Cours> {
        return this.http.post<Cours>(this.api, dto);
    }

    updateCours(id: number, dto: any): Observable<any> {
        return this.http.put(`${this.api}/${id}`, dto);
    }

    deleteCours(id: number): Observable<void> {
        return this.http.delete<void>(`${this.api}/${id}`);
    }

    // --- PARTIE SESSIONS ---

    // Récupérer les sessions d'un cours spécifique
    getSessionsByCours(coursId: number): Observable<SessionCours[]> {
        return this.http.get<SessionCours[]>(`${this.api}/${coursId}/sessions`);
    }

    planifierSession(dto: PlanifierSessionDto): Observable<SessionCours> {
        return this.http.post<SessionCours>(`${this.api}/sessions`, dto);
    }

    annulerSession(id: number): Observable<any> {
        return this.http.put(`${this.api}/sessions/${id}/annuler`, {});
    }

    modifierHoraire(id: number, dto: ModifierHoraireDto): Observable<SessionCours> {
        return this.http.put<SessionCours>(`${this.api}/sessions/${id}/horaire`, dto);
    }

    // Pour les membres
    getDisponibles(): Observable<SessionCours[]> {
        return this.http.get<SessionCours[]>(`${this.api}/disponibles`);
    }
}