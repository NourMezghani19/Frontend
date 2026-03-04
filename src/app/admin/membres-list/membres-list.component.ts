import { Component, OnInit } from '@angular/core';
import { AdminService } from '@services/admin.service';
import { MembreResponse } from '@models/membre.model';

@Component({
  selector:    'app-membres-list',
  templateUrl: './membres-list.component.html',
  styleUrls:   ['./membres-list.component.css']
})
export class MembresListComponent implements OnInit {
  membres:    MembreResponse[] = [];
  totalCount  = 0;
  search      = '';
  loading     = true;
  error       = '';
  toast: 'ok' | 'err' | null = null;
  membreASupprimer: any | null = null;  
  deletingId:       number | null = null; 

  constructor(private svc: AdminService) {}
  genreLabel(g: string): string {
    if (!g) return '—';
    const v = g.trim().toLowerCase();
    if (['homme', 'h', 'm', 'male'].includes(v))  return 'Homme';
    if (['femme', 'f', 'female'].includes(v)) return 'Femme';
    return g; 
  }
  ngOnInit(): void { this.load(); }

  load(s?: string): void {
    this.loading = true;
    this.error = '';
    this.svc.getMembres(s).subscribe({
      next: r => {
        this.membres = r.membres;
        this.totalCount = r.count;
        this.loading = false;
      },
      error: e => {
        this.error = e.error?.message ?? 'Erreur';
        this.loading = false;
      }
    });
  }

  onSearch(): void { this.load(this.search || undefined); }
  resetSearch(): void { this.search = ''; this.load(); }

  ouvrirModal(m: any): void  { this.membreASupprimer = m; }
  fermerModal(): void         { this.membreASupprimer = null; }

  confirmerSuppression(): void {
    if (!this.membreASupprimer) return;

    this.deletingId = this.membreASupprimer.id;
    this.fermerModal();

    this.svc.supprimerMembre(this.deletingId!).subscribe({
      next: () => {
        this.membres = this.membres.filter(m => m.id !== this.deletingId);
        this.deletingId = null;
        this.showToast('ok');
      },
      error: () => {
        this.deletingId = null;
        this.showToast('err');
      }
    });
  }

  private showToast(type: 'ok' | 'err'): void {
    this.toast = type;
    setTimeout(() => this.toast = null, 3500);
  }
  
  imc(t: number, p: number): number { return +(p / Math.pow(t / 100, 2)).toFixed(1); }
  imcLabel(v: number): string {
    if (v < 18.5) return 'Insuffisant';
    if (v < 25)   return 'Normal';
    if (v < 30)   return 'Surpoids';
    return 'Obésité';
  }
  imcClass(v: number): string {
    if (v < 18.5) return 'imc-blue';
    if (v < 25)   return 'imc-green';
    if (v < 30)   return 'imc-orange';
    return 'imc-red';
  }
}