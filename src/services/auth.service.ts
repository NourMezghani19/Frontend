import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../environments/environment';
import { LoginDto, AuthResponse, CurrentUser } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly URL    = `${environment.apiUrl}/Auth`;
  private readonly TOKEN  = 'pfa_token';
  private readonly USER   = 'pfa_user';

  constructor(private http: HttpClient, private router: Router) {}

  // POST /api/Auth/login — body: {email, motDePasse}
  login(credentials: LoginDto): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.URL}/login`, credentials).pipe(
      tap(res => {
        localStorage.setItem(this.TOKEN, res.token);
        const user: CurrentUser = {
          userId: res.userId,
          nom: res.nom,
          prenom: res.prenom,
          email: res.email,
          role: res.role
        };
        localStorage.setItem(this.USER, JSON.stringify(user));
      })
    );
  }

  // POST /api/Auth/logout — [Authorize]
  logout(): void {
    this.http.post(`${this.URL}/logout`, {}).subscribe();
    localStorage.removeItem(this.TOKEN);
    localStorage.removeItem(this.USER);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getCurrentUser(): CurrentUser | null {
    const data = localStorage.getItem(this.USER);
    return data ? JSON.parse(data) : null;
  }

  getRole(): string | null {
    return this.getCurrentUser()?.role ?? null;
  }
}