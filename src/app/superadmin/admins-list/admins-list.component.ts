import { Component, OnInit } from '@angular/core';
import { SuperAdminService } from '../../../services/superadmin.service';
import { Admin } from '../../../models/admin.model';

@Component({
  selector: 'app-admins-list',
  templateUrl: './admins-list.component.html',
  styleUrls: ['./admins-list.component.css']
})
export class AdminsListComponent implements OnInit {
  admins:   Admin[] = [];
  filtered: Admin[] = [];
  search   = '';
  loading  = true;
  message  = '';
  error    = '';

  displayedColumns = ['nom', 'prenom', 'email', 'telephone', 'dateCreation', 'actions'];

  constructor(private svc: SuperAdminService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.svc.getAdmins().subscribe({
      next: r  => { this.admins = this.filtered = r.admins; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  onSearch(): void {
    const q = this.search.toLowerCase();
    this.filtered = this.admins.filter(a =>
      a.nom.toLowerCase().includes(q) ||
      a.prenom.toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q)
    );
  }

  supprimer(a: Admin): void {
    if (!confirm(`Supprimer ${a.nom} ${a.prenom} ?`)) return;
    this.svc.supprimerAdmin(a.id).subscribe({
      next: () => { this.message = 'Admin supprimé avec succès'; this.load(); },
      error: e  => { this.error = e.error?.message ?? 'Erreur'; }
    });
  }
}