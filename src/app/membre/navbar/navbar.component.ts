import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { MembreService } from '../../../services/membre.service';
import { ProfilePhotoService } from '@services/profil-photo.service';
import { filter, Subscription } from 'rxjs';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit, OnDestroy {

  currentUser: any  = null;
  photoUrl: string | null = null;

  private subs = new Subscription();

  constructor(
    private auth:         AuthService,
    private router:       Router,
    private membreSvc:    MembreService,
    private photoService: ProfilePhotoService
  ) {}

  ngOnInit(): void {
    // 1️⃣ Charger au démarrage
    this.loadUser();

    // 2️⃣ Écouter les changements de photo en temps réel
    this.subs.add(
      this.photoService.photo$.subscribe(url => {
        this.photoUrl = url;
      })
    );

    // 3️⃣ Recharger si navigation vers une nouvelle route
    this.subs.add(
      this.router.events
        .pipe(filter(e => e instanceof NavigationEnd))
        .subscribe(() => this.loadUser())
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  private loadUser(): void {
    this.currentUser = this.auth.getCurrentUser();

    if (this.currentUser?.role === 'Membre' && this.currentUser?.userId) {
      this.membreSvc.getProfil(this.currentUser.userId).subscribe({
        next: (profil) => {
          const url = profil.photoProfile
            ? this.membreSvc.photoUrl(profil.photoProfile)
            : null;

          // Mettre à jour le service partagé + la navbar
          this.photoService.setPhoto(url);
        },
        error: () => this.photoService.setPhoto(null)
      });
    } else {
      this.photoService.setPhoto(null);
    }
  }

  get role(): string | null {
    return this.currentUser?.role ?? null;
  }

  get initiales(): string {
    if (!this.currentUser) return '';
    return (this.currentUser.prenom?.[0] ?? '').toUpperCase()
         + (this.currentUser.nom?.[0]   ?? '').toUpperCase();
  }

  onPhotoError(): void {
    this.photoService.setPhoto(null);
  }

  logout(): void { this.auth.logout(); }
}