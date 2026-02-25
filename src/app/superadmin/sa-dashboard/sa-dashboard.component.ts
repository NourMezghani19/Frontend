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
  totalAdmins      = 0;
  totalSuperAdmins = 0;
  loading          = true;

  private loadedCount = 0; // compteur pour savoir quand les 2 appels sont finis

  constructor(private svc: SuperAdminService, private auth: AuthService) {}

  ngOnInit(): void {
    const u = this.auth.getCurrentUser();
    this.nomComplet = u ? `${u.prenom} ${u.nom}` : '';

    // ✅ Appel 1 — admins
    this.svc.getAdmins().subscribe({
      next: r => {
        this.totalAdmins = r.count ?? r.admins?.length ?? 0;
        this.checkDone();
      },
      error: () => { this.checkDone(); }
    });

    // ✅ Appel 2 — superadmins
    this.svc.getSuperAdmins().subscribe({
      next: r => {
        this.totalSuperAdmins = r.count ?? r.superAdmins?.length ?? 0;
        this.checkDone();
      },
      error: () => { this.checkDone(); }
    });
  }

  // loading = false uniquement quand les 2 appels sont terminés
  private checkDone(): void {
    this.loadedCount++;
    if (this.loadedCount >= 2) this.loading = false;
  }

  logout(): void { this.auth.logout(); }
}