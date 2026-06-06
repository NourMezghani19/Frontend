// pages/admin/messages-contact/messages-contact.component.ts
import { Component, OnInit } from '@angular/core';
import { ContactService, MessageResponse } from '@services/contact.service';

@Component({
  selector: 'app-messages-contact',
  templateUrl: './messages-contact.component.html',
  styleUrls: ['./messages-contact.component.css']
})
export class MessagesContactComponent implements OnInit {

  messages: MessageResponse[] = [];
  loading       = true;
  error         = '';
  toast         = '';
  deletingId: number | null = null;

  // Filtres
  filtreNonLus  = false;
  search        = '';

  // Modal détail
  messageDetail: MessageResponse | null = null;

  // Modal suppression
  messageASupprimer: MessageResponse | null = null;

  // Stats
  stats = { total: 0, nonLus: 0, lus: 0 };

  constructor(private svc: ContactService) {}

  ngOnInit() {
    this.chargerStats();
    this.charger();
  }

  charger() {
    this.loading = true;
    this.svc.getTous(this.filtreNonLus || undefined).subscribe({
      next: (data) => {
        this.messages = data;
        this.loading  = false;
      },
      error: () => {
        this.error   = 'Erreur lors du chargement des messages.';
        this.loading = false;
      }
    });
  }

  chargerStats() {
    this.svc.getStats().subscribe({
      next:  (s) => this.stats = s,
      error: ()  => {}
    });
  }

  get messagesFiltres(): MessageResponse[] {
    if (!this.search.trim()) return this.messages;
    const q = this.search.toLowerCase();
    return this.messages.filter(m =>
      m.nomPrenom.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q)     ||
      m.sujet.toLowerCase().includes(q)
    );
  }

  toggleFiltreNonLus() {
    this.filtreNonLus = !this.filtreNonLus;
    this.charger();
  }

  ouvrirDetail(msg: MessageResponse) {
    this.messageDetail = msg;
    if (!msg.lu) {
      this.svc.marquerLu(msg.id).subscribe({
        next: (updated) => {
          const i = this.messages.findIndex(m => m.id === msg.id);
          if (i !== -1) this.messages[i] = updated;
          this.messageDetail = updated;
          this.chargerStats();
        },
        error: () => {}
      });
    }
  }

  fermerDetail() { this.messageDetail = null; }

  ouvrirSuppression(msg: MessageResponse) {
    this.messageASupprimer = msg;
    this.messageDetail     = null;
  }

  fermerSuppression() { this.messageASupprimer = null; }

  confirmerSuppression() {
    if (!this.messageASupprimer) return;
    this.deletingId = this.messageASupprimer.id;

    this.svc.supprimer(this.messageASupprimer.id).subscribe({
      next: () => {
        this.messages          = this.messages.filter(m => m.id !== this.deletingId);
        this.deletingId        = null;
        this.messageASupprimer = null;
        this.chargerStats();
        this.showToast('ok');
      },
      error: () => {
        this.deletingId = null;
        this.showToast('err');
      }
    });
  }

  private showToast(type: 'ok' | 'err') {
    this.toast = type;
    setTimeout(() => this.toast = '', 3000);
  }

  resetSearch() { this.search = ''; }
}