import { Component, OnInit } from "@angular/core";
import { CoursService } from "@services/cours.service";
import { ReservationService } from "@services/reservation.service";
import { AuthService } from "@services/auth.service";
import { SessionCours } from "@models/cours.model";
import { CreateReservationDto } from "@models/reservation.model";

@Component({
    selector:    "app-sessions-disponibles",
    templateUrl: "./sessions-disponibles.component.html",
    styleUrls:   ["./sessions-disponibles.component.css"]
})
export class SessionsDisponiblesComponent implements OnInit {

    sessions:           SessionCours[] = [];
    mesReservationsIds: number[] = []; // Stocke les IDs des sessions déjà réservées
    loading             = true;
    reserving           = false; 
    showModal           = false;
    selectedSession:    SessionCours | null = null;
    
    toast:              "ok" | "err" | null = null;
    toastMsg            = "";
    error:              string | null = null;
    search              = "";

    constructor(
        private coursSvc: CoursService,
        private resaSvc:  ReservationService,
        private authSvc:  AuthService
    ) {}

    ngOnInit(): void {
        this.charger();
        this.chargerMesReservations(); // Charger l'historique au démarrage
    }

    charger(): void {
        this.loading = true;
        this.coursSvc.getSessionsDisponibles().subscribe({
            next: r => {
                this.sessions = r.filter(
                    s => s.statut === 'Planifié' || s.statut === 'Planifie'
                );
                this.loading  = false;
            },
            error: err => {
                this.loading = false;
                this.showToast("err", "Impossible de charger les sessions");
            }
        });
    }

    // Récupère les sessions déjà réservées par l'utilisateur pour bloquer les boutons
    chargerMesReservations(): void {
        this.resaSvc.getMesReservations().subscribe({
            next: (resas) => {
                this.mesReservationsIds = resas.map(r => r.sessionId);
            },
            error: () => console.error("Erreur lors de la vérification des réservations")
        });
    }

    // Vérifie si une session est déjà réservée
    estDejaReserve(sessionId: number): boolean {
        return this.mesReservationsIds.includes(sessionId);
    }

    get sessionsFiltrees(): SessionCours[] {
        if (!this.search.trim()) return this.sessions;
        const s = this.search.toLowerCase();
        return this.sessions.filter(sess =>
            sess.coursNom.toLowerCase().includes(s)    ||
            sess.coachNom.toLowerCase().includes(s)    ||
            sess.coachPrenom.toLowerCase().includes(s)
        );
    }

    // --- LOGIQUE MODALE ---
    ouvrirModal(session: SessionCours): void {
        if (this.estDejaReserve(session.id)) return; // Sécurité supplémentaire
        this.selectedSession = session;
        this.showModal = true;
    }

    fermerModal(): void {
        this.showModal = false;
        this.selectedSession = null;
    }

    // --- LOGIQUE RÉSERVATION ---
    reserver(): void {
        if (!this.selectedSession) return;

        const user = this.authSvc.getCurrentUser();
        if (!user) {
            this.showToast("err", "Utilisateur non connecté");
            this.fermerModal();
            return;
        }

        const sessionId = this.selectedSession.id;
        const sessionNom = this.selectedSession.coursNom;

        this.reserving = true;
        this.fermerModal(); 

        const dto: CreateReservationDto = {
            sessionId: sessionId,
            membreId:  user.userId
        };

        this.resaSvc.effectuer(dto).subscribe({
            next: () => {
                // 1. Mise à jour locale des places
                const s = this.sessions.find(x => x.id === sessionId);
                if (s) s.placesDisponibles--;

                // 2. Bloquer le bouton instantanément
                this.mesReservationsIds.push(sessionId);

                this.reserving = false;
                this.showToast("ok", `✅ Réservation confirmée pour ${sessionNom}`);
            },
            error: e => {
                this.reserving = false;
                this.showToast("err", e.error?.message || "❌ Erreur lors de la réservation");
            }
        });
    }

    private showToast(type: "ok" | "err", msg: string): void {
        this.toast    = type;
        this.toastMsg = msg;
        setTimeout(() => this.toast = null, 4000);
    }
}