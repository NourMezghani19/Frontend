/*import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { Admin, AdminsListResponse, CreateCompteDto } from '../models/admin.model';

@Injectable({ providedIn: 'root' })
export class SuperAdminService {
  private readonly URL = `${environment.apiUrl}/superadmin`;

  constructor(private http: HttpClient) {}

  // GET /api/SuperAdmin/administrateur
  getAdmins(): Observable<AdminsListResponse> {
    return this.http.get<AdminsListResponse>(`${this.URL}/administrateur`);
  }
 
  // GET /api/SuperAdmin/administrateur/{id}
  getAdmin(id: number): Observable<Admin> {
    return this.http.get<Admin>(`${this.URL}/administrateur/${id}`);
  }

  // POST /api/SuperAdmin/comptes — {Nom, Prenom, Email, Telephone, Role, MotDePasse}
  creerCompte(dto: CreateCompteDto): Observable<any> {
    return this.http.post(`${this.URL}/comptes`, dto);
  }

  // DELETE /api/SuperAdmin/admins/{id}
  supprimerAdmin(id: number): Observable<any> {
    return this.http.delete(`${this.URL}/admins/${id}`);
  }
}*/
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { Admin, AdminsListResponse, CreateCompteDto } from '../models/admin.model';

@Injectable({ providedIn: 'root' })
export class SuperAdminService {
  private readonly URL = `${environment.apiUrl}/superadmin`;

  constructor(private http: HttpClient) {}

  // GET /api/superadmin/administrateur → { count, admins }
  getAdmins(): Observable<{ count: number; admins: Admin[] }> {
    return this.http.get<{ count: number; admins: Admin[] }>(`${this.URL}/administrateur`);
  }

  // GET /api/superadmin → { count, superAdmins }
  getSuperAdmins(): Observable<{ count: number; superAdmins: Admin[] }> {
    return this.http.get<{ count: number; superAdmins: Admin[] }>(`${this.URL}/superadmin`);
  }

  // GET /api/superadmin/administrateur/{id}
  getAdmin(id: number): Observable<Admin> {
    return this.http.get<Admin>(`${this.URL}/administrateur/${id}`);
  }

  // GET /api/superadmin/{id}
  getSuperAdmin(id: number): Observable<Admin> {
    return this.http.get<Admin>(`${this.URL}/${id}`);
  }

  // POST /api/superadmin/comptes
  creerCompte(dto: CreateCompteDto): Observable<any> {
    return this.http.post(`${this.URL}/comptes`, dto);
  }

  // DELETE /api/superadmin/admins/{id}
  supprimerAdmin(id: number): Observable<any> {
    return this.http.delete(`${this.URL}/admins/${id}`);
  }
}