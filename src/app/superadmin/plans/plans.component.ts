// pages/superadmin/plans/plans.component.ts
import { Component, OnInit } from '@angular/core';
import { PlanAbonnementService } from '../../../services/plan-abonnement.service';
import { PlanAbonnement, CreerPlanDto } from '../../../models/plan-abonnement.model';

@Component({
  selector: 'app-plans',
  templateUrl: './plans.component.html',
  styleUrls: ['./plans.component.css']
})
export class PlansComponent implements OnInit {

  plans: PlanAbonnement[] = [];
  loading       = false;
  loadingForm   = false;
  successMsg    = '';
  erreurMsg     = '';

  // Mode : 'liste' | 'creer' | 'modifier'
  mode: 'liste' | 'creer' | 'modifier' = 'liste';
  planEnEdition: PlanAbonnement | null = null;

  form: CreerPlanDto = this.formVide();

  readonly durees = [
    { label: '1 Mois',  value: 1  },
    { label: '3 Mois',  value: 3  },
    { label: '6 Mois',  value: 6  },
    { label: '1 An',    value: 12 },
  ];

  constructor(private svc: PlanAbonnementService) {}

  ngOnInit() { this.charger(); }

  charger() {
    this.loading = true;
    this.svc.getAll().subscribe({
      next:  (data) => { this.plans = data; this.loading = false; },
      error: ()     => { this.erreurMsg = 'Erreur de chargement'; this.loading = false; }
    });
  }

  ouvrirCreer() {
    this.form = this.formVide();
    this.planEnEdition = null;
    this.mode = 'creer';
    this.clearMessages();
  }

  ouvrirModifier(plan: PlanAbonnement) {
    this.planEnEdition = plan;
    this.form = {
      nom:          plan.nom,
      description:  plan.description ?? '',
      dureeEnMois:  plan.dureeEnMois,
      prix:         plan.prix,
      estActif:     plan.estActif,
    };
    this.mode = 'modifier';
    this.clearMessages();
  }

  annuler() {
    this.mode = 'liste';
    this.planEnEdition = null;
    this.form = this.formVide();
    this.clearMessages();
  }

  submit() {
    this.loadingForm = true;
    this.clearMessages();

    const obs = this.mode === 'modifier' && this.planEnEdition
      ? this.svc.modifier(this.planEnEdition.id, this.form)
      : this.svc.creer(this.form);

    obs.subscribe({
      next: () => {
        this.loadingForm = false;
        this.successMsg  = this.mode === 'modifier'
          ? 'Plan modifié avec succès !'
          : 'Plan créé avec succès !';
        this.charger();
        setTimeout(() => this.annuler(), 1200);
      },
      error: (e) => {
        this.loadingForm = false;
        this.erreurMsg   = e.error?.message ?? 'Une erreur est survenue';
      }
    });
  }

  toggleActif(plan: PlanAbonnement) {
    this.svc.toggleActif(plan.id).subscribe({
      next: (updated) => {
        const i = this.plans.findIndex(p => p.id === plan.id);
        if (i !== -1) this.plans[i] = updated;
        this.showSuccess(`Plan ${updated.estActif ? 'activé' : 'désactivé'} !`);
      },
      error: () => this.showError('Erreur lors du changement de statut')
    });
  }

  supprimer(plan: PlanAbonnement) {
    if (!confirm(`Supprimer le plan "${plan.nom}" ?`)) return;
    this.svc.supprimer(plan.id).subscribe({
      next:  () => { this.plans = this.plans.filter(p => p.id !== plan.id); this.showSuccess('Plan supprimé !'); },
      error: () => this.showError('Erreur lors de la suppression')
    });
  }

  private formVide(): CreerPlanDto {
    return { nom: '', description: '', dureeEnMois: 1, prix: 0, estActif: true };
  }

  private clearMessages() { this.successMsg = ''; this.erreurMsg = ''; }

  showSuccess(msg: string) {
    this.successMsg = msg; this.erreurMsg = '';
    setTimeout(() => this.successMsg = '', 3000);
  }

  showError(msg: string) { this.erreurMsg = msg; this.successMsg = ''; }
}