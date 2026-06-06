// pages/membre/contact/contact.component.ts
import { Component, OnInit } from '@angular/core';
import { ContactService, EnvoyerMessageDto } from '@services/contact.service';
import { AuthService } from '@services/auth.service';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.css']
})
export class ContactComponent implements OnInit {

  loading = false;
  success = '';
  error   = '';

  form: EnvoyerMessageDto = {
    nomPrenom: '',
    email:     '',
    sujet:     '',
    message:   ''
  };

  constructor(
    private svc:  ContactService,
    private auth: AuthService
  ) {}

  ngOnInit() {
    // Pré-remplir avec les infos du membre connecté
    const u = this.auth.getCurrentUser();
    if (u) {
      this.form.nomPrenom = `${u.prenom} ${u.nom}`;
      this.form.email     = u.email ?? '';
    }
  }

  envoyer() {
    if (!this.form.nomPrenom || !this.form.email ||
        !this.form.sujet     || !this.form.message) {
      this.error = 'Veuillez remplir tous les champs.';
      return;
    }

    this.loading = true;
    this.error   = '';
    this.success = '';

    this.svc.envoyer(this.form).subscribe({
      next: () => {
        this.loading = false;
        this.success = 'Message envoyé avec succès ! Nous vous répondrons rapidement.';
        this.form.sujet   = '';
        this.form.message = '';
        setTimeout(() => this.success = '', 5000);
      },
      error: (e) => {
        this.loading = false;
        this.error   = e.error?.message ?? 'Une erreur est survenue.';
      }
    });
  }
}