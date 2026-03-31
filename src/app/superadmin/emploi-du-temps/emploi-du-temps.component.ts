// emploi-du-temps.component.ts
import { Component, OnInit, HostListener } from '@angular/core';
import { EmploiDuTempsService } from '../../../services/emploi-du-temps.service';
import {
  CalendrierEvent, CoachSuggestion, CreerCreneauDto,
  JOURS, JOURS_MAP, HEURES, COULEURS, StatsCoach
} from '../../../models/emploi-du-temps.model';

// ── Interfaces UI ─────────────────────────────────────────────
interface LigneEdit {
  id          : number;
  inputVal    : string;
  coachChoisi?: CoachSuggestion;
  heureDebut  : string;
  heureFin    : string;
  suggestions : CoachSuggestion[];
  showAc      : boolean;
  saving      : boolean;
  erreur      : string;
}

interface SlotEdit {
  jour  : string;
  heure : number;
  lignes: LigneEdit[];
}

// Popup édition d'un chip existant
interface PopupEdition {
  edtId     : number;
  jour      : string;
  heure     : number;
  title     : string;
  color     : string;
  heureDebut: string;
  heureFin  : string;
}

@Component({
  selector   : 'app-emploi-du-temps',
  templateUrl: './emploi-du-temps.component.html',
  styleUrls  : ['./emploi-du-temps.component.css']
})
export class EmploiDuTempsComponent implements OnInit {

  readonly JOURS  = JOURS;
  readonly HEURES = HEURES;
  readonly CELL_W = 68;  // doit correspondre au min-width CSS

  // ── Données ───────────────────────────────────────────────
  events  : CalendrierEvent[] = [];
  loading  = true;
  toast   : 'ok' | 'err' | null = null;
  toastMsg = '';
  deletingId: number | null = null;

  // ── Popup ajout (cellule vide) ────────────────────────────
  slotActif    : SlotEdit | null = null;
  private ligneIdCtr = 0;

  // ── Popup édition (chip existant) ─────────────────────────
  popupEdition : PopupEdition | null = null;
  editDebut    = '';
  editFin      = '';
  editErreur   = '';
  isSavingEdit = false;

  constructor(private svc: EmploiDuTempsService) {}

  ngOnInit(): void { this.charger(); }

  // ── Mode édition / statique ───────────────────────────────
  modeEdition = true;   // démarre en mode édition

  // ── Popup édition ─────────────────────────────────────────────


confirmerEdition(e: MouseEvent): void {
  e.stopPropagation();
  if (!this.popupEdition) return;

  this.editErreur = '';
  if (!this.editDebut || !this.editFin || this.editDebut >= this.editFin) {
    this.editErreur = 'Horaire invalide.';
    return;
  }

  const jourIndex = JOURS_MAP[this.popupEdition.jour as keyof typeof JOURS_MAP];
  const dto: CreerCreneauDto = {
    coachId   : /* récupérer le coachId depuis l'event */ this.events.find(ev => ev.edtId === this.popupEdition!.edtId)?.coachId ?? 0,
    jour      : jourIndex,
    heureDebut: this.editDebut,
    heureFin  : this.editFin
  };

  this.isSavingEdit = true;
  this.svc.modifier(this.popupEdition.edtId, dto).subscribe({
    next: () => {
      this.isSavingEdit = false;
      this.popupEdition = null;
      this.showToast('ok', 'Créneau modifié ✓');
      this.charger();
    },
    error: (err:any) => {
      this.isSavingEdit = false;
      const msg = typeof err.error === 'string'
        ? err.error
        : err.error?.message || 'Erreur serveur.';
      this.editErreur = msg.toLowerCase().includes('conflit')
        ? '⚠ Chevauchement détecté.'
        : msg;
    }
  });
}
confirmerEmploi(e: MouseEvent): void {
  e.stopPropagation();
  this.modeEdition  = false;
  this.slotActif    = null;
  this.popupEdition = null;
}
  passerEnEdition(e: MouseEvent): void {
    e.stopPropagation();
    this.modeEdition = true;
  }

  // ── Graphe ────────────────────────────────────────────────
  showGraphe   = false;
  statsGraphe  : StatsCoach[] = [];

  ouvrirGraphe(e: MouseEvent): void {
    e.stopPropagation();
    this.showGraphe = true;
    this.svc.getStats().subscribe({ next: s => this.statsGraphe = s });
  }

