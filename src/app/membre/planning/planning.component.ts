import { Component, OnInit } from '@angular/core';
import { CoursService } from '@services/cours.service';
import { SessionCours } from '@models/cours.model';

@Component({
  selector: 'app-planning-membre',
  templateUrl: './planning.component.html',
  styleUrls: ['./planning.component.css']
})
export class PlanningMembreComponent implements OnInit {
  loading = true;
  jours = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  
  // On définit les tranches horaires que l'on veut afficher
  creneaux = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];
  
  sessions: SessionCours[] = [];
  timeGrid: any[] = [];

  constructor(private coursSvc: CoursService) {}

  ngOnInit(): void {
  this.loading = true;
  this.coursSvc.getSessionsDisponibles().subscribe({
    next: (data) => {
      console.log("Sessions récupérées :", data);
      
      // 1. Filtrer les sessions
      this.sessions = data.filter(s => s.statut.includes('Planifie')); 
      
      // 2. CRUCIAL : Appeler la génération de la grille ici !
      this.generateTimeGrid(); 
      
      this.loading = false;
    },
    error: (err) => {
      console.error("Erreur API :", err);
      this.loading = false;
    }
  });
}

generateTimeGrid(): void {
  // 1. On crée une liste de "Lignes" uniques basées sur l'heure ET le nom du cours/coach
  // Cela force le système à créer une nouvelle ligne même si l'heure est la même
  const uniqueRows = this.sessions.map(s => ({
    time: `${s.heureDebut}-${s.heureFin}`,
    label: s.coursNom,
    coach: s.coachNomComplet || (s.coachPrenom + ' ' + s.coachNom)
  }));

  // On supprime les doublons exacts au cas où
  const filteredRows = uniqueRows.filter((v, i, a) => 
    a.findIndex(t => t.time === v.time && t.label === v.label && t.coach === v.coach) === i
  );

  // 2. On trie par heure de début
  filteredRows.sort((a, b) => a.time.localeCompare(b.time));

  // 3. On construit la grille
  this.timeGrid = filteredRows.map(rowConfig => {
    const row: any = { 
      time: rowConfig.time,
      rowLabel: rowConfig.label, // On stocke le nom du cours pour cette ligne
      rowCoach: rowConfig.coach
    };

    this.jours.forEach(jour => {
      // On cherche la session qui correspond au JOUR et à cette configuration précise
      row[jour] = this.sessions.find(s => 
        s.jourSemaine.trim().toLowerCase() === jour.trim().toLowerCase() && 
        `${s.heureDebut}-${s.heureFin}` === rowConfig.time &&
        s.coursNom === rowConfig.label
      ) || null;
    });

    return row;
  });
}
}
