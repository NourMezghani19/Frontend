import { Component, OnInit } from '@angular/core';
import { AbonnementService } from '@services/abonnement.service';
import { AbonnementResponse } from '@models/abonnement.model';

@Component({
  selector: 'app-mon-abonnement',
  templateUrl: './mon-abonnement.component.html',
  styleUrls: ['./mon-abonnement.component.css']
})
export class MonAbonnementComponent implements OnInit {
  abonnement: AbonnementResponse | null = null;
  loading = true;
  error   = '';

  constructor(private svc: AbonnementService) {}

  ngOnInit(): void {
    this.svc.getMonAbonnement().subscribe({
      next:  a  => { this.abonnement = a; this.loading = false; },
      error: e  => { this.error = e.error?.message ?? 'Erreur'; this.loading = false; }
    });
  }

  get progressPct(): number {
    if (!this.abonnement) return 0;
    const total = new Date(this.abonnement.dateFin).getTime()
                - new Date(this.abonnement.dateDebut).getTime();
    const reste = new Date(this.abonnement.dateFin).getTime() - Date.now();
    return Math.max(0, Math.min(100, Math.round((reste / total) * 100)));
  }

  get progressColor(): string {
    const p = this.progressPct;
    if (p > 50) return '#22c55e';
    if (p > 20) return '#f59e0b';
    return '#ef4444';
  }

  get statutClass(): string {
    switch (this.abonnement?.statut) {
      case 'Actif':    return 'badge-valide';
      case 'Expire':   return 'badge-refuse';
      case 'Suspendu': return 'badge-attente';
      default:         return 'badge-inactive';
    }
  }
}