  pctHeures(h: number): number {
    const max = Math.max(...this.statsGraphe.map(s => s.heuresParSemaine), 1);
    return Math.round((h / max) * 100);
  }

  totalHeures(): number {
    return Math.round(this.statsGraphe.reduce((s, c) => s + c.heuresParSemaine, 0) * 10) / 10;
  }

  // ── Charger ───────────────────────────────────────────────
  charger(): void {
    this.loading = true;
    this.svc.getCalendrier().subscribe({
      next : evts => { this.events = evts; this.loading = false; },
      error: ()   => { this.loading = false; }
    });
  }

  // ── Events qui débutent sur ce slot ──────────────────────
  eventsDebutSlot(jour: string, heure: number): CalendrierEvent[] {
    return this.events.filter(ev =>
      ev.jour === jour && parseInt(ev.heureDebut.split(':')[0]) === heure
    );
  }

  // ── Largeur chip ─────────────────────────────────────────
  largeurChip(ev: CalendrierEvent): number {
    const toH = (t: string) =>
      parseInt(t.split(':')[0]) + parseInt(t.split(':')[1]) / 60;
    return Math.max(toH(ev.heureFin) - toH(ev.heureDebut), 1) * this.CELL_W - 4;
  }

  // ── Clic + sur chip → ouvrir popup ajout sur ce même slot ──
  ouvrirSlotDepuisChip(ev: CalendrierEvent, e: MouseEvent): void {
    e.stopPropagation();
    this.popupEdition = null;
    const heure = parseInt(ev.heureDebut.split(':')[0]);
    // Si popup déjà ouverte sur ce slot → juste ajouter une ligne avec les mêmes heures
    if (this.slotActif?.jour === ev.jour && this.slotActif?.heure === heure) {
      this.slotActif.lignes.push(this.nouvelleLigne(ev.heureDebut, ev.heureFin));
      return;
    }
    this.slotActif = {
      jour  : ev.jour,
      heure,
      lignes: [this.nouvelleLigne(ev.heureDebut, ev.heureFin)]
    };
  }

  // ── Clic cellule vide → popup ajout ──────────────────────
  ouvrirSlot(jour: string, heure: number, e: MouseEvent): void {
    e.stopPropagation();
    this.popupEdition = null;
    // Toggle
    if (this.slotActif?.jour === jour && this.slotActif?.heure === heure) {
      this.slotActif = null; return;
    }
    const h = String(heure).padStart(2, '0') + ':00';
    const f = String(Math.min(heure + 1, 24)).padStart(2, '0') + ':00';
    this.slotActif = { jour, heure, lignes: [this.nouvelleLigne(h, f)] };
  }

  // ── Clic chip → popup édition ─────────────────────────────
  ouvrirEdition(ev: CalendrierEvent, e: MouseEvent): void {
    e.stopPropagation();
    this.slotActif = null;
    if (this.popupEdition?.edtId === ev.edtId) {
      this.popupEdition = null; return;
    }
    this.popupEdition = {
      edtId     : ev.edtId,
      jour      : ev.jour,
      heure     : parseInt(ev.heureDebut.split(':')[0]),
      title     : ev.title,
      color     : ev.color,
      heureDebut: ev.heureDebut,
      heureFin  : ev.heureFin
    };
    this.editDebut  = ev.heureDebut;
    this.editFin    = ev.heureFin;
    this.editErreur = '';
  }

  // ── Lignes ajout ──────────────────────────────────────────
  ajouterLigne(): void {
    if (!this.slotActif) return;
    const h = String(this.slotActif.heure).padStart(2, '0') + ':00';
    const f = String(Math.min(this.slotActif.heure + 1, 24)).padStart(2, '0') + ':00';
    this.slotActif.lignes.push(this.nouvelleLigne(h, f));
  }

  supprimerLigne(id: number): void {
    if (!this.slotActif) return;
    this.slotActif.lignes = this.slotActif.lignes.filter(l => l.id !== id);
  }

  private nouvelleLigne(debut: string, fin: string): LigneEdit {
    return {
      id: ++this.ligneIdCtr, inputVal: '', coachChoisi: undefined,
      heureDebut: debut, heureFin: fin,
      suggestions: [], showAc: false, saving: false, erreur: ''
    };
  }

  // ── Autocomplete ─────────────────────────────────────────
  onInput(ligne: LigneEdit): void {
    ligne.coachChoisi = undefined;
    const q = ligne.inputVal.trim();
    if (q.length < 1) { ligne.suggestions = []; ligne.showAc = false; return; }
    this.svc.searchCoachs(q).subscribe({
      next: list => { ligne.suggestions = list; ligne.showAc = list.length > 0; }
    });
  }

