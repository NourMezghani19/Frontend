import { Component, OnInit } from '@angular/core';
import { Router }            from '@angular/router';
import { CoachService } from '../../../../services/coach.service';
import { Coach }        from '../../../../models/coach.model';
@Component({
    selector:    'app-liste-coachs',
    templateUrl: './liste-coachs.component.html',
    styleUrls:   ['./liste-coachs.component.css']
})
export class ListeCoachsComponent implements OnInit {
    cols = ['nomComplet', 'email', 'telephone', 'disponible', 'dateCreation', 'actions'];
    coachs:          Coach[] = [];
    coachsFiltres:   Coach[] = [];
    loading          = true;
    searchNom        = '';
    searchSpecialite = '';
    toast:           'ok' | 'err' | null = null;
    coachASupprimer: Coach | null = null;
    deletingId:      number | null = null;
    togglingId: number | null = null; 
    constructor(
        private svc:    CoachService,
        private router: Router
    ) {}

    ngOnInit(): void { this.charger(); }

    // ── Charger ───────────────────────────────────
    charger(): void {
        this.loading = true;
        this.svc.getCoachs().subscribe({
            next: r => {
                this.coachs        = r;
                this.coachsFiltres = r;
                this.loading       = false;
            },
            error: () => { this.loading = false; }
        });
    }

    // ── Filtre local ──────────────────────────────
   
filtrer(): void {
    const nom        = this.searchNom.toLowerCase().trim();
    const specialite = this.searchSpecialite.toLowerCase().trim();

    this.coachsFiltres = this.coachs.filter(c => {
        const matchNom = !nom ||
            c.nom.toLowerCase().includes(nom)    ||
            c.prenom.toLowerCase().includes(nom) ||
            `${c.nom} ${c.prenom}`.toLowerCase().includes(nom) ||
            `${c.prenom} ${c.nom}`.toLowerCase().includes(nom); // ← les deux sens

        const matchSpecialite = !specialite ||
            c.specialite.toLowerCase().includes(specialite);

        return matchNom && matchSpecialite;
    });
}
// ── Toggle disponibilité ───────────────────────
toggleStatut(coach: Coach): void {
    this.togglingId = coach.id;

    this.svc.toggleDisponibilite(coach.id).subscribe({
        next: (updated) => {
            // Mettre à jour localement sans recharger toute la liste
            const index = this.coachs.findIndex(c => c.id === coach.id);
            if (index !== -1) this.coachs[index].disponible = updated.disponible;
            this.filtrer(); // Rafraîchir la vue filtrée
            this.togglingId = null;
        },
        error: (e) => {
            this.togglingId = null;
            this.toast = 'err';
            setTimeout(() => this.toast = null, 3000);  // null ✓
        }
            });
}
    // ── Reset ─────────────────────────────────────
    resetFiltres(): void {
        this.searchNom        = '';
        this.searchSpecialite = '';
        this.coachsFiltres    = this.coachs;
    }

    // ── Navigation ────────────────────────────────
    allerCreer(): void {
        this.router.navigate(['/superadmin/coachs/create']);
    }

    allerModifier(id: number): void {
        this.router.navigate(['/superadmin/coachs/update', id]);
    }

    // ── Suppression ───────────────────────────────
    ouvrirModal(c: Coach): void { this.coachASupprimer = c; }
    fermerModal(): void         { this.coachASupprimer = null; }

    confirmerSuppression(): void {
        if (!this.coachASupprimer) return;

        this.deletingId = this.coachASupprimer.id;
        this.fermerModal();

        this.svc.deleteCoach(this.deletingId!).subscribe({
            next: () => {
                this.coachs        = this.coachs.filter(c => c.id !== this.deletingId);
                this.coachsFiltres = this.coachsFiltres.filter(c => c.id !== this.deletingId);
                this.deletingId    = null;
                this.showToast('ok');
            },
            error: () => {
                this.deletingId = null;
                this.showToast('err');
            }
        });
    }

    private showToast(t: 'ok' | 'err'): void {
        this.toast = t;
        setTimeout(() => this.toast = null, 3000);
    }
}