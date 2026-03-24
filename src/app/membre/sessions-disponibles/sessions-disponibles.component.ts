import { Component, OnInit } from "@angular/core";
import { CoursService } from "@services/cours.service";
import { SessionCours } from "@models/cours.model";
//import { ReservationService } from "@services/reservation.service";

@Component({
    selector:    "app-sessions-disponibles",
    templateUrl: "./sessions-disponibles.component.html",
    styleUrls:   ["./sessions-disponibles.component.css"]
})
export class SessionsDisponiblesComponent implements OnInit {

    sessions:     SessionCours[] = [];
    loading      = true;
    reservingId:  number | null = null; // Renommé pour clarté
    toast:        "ok" | "err" | null = null;
    toastMsg     = "";
    error:        string | null = null; 

    search       = "";

    constructor(
        private coursSvc: CoursService,
       // private resaSvc:  ReservationService
    ) {}

    ngOnInit(): void { 
        this.charger(); 
    }

    charger(): void {
        this.loading = true;
        this.coursSvc.getSessionsDisponibles().subscribe({
            next:  r  => { 
                this.sessions = r; 
                this.loading = false; 
            },
            error: () => { 
                this.loading = false; 
                this.showToast("err", "Impossible de charger les sessions");
            }
        });
    }

    // Utilisation d'un getter pour le filtrage temps réel
    get sessionsFiltrees(): SessionCours[] {
        if (!this.search.trim()) return this.sessions;
        const s = this.search.toLowerCase();
        return this.sessions.filter(sess => 
            sess.coursNom.toLowerCase().includes(s) || 
            sess.coachNom.toLowerCase().includes(s) ||
             sess.coachPrenom.toLowerCase().includes(s) 

        );
    }

    reserver(session: SessionCours): void {
        if (this.reservingId) return; // Empêche le double clic

        this.reservingId = session.id;
        /*this.resaSvc.reserver({ sessionId: session.id }).subscribe({
            next: () => {
                session.placesDisponibles--;
                this.reservingId = null;
                this.showToast("ok", `Réservation confirmée pour ${session.coursNom}`);
                // Optionnel: rafraîchir la liste si vous voulez masquer les sessions pleines
                // this.charger(); 
            },
            error: e => {
                this.reservingId = null;
                const msg = e.error?.message || "Erreur lors de la réservation";
                this.showToast("err", msg);
            }
        });*/
    }

    private showToast(type: "ok" | "err", msg: string) {
        this.toast = type;
        this.toastMsg = msg;
        setTimeout(() => this.toast = null, 4000);
    }
}