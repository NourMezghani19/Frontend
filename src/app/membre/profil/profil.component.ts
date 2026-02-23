import { Component, OnInit } from '@angular/core';
import { MembreService } from '@services/membre.service';
import { AuthService } from '@services/auth.service';
import { MembreProfil } from '@models/membre.model';

@Component({ selector: 'app-profil',
  templateUrl: './profil.component.html',
  styleUrls: ['./profil.component.css'] })
export class ProfilComponent implements OnInit {
  profil:    MembreProfil | null = null;
  loading   = true;
  uploading = false;
  message   = '';
  error     = '';

  constructor(private svc: MembreService, private auth: AuthService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    const id = this.auth.getCurrentUser()!.userId;
    this.svc.getProfil(id).subscribe({
      next: p  => { this.profil = p; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  photoUrl(): string { return this.svc.photoUrl(this.profil?.photoProfile); }

  imcClass(): string {
    const v = this.profil?.iMC ?? 0;
    if (v < 18.5) return 'imc-low';
    if (v < 25)   return 'imc-ok';
    if (v < 30)   return 'imc-warn';
    return 'imc-danger';
  }

  onPhoto(e: Event): void {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.uploading = true;
    this.svc.uploadPhoto(this.profil!.id, file).subscribe({
      next: () => { this.uploading = false; this.message = 'Photo mise à jour ✓'; this.load(); },
      error: () => { this.uploading = false; this.error = 'Erreur lors de l\'upload'; }
    });
  }

  logout(): void { this.auth.logout(); }
}