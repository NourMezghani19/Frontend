import { Component, HostListener, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { AuthService } from '@services/auth.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-super-navbar',
  templateUrl: './super-navbar.component.html',
  styleUrls: ['./super-navbar.component.css']  
})
export class SuperNavbarComponent implements OnInit {
  currentUser: any = null;
  equipeOpen = false;
  coursOpen = false;

  constructor(private auth: AuthService, private router: Router) {}
@HostListener('document:click', ['$event'])
onDocumentClick(e: MouseEvent): void {
  const target = e.target as HTMLElement;
  if (!target.closest('.dropdown')) {
    this.equipeOpen = false;
    this.coursOpen  = false;
  }
}
  ngOnInit(): void {
    this.currentUser = this.auth.getCurrentUser();
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(() => {
        this.currentUser = this.auth.getCurrentUser();
      });
  }

  get isCoursActive(): boolean {
    return this.router.url.startsWith('/superadmin/cours')
        || this.router.url.startsWith('/superadmin/sessions')
  }

  get isEquipeActive(): boolean {
    return this.router.url.startsWith('/superadmin/admins')
        || this.router.url.startsWith('/superadmin/super-list')
        || this.router.url.startsWith('/superadmin/coachs');
  }

  logout(): void { this.auth.logout(); }
}