import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {

  currentUser: any = null;

  constructor(private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.currentUser = this.auth.getCurrentUser();
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(() => this.currentUser = this.auth.getCurrentUser());
  }

  get role(): string | null {
    return this.currentUser?.role ?? null;
  }

  get initiales(): string {
    if (!this.currentUser) return '';
    return (this.currentUser.prenom?.[0] ?? '').toUpperCase()
         + (this.currentUser.nom?.[0]   ?? '').toUpperCase();
  }

  logout(): void { this.auth.logout(); }
}