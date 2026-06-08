import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '@services/auth.service';

@Injectable({ providedIn: 'root' })
export class HomeRedirectGuard implements CanActivate {

  constructor(private auth: AuthService, private router: Router) {}

  canActivate(): boolean {
    if (!this.auth.isLoggedIn()) return true; // pas de session → affiche login

    const role = this.auth.getRole();
    if (role === 'SuperAdministrateur') this.router.navigate(['/superadmin/dashboard']);
    else if (role === 'Administrateur')  this.router.navigate(['/admin/dashboard']);
    else if (role === 'Membre')          this.router.navigate(['/acceuil']);
    else                                 this.router.navigate(['/acceuil']); 

    return false; // session existe → bloque login, redirige vers dashboard
  }
}