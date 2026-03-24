import { Component, OnInit, OnDestroy } from '@angular/core';
import { interval, timer, Subscription, switchMap } from 'rxjs';

import { Coach, CoachDisponible } from '@models/coach.model';
import { CoachService } from '@services/coach.service';
import { EmploiDuTempsService } from '@services/emploi-du-temps.service';

@Component({
  selector: 'app-list-coach',
  templateUrl: './list-coach.component.html',
  styleUrls: ['./list-coach.component.css']
})
export class ListCoachComponent implements OnInit, OnDestroy {

  // ── Data ─────────────────────────────
  tousLesCoachs: Coach[] = [];
  coachsDispos: CoachDisponible[] = [];

  // ── State ────────────────────────────
  loading = true;
  error = '';
  recherche = '';
  filtreActif: 'tous' | 'dispo' | 'absent' = 'tous';

  // ── Temps réel ───────────────────────
  maintenant = new Date();
  private timerSub!: Subscription;
  private dispoSub!: Subscription;

  readonly JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

  constructor(
    private coachSvc: CoachService,
    private edtSvc: EmploiDuTempsService
  ) {}

  // ── INIT ─────────────────────────────
  ngOnInit(): void {
    this.chargerCoachs();
    this.demarrerTempsReel();
  }

  ngOnDestroy(): void {
    this.timerSub?.unsubscribe();
    this.dispoSub?.unsubscribe();
  }

  // ── LOAD COACHS ──────────────────────
  chargerCoachs(): void {
    this.loading = true;
    this.error = '';

    this.coachSvc.getCoachs().subscribe({
      next: (c) => {
        this.tousLesCoachs = c;
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de charger les coachs.';
        this.loading = false;
      }
    });
  }

  // ── TEMPS RÉEL ───────────────────────
  demarrerTempsReel(): void {

    // Horloge
    this.timerSub = interval(1000).subscribe(() => {
      this.maintenant = new Date();
    });

    // Dispos
    this.dispoSub = timer(0, 60000).pipe(
      switchMap(() => this.edtSvc.getDisponiblesAujourdhui())
    ).subscribe({
      next: (d) => this.coachsDispos = d,
      error: (err) => console.warn('Erreur dispos', err)
    });
  }

  // ── GETTERS ──────────────────────────
  get jourActuel(): string {
    return this.JOURS[this.maintenant.getDay()];
  }

  get heureActuelle(): string {
    const h = this.maintenant.getHours().toString().padStart(2, '0');
    const m = this.maintenant.getMinutes().toString().padStart(2, '0');
    return `${h}:${m}`;
  }

  get nbEnSession(): number {
    return this.coachsDispos.filter(c => c.estEnSession).length;
  }

  // ── OPTIMISATION : MAP POUR PERFORMANCE ──
  private get dispoMap(): Map<number, CoachDisponible> {
    return new Map(this.coachsDispos.map(c => [c.coachId, c]));
  }

  // ── LOGIQUE MÉTIER ───────────────────
  estEnSession(coachId: number): boolean {
    return this.dispoMap.get(coachId)?.estEnSession ?? false;
  }

  creneauxDuJour(coachId: number) {
    return this.dispoMap.get(coachId)?.creneaux ?? [];
  }

  // ── FILTRES ──────────────────────────
  setFiltre(f: 'tous' | 'dispo' | 'absent'): void {
    this.filtreActif = f;
  }

  voirSeulementEnSeance(): void {
    this.setFiltre('dispo');
    this.recherche = '';
  }

  // ── LISTE FILTRÉE + TRI ──────────────
  get coachsFiltres(): Coach[] {
    const q = this.recherche.trim().toLowerCase();

    let result = this.tousLesCoachs.filter(c => {

      const matchRecherche = !q ||
        c.prenom.toLowerCase().includes(q) ||
        c.nom.toLowerCase().includes(q) ||
        c.specialite.toLowerCase().includes(q);

      const estDispo = this.estEnSession(c.id);

      const matchFiltre =
        this.filtreActif === 'tous' ? true :
        this.filtreActif === 'dispo' ? estDispo :
        !estDispo;

      return matchRecherche && matchFiltre;
    });

    // 🔥 TRI : en séance en premier
    return result.sort((a, b) => {
      return Number(this.estEnSession(b.id)) - Number(this.estEnSession(a.id));
    });
  }

  // ── UI HELPERS ───────────────────────
  initiales(prenom: string, nom: string): string {
    return (prenom?.[0] ?? '') + (nom?.[0] ?? '');
  }

  photoUrl(url: string | null | undefined): string | null {
    return url || null;
  }

  onImgError(e: Event): void {
    (e.target as HTMLImageElement).style.display = 'none';
  }

  trackById(_: number, c: Coach): number {
    return c.id;
  }
}