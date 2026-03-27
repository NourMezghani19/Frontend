import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { MembreService } from '../../../services/membre.service';
import { ProfilePhotoService } from '@services/profil-photo.service';
import { NotificationService } from '@services/notification.service';
import { Notification } from '@models/reservation.model';
import { filter, Subscription } from 'rxjs';
import { SignalRService } from '@services/signalr.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit, OnDestroy {

  currentUser: any = null;
  photoUrl: string | null = null;

  notifications:   Notification[] = [];
  showNotifPanel = false;
  private subs   = new Subscription();

  constructor(
    private auth:         AuthService,
    private router:       Router,
    private membreSvc:    MembreService,
    private photoService: ProfilePhotoService,
    private notifSvc:     NotificationService,
    private signalRSvc:   SignalRService
  ) {}

  ngOnInit(): void {
    this.loadUser();

    this.subs.add(
      this.photoService.photo$.subscribe(url => { this.photoUrl = url; })
    );

    this.subs.add(
      this.router.events
        .pipe(filter(e => e instanceof NavigationEnd))
        .subscribe(() => {
          this.loadUser();
          this.loadNotifications();
        })
    );

    // ✅ Recharge les notifs en temps réel via SignalR
    this.subs.add(
      this.signalRSvc.notification$.subscribe(() => {
        this.loadNotifications();
      })
    );
  }

  ngOnDestroy(): void { this.subs.unsubscribe(); }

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

  toggleNotifPanel(): void { this.showNotifPanel = !this.showNotifPanel; }

  // ✅ Clic sur une notification → marquer lue + naviguer vers détail
  // src/app/membre/navbar/navbar.component.ts

// Garde une seule version de cette fonction
ouvrirDetailNotification(n: any, event: Event): void {
  event.stopPropagation();
  this.marquerCommeLu(n.id); // Assure-toi que cette méthode existe plus bas
  if (n.type === 'RESERVATION') {
this.router.navigate(['/membre/mes-reservations']);}
  this.showNotifPanel = false;
}

marquerCommeLu(id: number): void {
  // Appel à ton service de notification ici
  console.log('Notification marquée comme lue', id);
}
  toutMarquerLu(): void {
    if (!this.currentUser?.userId) return;
    this.notifSvc.toutMarquerLu(this.currentUser.userId).subscribe({
      next: () => this.notifications.forEach(n => n.lue = true),
      error: () => {}
    });
  }

  fermerPanel(): void { this.showNotifPanel = false; }

  get role(): string | null { return this.currentUser?.role ?? null; }

  get initiales(): string {
    if (!this.currentUser) return '';
    return (this.currentUser.prenom?.[0] ?? '').toUpperCase()
         + (this.currentUser.nom?.[0]   ?? '').toUpperCase();
  }

  onPhotoError(): void { this.photoService.setPhoto(null); }
  logout(): void { this.auth.logout(); }
}