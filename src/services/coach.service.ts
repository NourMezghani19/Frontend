// src/app/services/coach.service.ts
import { Injectable }    from '@angular/core';
import { HttpClient }    from '@angular/common/http';
import { Observable }    from 'rxjs';
import { environment }   from '../environments/environment';
import { Coach, CreateCoachDto, UpdateCoachDto } from '../models/coach.model';
import { CreerCreneauDto } from '@models/emploi-du-temps.model';

@Injectable({ providedIn: 'root' })
export class CoachService {

    private readonly api = `${environment.apiUrl}/Coach`;

    constructor(private http: HttpClient) {}

    // GET ALL
    getCoachs(): Observable<Coach[]> {
        return this.http.get<Coach[]>(this.api);
    }

    // GET BY ID
    getCoach(id: number): Observable<Coach> {
        return this.http.get<Coach>(`${this.api}/${id}`);
    }

    // CREATE
    createCoach(dto: CreateCoachDto): Observable<Coach> {
        return this.http.post<Coach>(this.api, dto);
    }

    // UPDATE
    updateCoach(id: number, dto: UpdateCoachDto): Observable<Coach> {
        return this.http.put<Coach>(`${this.api}/${id}`, dto);
    }

    // DELETE
    deleteCoach(id: number): Observable<void> {
        return this.http.delete<void>(`${this.api}/${id}`);
    }
    //Modifier status
     toggleDisponibilite(id: number): Observable<Coach> {
        return this.http.patch<Coach>(`${this.api}/${id}/disponibilite`, {});
    }
  
}
    