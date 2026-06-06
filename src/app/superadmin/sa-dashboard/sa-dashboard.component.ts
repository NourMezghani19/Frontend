import { Component, OnInit } from '@angular/core';
import { SuperAdminService } from '@services/superadmin.service';
import { AuthService } from '@services/auth.service';
import { PlanAbonnementService } from '@services/plan-abonnement.service'; // ← AJOUTER

@Component({
  selector: 'app-sa-dashboard',
  templateUrl: './sa-dashboard.component.html',
  styleUrls: ['./sa-dashboard.component.css']
})
export class SaDashboardComponent implements OnInit {
  nomComplet       = '';
  totalAdmins      = 0;
  totalSuperAdmins = 0;
  totalPlans       = 0; // ← AJOUTER
  loading          = true;

  private loadedCount = 0;

  constructor(
    private svc:     SuperAdminService,
    private auth:    AuthService,
    private planSvc: PlanAbonnementService // ← AJOUTER
  ) {}

  ngOnInit(): void {
    const u = this.auth.getCurrentUser();
    this.nomComplet = u ? `${u.prenom} ${u.nom}` : '';

    this.svc.getAdmins().subscribe({
      next:  r => { this.totalAdmins = r.count ?? r.admins?.length ?? 0; this.checkDone(); },
      error: ()  => { this.checkDone(); }
    });

    this.svc.getSuperAdmins().subscribe({
      next:  r => { this.totalSuperAdmins = r.count ?? r.superAdmins?.length ?? 0; this.checkDone(); },
      error: ()  => { this.checkDone(); }
    });

    // ← AJOUTER
    this.planSvc.getAll().subscribe({
      next:  p  => { this.totalPlans = p.length; this.checkDone(); },
      error: () => { this.checkDone(); }
    });
  }

  private checkDone(): void {
    this.loadedCount++;
    if (this.loadedCount >= 3) this.loading = false; // ← 2 → 3
  }

  logout(): void { this.auth.logout(); }
}