/*import { Component, OnInit } from '@angular/core';
import { SuperAdminService } from '../../../services/superadmin.service';
import { AuthService } from '../../../services/auth.service';
import { Admin } from '../../../models/admin.model';

@Component({ selector: 'app-sa-dashboard',
  templateUrl: './sa-dashboard.component.html',
  styleUrls: ['./sa-dashboard.component.css'] })
export class SaDashboardComponent implements OnInit {
  nomComplet = '';
  totalAdmins = 0;
  loading = true;

  constructor(private svc: SuperAdminService, private auth: AuthService) {}

  ngOnInit(): void {
    const u = this.auth.getCurrentUser();
    this.nomComplet = u ? `${u.prenom} ${u.nom}` : '';
    this.svc.getAdmins().subscribe({
      next: r  => { this.totalAdmins = r.count; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }
  logout(): void { this.auth.logout(); }
}*/
import { Component, OnInit } from '@angular/core';
import { SuperAdminService } from '../../../services/superadmin.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-sa-dashboard',
  templateUrl: './sa-dashboard.component.html',
  styleUrls: ['./sa-dashboard.component.css']
})
export class SaDashboardComponent implements OnInit {
  nomComplet       = '';
  totalAdmins      = 0;   // uniquement Administrateur
  totalSuperAdmins = 0;   // uniquement SuperAdministrateur
  loading          = true;

  constructor(private svc: SuperAdminService, private auth: AuthService) {}

  ngOnInit(): void {
    const u = this.auth.getCurrentUser();
    this.nomComplet = u ? `${u.prenom} ${u.nom}` : '';

    this.svc.getAdmins().subscribe({
      next: r => {
        this.totalAdmins      = r.admins.filter((a: any) => a.role === 'Administrateur').length;
        this.totalSuperAdmins = r.admins.filter((a: any) => a.role === 'SuperAdministrateur').length;
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  logout(): void { this.auth.logout(); }
}