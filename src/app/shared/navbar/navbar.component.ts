import { Component, OnInit } from '@angular/core';
import { AuthService } from '@services/auth.service';

@Component({
  selector: 'app-admin-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class AdminNavbarComponent implements OnInit {

  nom: string = '';
  prenom: string = '';

  initiale: string = 'A';

  constructor(private auth: AuthService) {}

  ngOnInit(): void {
    const user = this.auth.getCurrentUser();

    if (user) {
      this.nom = user.nom || '';
      this.prenom = user.prenom || '';
      this.initiale = this.nom.charAt(0).toUpperCase();
      this.initiale += this.prenom.charAt(0).toUpperCase();
    }
  }

  logout(): void {
    this.auth.logout();
  }
}