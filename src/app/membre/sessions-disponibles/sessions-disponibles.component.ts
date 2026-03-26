import { Component, OnInit } from "@angular/core";
import { CoursService } from "@services/cours.service";
import { SessionCours } from "@models/cours.model";
import { ReservationService } from "@services/reservation.service";
import { AuthService } from "@services/auth.service";
import { CreateReservationDto } from "@models/reservation.model";

@Component({
    selector:    "app-sessions-disponibles",
    templateUrl: "./sessions-disponibles.component.html",
    styleUrls:   ["./sessions-disponibles.component.css"]
})
export class SessionsDisponiblesComponent implements OnInit {

    sessions:           SessionCours[] = [];
    loading             = true;
    mesReservationsIds: number[] = []; 
    reserving           = false; 
    showModal           = false; 
    toast:              "ok" | "err" | null = null;
    toastMsg            = "";
    error:              string | null = null;
    selectedSession:    SessionCours | null = null; 

    search              = "";
    ngModelSearch       = ""; 

    constructor(
        private coursSvc: CoursService,
        private resaSvc:  ReservationService,
        private authSvc:  AuthService
    ) {}

    ngOnInit(): void { 
        this.chargerToutesLesSessions(); // On appelle la méthode globale
        this.chargerMesReservations(); 
    }

    /**
     * Force le chargement de TOUTES les sessions sans filtre de genre
     */
    chargerToutesLesSessions(): void {
        this.loading = true;
        // On utilise la méthode du service. 
        // Note: Si ton API filtre par défaut, vérifie si getSessionsDisponibles() 
        // peut accepter un paramètre comme (null) ou ('tous')
        this.coursSvc.getSessionsDisponibles().subscribe({
            next: (res) => { 
                // Ici on stocke tout ce que le serveur renvoie
                this.sessions = res; 
                this.loading = false; 
            },
            error: (err) => { 
                this.loading = false; 
                console.error("Erreur chargement:", err);
                this.showToast("err", "Impossible de charger les sessions");
            }
        });
    }

    chargerMesReservations(): void {
        this.resaSvc.getMesReservations().subscribe({
            next: (resas) => {
                this.mesReservationsIds = resas.map(r => r.sessionId);
            },
            error: () => console.error("Erreur lors de la vérification des réservations")
        });
    }

    estDejaReserve(sessionId: number): boolean {
        return this.mesReservationsIds.includes(sessionId);
    }

    // Le getter s'occupe uniquement du filtrage par texte (recherche)
    get sessionsFiltrees(): SessionCours[] {
        if (!this.search.trim()) return this.sessions;
        const s = this.search.toLowerCase();
        return this.sessions.filter(sess => 
            sess.coursNom.toLowerCase().includes(s) || 
            sess.coachNom.toLowerCase().includes(s) ||
            sess.coachPrenom.toLowerCase().includes(s) 
        );
    }

    fermerModal(): void {
        this.showModal = false;
        this.selectedSession = null;
    }

    ouvrirModal(session: SessionCours): void {
        if (this.estDejaReserve(session.id)) return; 
        this.selectedSession = session;
        this.showModal = true;
    }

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
                const s = this.sessions.find(x => x.id === sessionId);
                if (s) s.placesDisponibles--;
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

    private showToast(type: "ok" | "err", msg: string) {
        this.toast = type;
        this.toastMsg = msg;
        setTimeout(() => this.toast = null, 4000);
    }
}