import { Component, OnInit } from '@angular/core';
import { AdminService } from '../../services/admin.service';
import { AuthService } from '../../services/auth.service';

@Component({ selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css'] })
export class AdminDashboardComponent implements OnInit {
  nomComplet   = '';
  totalMembres = 0;
  loading      = true;

  constructor(private svc: AdminService, private auth: AuthService) {}

  ngOnInit(): void {
    const u = this.auth.getCurrentUser();
    this.nomComplet = u ? `${u.prenom} ${u.nom}` : '';
    this.svc.getMembres().subscribe({
      next: r  => { this.totalMembres = r.count; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }
  logout(): void { this.auth.logout(); }
}