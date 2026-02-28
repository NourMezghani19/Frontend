import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

/**
 * Service partagé entre NavbarComponent et ProfilComponent.
 * Quand le membre change sa photo, ProfilComponent appelle setPhoto()
 * et NavbarComponent se met à jour automatiquement via l'observable.
 */
@Injectable({ providedIn: 'root' })
export class ProfilePhotoService {

  // null = pas de photo (afficher initiales)
  private photoSubject = new BehaviorSubject<string | null>(null);

  /** Observable que la navbar écoute en permanence */
  photo$ = this.photoSubject.asObservable();

  /** Appelé après un upload réussi — transmet la nouvelle URL */
  setPhoto(url: string | null): void {
    this.photoSubject.next(url);
  }

  /** Valeur courante (lecture directe sans subscribe) */
  get currentPhoto(): string | null {
    return this.photoSubject.getValue();
  }
}