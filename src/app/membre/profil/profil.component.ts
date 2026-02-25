import { Component, OnInit } from '@angular/core';
import { MembreService } from '@services/membre.service';
import { AuthService } from '@services/auth.service';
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

  // ✅ public pour être accessible depuis le template HTML
  constructor(public svc: MembreService, private auth: AuthService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    const id = this.auth.getCurrentUser()!.userId;
    this.svc.getProfil(id).subscribe({
      next:  p  => { this.profil = p; this.loading = false; },
      error: () => { this.error = 'Erreur de chargement'; this.loading = false; }
    });
  }

  // ✅ Construit l'URL avec cache-busting pour forcer le rechargement de l'image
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

        // ✅ Mettre à jour photoProfile localement avec le chemin retourné par le backend
        // Cela force Angular à afficher <img> immédiatement sans attendre load()
        if (this.profil) {
          this.profil = {
            ...this.profil,
            photoProfile: res.photoUrl ?? this.profil.photoProfile
          };
        }

        // Recharger quand même pour avoir les données fraîches
        setTimeout(() => this.load(), 500);
      },
      error: (err) => {
        this.uploading = false;
        this.error = err.error?.message ?? "Erreur lors de l'upload";
      }
    });
  }

  // ✅ Si l'image casse (404, CORS...), revenir aux initiales
  onImgError(e: Event): void {
    (e.target as HTMLImageElement).style.display = 'none';
    if (this.profil) {
      this.profil = { ...this.profil, photoProfile: null as any };
    }
  }

  logout(): void { this.auth.logout(); }
}