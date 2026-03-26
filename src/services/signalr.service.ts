// services/signalr.service.ts
import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { Subject } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class SignalRService {
  private hubConnection!: signalR.HubConnection;
  // On émet l'objet { titre, contenu } reçu du backend
  notification$ = new Subject<any>();

  constructor(private auth: AuthService) {}

  public startConnection() {
    const token = this.auth.getToken(); // Récupère ton JWT
    if (!token) return;

    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl('http://localhost:5253/notificationHub', { // Vérifie ton port API
        accessTokenFactory: () => token
      })
      .withAutomaticReconnect()
      .build();

    this.hubConnection
      .start()
      .then(() => console.log('🚀 SignalR: Connecté au Hub'))
      .catch(err => console.error('❌ SignalR Error: ' + err));

    // Écouter l'événement défini dans le NotificationService C#
    this.hubConnection.on('ReceiveNotification', (data) => {
      this.notification$.next(data);
    });
  }

  public stopConnection() {
    if (this.hubConnection) {
      this.hubConnection.stop();
    }
  }
}