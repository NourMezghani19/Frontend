
import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from '@services/auth.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-reglement',
  templateUrl: './reglement.component.html',
  styleUrls: ['./reglement.component.css']
})
export class ReglementComponent implements OnInit {

  reglement = { id: 0, titre: '', contenu: '', dateModification: '' };
  loading   = false;
  saving    = false;
  rappel    = false;
  toast: 'ok' | 'err' | null = null;
  toastMsg  = '';
  modeEdition =false;

  private readonly api = `${environment.apiUrl}/ReglementInterne`;

  constructor(private http: HttpClient, private auth: AuthService) {}

  ngOnInit(): void { this.charger(); }

  charger(): void {
    this.loading = true;
    this.http.get<any>(this.api).subscribe({
      next:  r  => { this.reglement = r; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  sauvegarder(): void {
    this.saving = true;
    this.http.put<any>(this.api, {
      titre:   this.reglement.titre,
      contenu: this.reglement.contenu
    }).subscribe({
      next: r => {
        this.reglement = r;
        this.modeEdition = false;
        this.saving = false;
        this.showToast('ok', ' Règlement mis à jour avec succès.');
      },
      error: () => {
        this.saving = false;
        this.showToast('err', ' Erreur lors de la mise à jour.');
      }
    });
  }

  envoyerRappel(): void {
    this.rappel = true;
    this.http.post<any>(`${this.api}/rappel`, {}).subscribe({
      next: r => {
        this.rappel = false;
        this.showToast('ok', ' ' + r.message);
      },
      error: () => {
        this.rappel = false;
        this.showToast('err', ' Erreur lors de l\'envoi du rappel.');
      }
    });
  }

  private showToast(t: 'ok' | 'err', msg: string): void {
    this.toast    = t;
    this.toastMsg = msg;
    setTimeout(() => this.toast = null, 4000);
  }
}