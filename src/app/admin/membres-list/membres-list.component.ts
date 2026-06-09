import { Component, OnInit } from '@angular/core';
import { AdminService } from '@services/admin.service';
import { AbonnementService } from '@services/abonnement.service';
import { MembreResponse } from '@models/membre.model';
import { PlanAbonnement, AffecterAbonnementDto } from '@models/abonnement.model';

@Component({
  selector: 'app-membres-list',
  templateUrl: './membres-list.component.html',
  styleUrls: ['./membres-list.component.css']
})
export class MembresListComponent implements OnInit {
  membres:    MembreResponse[] = [];
  totalCount  = 0;
  search      = '';
  loading     = true;
  error       = '';
  toast: 'ok' | 'err' | 'abonnement-ok' | null = null;
  toastMsg    = '';

  // Suppression
  membreASupprimer: any | null = null;
  deletingId: number | null = null;

  // ── Affectation abonnement ──────────────────────────────
  membreAAbonn: MembreResponse | null = null;  // membre sélectionné
  plans: PlanAbonnement[] = [];
  planSelectionne: number | null = null;
  dateDebut: string = '';
  affectLoading = false;
  affectError   = '';

  constructor(
    private svc: AdminService,
    private abonnSvc: AbonnementService
  ) {}

  ngOnInit(): void { this.load(); }

  load(s?: string): void {
    this.loading = true;
    this.error = '';
    this.svc.getMembres(s).subscribe({
      next: r => {
        this.membres    = r.membres;
        this.totalCount = r.count;
        this.loading    = false;
      },
      error: e => {
        this.error   = e.error?.message ?? 'Erreur de chargement';
        this.loading = false;
      }
    });
  }

  onSearch():    void { this.load(this.search || undefined); }
  resetSearch(): void { this.search = ''; this.load(); }

  // ── Suppression ─────────────────────────────────────────
  ouvrirModal(m: any):  void { this.membreASupprimer = m; }
  fermerModal():         void { this.membreASupprimer = null; }

  confirmerSuppression(): void {
    if (!this.membreASupprimer) return;
    this.deletingId = this.membreASupprimer.id;
    this.fermerModal();
    this.svc.supprimerMembre(this.deletingId!).subscribe({
      next: () => {
        this.membres    = this.membres.filter(m => m.id !== this.deletingId);
        this.deletingId = null;
        this.showToast('ok', 'Membre supprimé avec succès');
      },
      error: () => {
        this.deletingId = null;
        this.showToast('err', 'Erreur lors de la suppression');
      }
    });
  }

  // ── Affectation abonnement ───────────────────────────────
  ouvrirModalAbonnement(m: MembreResponse): void {
    this.membreAAbonn      = m;
    this.planSelectionne   = null;
    this.dateDebut         = '';
    this.affectError       = '';
    this.affectLoading     = false;

    if (this.plans.length === 0) {
      this.abonnSvc.getPlans().subscribe({
        next: p  => this.plans = p,
        error: () => this.affectError = 'Impossible de charger les plans'
      });
    }
  }

  fermerModalAbonnement(): void { this.membreAAbonn = null; }

  confirmerAffectation(): void {
    if (!this.membreAAbonn || !this.planSelectionne) return;
    this.affectLoading = true;
    this.affectError   = '';

    const dto: AffecterAbonnementDto = {
      membreId: this.membreAAbonn.id,
      planAbonnementId: this.planSelectionne,
      dateDebut: this.dateDebut || undefined
    };

    this.abonnSvc.affecter(dto).subscribe({
      next: () => {
        this.affectLoading = false;
        this.fermerModalAbonnement();
        this.showToast('abonnement-ok', 'Abonnement affecté avec succès ✅');
      },
      error: e => {
        this.affectLoading = false;
        this.affectError   = e.error?.message ?? 'Erreur lors de l\'affectation';
      }
    });
  }

  // ── Helpers ─────────────────────────────────────────────
  private showToast(type: 'ok' | 'err' | 'abonnement-ok', msg: string): void {
    this.toast    = type;
    this.toastMsg = msg;
    setTimeout(() => { this.toast = null; this.toastMsg = ''; }, 3500);
  }

  genreLabel(g: string): string {
    if (!g) return '—';
    const v = g.trim().toLowerCase();
    if (['homme', 'h', 'm', 'male'].includes(v))   return 'Homme';
    if (['femme', 'f', 'female'].includes(v))       return 'Femme';
    return g;
  }

  imc(t: number, p: number): number { return +(p / Math.pow(t / 100, 2)).toFixed(1); }
  imcClass(v: number): string {
    if (v < 18.5) return 'imc-blue';
    if (v < 25)   return 'imc-green';
    if (v < 30)   return 'imc-orange';
    return 'imc-red';
  }
}