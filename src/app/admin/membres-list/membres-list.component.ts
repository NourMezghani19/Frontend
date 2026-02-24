import { Component, OnInit } from '@angular/core';
import { AdminService } from '../services/admin.service';
import { MembreResponse } from '../models/membre.model';

@Component({ selector: 'app-membres-list',
  templateUrl: './membres-list.component.html',
  styleUrls: ['./membres-list.component.css'] })
export class MembresListComponent implements OnInit {
  membres: MembreResponse[] = [];
  search  = '';
  loading = true;
  message = '';
  error   = '';

  constructor(private svc: AdminService) {}
  ngOnInit(): void { this.load(); }

  load(search?: string): void {
    this.loading = true;
    this.svc.getMembres(search).subscribe({
      next: r  => { this.membres = r.membres; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  // La recherche est côté serveur via le query param
  onSearch(): void { this.load(this.search || undefined); }

  imcClass(taille: number, poids: number): string {
    const imc = poids / Math.pow(taille / 100, 2);
    if (imc < 18.5) return 'imc-low';
    if (imc < 25)   return 'imc-ok';
    if (imc < 30)   return 'imc-warn';
    return 'imc-danger';
  }

  imcVal(taille: number, poids: number): string {
    return (poids / Math.pow(taille / 100, 2)).toFixed(1);
  }
}