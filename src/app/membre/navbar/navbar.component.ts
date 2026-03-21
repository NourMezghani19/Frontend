import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { MembreService } from '../../../services/membre.service';
import { ProfilePhotoService } from '@services/profil-photo.service';
import { NotificationService } from '@services/notification.service';
import { Notification } from '@models/reservation.model';
import { filter, Subscription } from 'rxjs';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit, OnDestroy {

  currentUser: any = null;
  photoUrl: string | null = null;

  // ── NOTIFICATIONS ──
  notifications:    Notification[] = [];
  showNotifPanel  = false;
  private subs    = new Subscription();

  constructor(
    private auth:         AuthService,
    private router:       Router,
    private membreSvc:    MembreService,
    private photoService: ProfilePhotoService,
    private notifSvc:     NotificationService
  ) {}

  ngOnInit(): void {
    this.loadUser();

    this.subs.add(
      this.photoService.photo$.subscribe(url => {
        this.photoUrl = url;
      })
    );

    this.subs.add(
      this.router.events
        .pipe(filter(e => e instanceof NavigationEnd))
        .subscribe(() => {
          this.loadUser();
          this.loadNotifications();  // recharger à chaque navigation
        })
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
          this.photoService.setPhoto(url);
        },
        error: () => this.photoService.setPhoto(null)
      });

      this.loadNotifications();
    } else {
      this.photoService.setPhoto(null);
    }
  }

  // ── NOTIFICATIONS ──

  loadNotifications(): void {
    if (!this.currentUser?.userId) return;
    this.notifSvc.getByMembre(this.currentUser.userId).subscribe({
      next:  n  => this.notifications = n,
      error: () => {}
    });
  }

  get nonLuesCount(): number {
    return this.notifications.filter(n => !n.lue).length;
  }

  toggleNotifPanel(): void {
    this.showNotifPanel = !this.showNotifPanel;
    // Fermer en cliquant ailleurs géré dans le template
  }

  marquerLue(notif: Notification, event: Event): void {
    event.stopPropagation();
    if (notif.lue) return;
    this.notifSvc.marquerLue(notif.id).subscribe({
      next: () => notif.lue = true,
      error: () => {}
    });
  }

  toutMarquerLu(): void {
    if (!this.currentUser?.userId) return;
    this.notifSvc.toutMarquerLu(this.currentUser.userId).subscribe({
      next: () => this.notifications.forEach(n => n.lue = true),
      error: () => {}
    });
  }

  fermerPanel(): void {
    this.showNotifPanel = false;
  }

  // ── EXISTANT ──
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