import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../environments/environment';
import { AuthResponse, LoginDto, CurrentUser } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private apiUrl    = `${environment.apiUrl}/Auth`;
  private TOKEN_KEY = 'token';
  private USER_KEY  = 'currentUser';

  private currentUser$ = new BehaviorSubject<CurrentUser | null>(
    this.getUserFromStorage()
  );

  // Flux observable pour les composants
  currentUser = this.currentUser$.asObservable();

  constructor(
    private http:   HttpClient,
    private router: Router
  ) {}

  // ── LOGIN ──────────────────────────────────────────────
  login(dto: LoginDto): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/login`, dto)
      .pipe(
        tap(res => {
          localStorage.setItem(this.TOKEN_KEY, res.token);
          const user: CurrentUser = {
            userId: res.userId, role: res.role,
            nomComplet: res.nomComplet, email: res.email
          };
          localStorage.setItem(this.USER_KEY, JSON.stringify(user));
          this.currentUser$.next(user);
        })
      );
  }

  // ── LOGOUT ─────────────────────────────────────────────
  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.currentUser$.next(null);
    this.router.navigate(['/login']);
  }

  // ── GETTERS ────────────────────────────────────────────
  getToken():       string | null      { return localStorage.getItem(this.TOKEN_KEY); }
  isLoggedIn():     boolean            { return !!this.getToken(); }
  getCurrentUser(): CurrentUser | null { return this.currentUser$.getValue(); }
  getRole():        string | null      { return this.getCurrentUser()?.role ?? null; }
  hasRole(role: string): boolean       { return this.getRole() === role; }

  private getUserFromStorage(): CurrentUser | null {
    const u = localStorage.getItem(this.USER_KEY);
    return u ? JSON.parse(u) : null;
  }
}