  choisirCoach(ligne: LigneEdit, c: CoachSuggestion): void {
    ligne.coachChoisi = c; ligne.inputVal = c.nomComplet;
    ligne.showAc = false; ligne.erreur = '';
  }

  fermerAc(ligne: LigneEdit): void {
    setTimeout(() => { ligne.showAc = false; }, 150);
  }

  get isSaving(): boolean {
    return this.slotActif?.lignes.some(l => l.saving) ?? false;
  }

  // ── Confirmer ajout ───────────────────────────────────────
  confirmerSlot(): void {
    if (!this.slotActif) return;
    let valid = true;
    for (const l of this.slotActif.lignes) {
      l.erreur = '';
      if (!l.coachChoisi) { l.erreur = 'Sélectionnez un coach.'; valid = false; continue; }
      if (!l.heureDebut || !l.heureFin || l.heureDebut >= l.heureFin) {
        l.erreur = 'Horaire invalide.'; valid = false;
      }
    }
    if (!valid) return;

    const lignes    = this.slotActif.lignes;
    const jourIndex = JOURS_MAP[this.slotActif.jour as keyof typeof JOURS_MAP];
    let done = 0;

    for (const l of lignes) {
      l.saving = true;
      const dto: CreerCreneauDto = {
        coachId: l.coachChoisi!.id, jour: jourIndex,
        heureDebut: l.heureDebut,   heureFin: l.heureFin
      };
      this.svc.creer(dto).subscribe({
        next: () => {
          l.saving = false; done++;
          if (done === lignes.length) {
            this.slotActif = null;
            this.showToast('ok', `${done} créneau(x) ajouté(s) ✓`);
            this.charger();
          }
        },
        error: (err) => {
          l.saving = false;
          // 409 Conflict → err.error est le message texte du backend
          const msg = typeof err.error === 'string'
            ? err.error
            : err.error?.message || err.message || 'Erreur serveur.';
          if (msg.toLowerCase().includes('conflit')) {
            l.erreur = '⚠ Ce coach a déjà un créneau qui chevauche cet horaire.';
          } else {
            l.erreur = msg;
          }
        }
      });
    }
  }

  // ── Demander confirmation suppression ────────────────────
  confirmSuppr: { edtId: number; title: string; jour: string; heureDebut: string; heureFin: string } | null = null;

  demanderSuppression(ev: { edtId: number; title: string; jour: string; heureDebut: string; heureFin: string }, e: MouseEvent): void {
    e.stopPropagation();
    this.confirmSuppr = {
      edtId     : ev.edtId,
      title     : ev.title,
      jour      : ev.jour,
      heureDebut: ev.heureDebut,
      heureFin  : ev.heureFin
    };
    this.popupEdition = null;
  }

  executerSuppression(): void {
    if (!this.confirmSuppr) return;
    const id = this.confirmSuppr.edtId;
    this.deletingId = id;
    this.svc.supprimer(id).subscribe({
      next : () => {
        this.events       = this.events.filter(ev => ev.edtId !== id);
        this.confirmSuppr = null;
        this.deletingId   = null;
        this.showToast('ok', 'Créneau supprimé.');
      },
      error: () => {
        this.deletingId   = null;
        this.confirmSuppr = null;
        this.showToast('err', 'Erreur lors de la suppression.');
      }
    });
  }

  // ── Supprimer créneau (ancien — gardé pour compatibilité) ─
  supprimerEvent(edtId: number, e: MouseEvent): void {
    e.stopPropagation();
    const ev = this.events.find(x => x.edtId === edtId);
    if (ev) this.demanderSuppression(ev, e);
  }

  // ── Fermer tout au clic dehors ────────────────────────────
  @HostListener('document:click')
  onDocClick(): void {
    this.slotActif    = null;
    this.popupEdition = null;
  }

  // ── Utilitaires ───────────────────────────────────────────
  coachColor(i: number): string { return COULEURS[i % COULEURS.length]; }

  initiales(nom: string): string {
    const p = nom.trim().split(' ');
    return p.length >= 2 ? (p[0][0] + p[1][0]).toUpperCase() : nom.substring(0, 2).toUpperCase();
  }

  private showToast(t: 'ok' | 'err', msg: string): void {
    this.toast = t; this.toastMsg = msg;
    setTimeout(() => this.toast = null, 3000);
  }
}