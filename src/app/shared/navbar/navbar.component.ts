import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';          // ← ajouter
import { AuthService } from '@services/auth.service';

@Component({
  selector: 'app-admin-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class AdminNavbarComponent implements OnInit {

  nom:      string = '';
  prenom:   string = '';
  initiale: string = 'A';

  constructor(
    private auth:   AuthService,
    private router: Router        // ← ajouter
  ) {}

  ngOnInit(): void {
    const user = this.auth.getCurrentUser();
    if (user) {
      this.nom      = user.nom    || '';
      this.prenom   = user.prenom || '';
      this.initiale  = this.nom.charAt(0).toUpperCase();
      this.initiale += this.prenom.charAt(0).toUpperCase();
    }
  }

   // Actif quand on est sur /admin/cours/** ou /admin/sessions/**
  get isCoursActive(): boolean {
    return this.router.url.startsWith('/admin/cours')
        || this.router.url.startsWith('/admin/sessions');
  }
  logout(): void {
    this.auth.logout();
  }
  get isMembresActive(): boolean {
  return this.router.url.startsWith('/admin/membres');
}

get isAvisContactActive(): boolean {
  return this.router.url.startsWith('/admin/messages')
      || this.router.url.startsWith('/admin/avis');
}
}