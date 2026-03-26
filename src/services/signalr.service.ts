import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { Subject } from 'rxjs';
import { AuthService } from './auth.service';

// Interface pour typer tes notifications (Titre, Contenu, etc.)
export interface AppNotification {
  titre: string;
  contenu: string;
  type?: string; // ex: 'annulation', 'confirmation'
}

@Injectable({ providedIn: 'root' })
export class SignalRService {
  private hubConnection!: signalR.HubConnection;
  
  // Utilisation de l'interface pour un meilleur typage
  notification$ = new Subject<AppNotification>();

  constructor(private auth: AuthService) {}

  public startConnection() {
    const token = this.auth.getToken(); 
    if (!token) return;

    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl('http://localhost:5253/notificationHub', { 
        accessTokenFactory: () => token
      })
      .withAutomaticReconnect()
      .build();

    this.hubConnection
      .start()
      .then(() => console.log('🚀 SignalR: Connecté au Hub'))
      .catch((err: any) => console.error('❌ SignalR Error: ' + err)); // Correction erreur TS7006

    // Écouter l'événement avec typage explicite
    this.hubConnection.on('ReceiveNotification', (data: AppNotification) => {
      this.notification$.next(data);
    });
  }

  public stopConnection() {
    if (this.hubConnection) {
      this.hubConnection.stop()
        .then(() => console.log('🔌 SignalR: Déconnecté'));
    }
  }
}