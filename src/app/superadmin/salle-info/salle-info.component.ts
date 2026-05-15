import { Component, OnInit } from '@angular/core';
import {
  SalleInfoService
} from '../../../services/salle-info.service';
import {
  HoraireJour,
  StatutSalleResponse,
  UpdateInfoGlobaleDto,
  UpdateHoraireJourDto
} from '../../../models/salle-info.model';

interface HoraireUI extends HoraireJour {
  loading: boolean;
}

@Component({
  selector: 'app-salle-info',
  templateUrl: './salle-info.component.html',
  styleUrls: ['./salle-info.component.css']
})
export class SalleInfoComponent implements OnInit {

  loading     = false;
  loadingInfo = false;
  error       = '';
  success     = '';
  statut: StatutSalleResponse | null = null;

  infoForm: UpdateInfoGlobaleDto & { nomSalle: string; adresse: string; telephone: string; lienFacebook: string; lienInstagram: string; actif: boolean } = {
    nomSalle:      '',
    adresse:       '',
    telephone:     '',
    lienFacebook:  '',
    lienInstagram: '',
    actif:         true,
  };

  horaires: HoraireUI[] = [];

  constructor(private salleService: SalleInfoService) {}

  ngOnInit() {
    this.loadSalle();
    this.loadStatut();
  }

  loadSalle() {
  this.loading = true;
  this.salleService.getInfo().subscribe({
    next: (data) => {
      if (!data) {
        // Aucune salle trouvée → initialiser automatiquement
        this.initAndLoad();
        return;
      }
      this.infoForm = {
        nomSalle:      data.nomSalle      ?? '',
        adresse:       data.adresse       ?? '',
        telephone:     data.telephone     ?? '',
        lienFacebook:  data.lienFacebook  ?? '',
        lienInstagram: data.lienInstagram ?? '',
        actif:         data.actif,
      };
      this.horaires = data.horaires.map(h => ({ ...h, loading: false }));
      this.loading = false;
    },
    error: (e) => {
      // Si 404 ou null → initialiser, sinon afficher l'erreur
      const status = e?.status;
      if (status === 404 || status === 204 || status === 0) {
        this.initAndLoad();
      } else {
        this.showError('Erreur de chargement');
        this.loading = false;
      }
    }
  });
}

private initAndLoad() {
  this.salleService.initSalle().subscribe({
    next: (data) => {
      this.infoForm = {
        nomSalle:      data.nomSalle      ?? '',
        adresse:       data.adresse       ?? '',
        telephone:     data.telephone     ?? '',
        lienFacebook:  data.lienFacebook  ?? '',
        lienInstagram: data.lienInstagram ?? '',
        actif:         data.actif,
      };
      this.horaires = data.horaires.map(h => ({ ...h, loading: false }));
      this.loading = false;
    },
    error: () => {
      this.showError('Erreur lors de l\'initialisation de la salle');
      this.loading = false;
    }
  });
}

  loadStatut() {
    this.salleService.getStatut().subscribe({
      next: (s) => this.statut = s,
      error: () => {}
    });
  }

  updateInfo() {
    this.loadingInfo = true;
    const dto: UpdateInfoGlobaleDto = {};
    if (this.infoForm.nomSalle)      dto.nomSalle      = this.infoForm.nomSalle;
    if (this.infoForm.adresse)       dto.adresse       = this.infoForm.adresse;
    if (this.infoForm.telephone)     dto.telephone     = this.infoForm.telephone;
    if (this.infoForm.lienFacebook)  dto.lienFacebook  = this.infoForm.lienFacebook;
    if (this.infoForm.lienInstagram) dto.lienInstagram = this.infoForm.lienInstagram;
    dto.actif = this.infoForm.actif;

    this.salleService.updateInfo(dto).subscribe({
      next: () => {
        this.showSuccess('Informations mises à jour !');
        this.loadingInfo = false;
      },
      error: (e) => {
        this.showError(e.error?.message);
        this.loadingInfo = false;
      }
    });
  }

  updateHoraire(h: HoraireUI) {
    h.loading = true;
    const dto: UpdateHoraireJourDto = {
      heureOuverture: h.estOuvert ? h.heureOuverture : null,
      heureFermeture: h.estOuvert ? h.heureFermeture : null,
      estOuvert:      h.estOuvert,
    };

    this.salleService.updateHoraire(h.jour, dto).subscribe({
      next: () => {
        this.showSuccess(`Horaire ${h.jour} mis à jour !`);
        h.loading = false;
      },
      error: (e) => {
        this.showError(e.error?.message);
        h.loading = false;
      }
    });
  }

  private showSuccess(msg: string) {
    this.success = msg;
    this.error   = '';
    setTimeout(() => this.success = '', 3000);
  }

  private showError(msg: string) {
    this.error   = msg || 'Une erreur est survenue';
    this.success = '';
  }
}