import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html'
})
export class AppComponent implements OnInit {

  isLoggedIn  = false;
  role        = '';
  currentUser: any = null;

  constructor(private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    // Se déclenche à CHAQUE changement de route
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(() => this.refresh());
  }

  refresh(): void {
    this.isLoggedIn  = this.auth.isLoggedIn();
    this.role        = this.auth.getRole() ?? '';
    this.currentUser = this.auth.getCurrentUser();
  }

  logout(): void {
    this.auth.logout();
  }
}