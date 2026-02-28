import { Component, OnInit } from '@angular/core';
import { AuthService } from '@services/auth.service';
import { MembreService } from '@services/membre.service';
import { ProfilePhotoService } from '@services/profil-photo.service';
import { MembreProfil } from '@models/membre.model';

@Component({
  selector: 'app-profil',
  templateUrl: './profil.component.html',
  styleUrls: ['./profil.component.css']
})
export class ProfilComponent implements OnInit {

  profil:    MembreProfil | null = null;
  loading   = true;
  uploading = false;
  message   = '';
  error     = '';

  constructor(
    public  svc:          MembreService,
    private auth:         AuthService,
    private photoService: ProfilePhotoService   // ✅ injection
  ) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    const id = this.auth.getCurrentUser()!.userId;
    this.svc.getProfil(id).subscribe({
      next:  p  => { this.profil = p; this.loading = false; },
      error: () => { this.error = 'Erreur de chargement'; this.loading = false; }
    });
  }

  photoUrl(): string {
    return this.svc.photoUrl(this.profil?.photoProfile) + '?t=' + Date.now();
  }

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
    this.message   = '';
    this.error     = '';

    this.svc.uploadPhoto(this.profil!.id, file).subscribe({
      next: (res) => {
        this.uploading = false;
        this.message   = 'Photo mise à jour ✓';

        // ✅ Mettre à jour localement
        if (this.profil) {
          this.profil = { ...this.profil, photoProfile: res.photoUrl };
        }

        // ✅ Notifier la navbar IMMÉDIATEMENT via le service partagé
        const fullUrl = this.svc.photoUrl(res.photoUrl) + '?t=' + Date.now();
        this.photoService.setPhoto(fullUrl);

        // Recharger le profil complet après 500ms
        setTimeout(() => this.load(), 500);
      },
      error: (err) => {
        this.uploading = false;
        this.error = err.error?.message ?? "Erreur lors de l'upload";
      }
    });
  }

  onImgError(e: Event): void {
    (e.target as HTMLImageElement).style.display = 'none';
    if (this.profil) {
      this.profil = { ...this.profil, photoProfile: null as any };
    }
    // ✅ Revenir aux initiales dans la navbar aussi
    this.photoService.setPhoto(null);
  }

  logout(): void { this.auth.logout(); }
}