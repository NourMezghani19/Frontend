import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdminService } from '../../services/admin.service';

@Component({ selector: 'app-create-membre',
  templateUrl: './create-membre.component.html',
  styleUrls: ['./create-membre.component.css'] })
export class CreateMembreComponent {
  loading      = false;
  verifying    = false;
  message      = '';
  error        = '';
  idValid      = false;
  idMsg        = '';
  idIsError    = false;

  // Étape 1 — vérification ID salle (format SPORT-XXXX-XXX)
  idForm: FormGroup = this.fb.group({
    idSalleSport: ['', [Validators.required,
      Validators.pattern(/^SPORT-\d{4}-\d{3}$/)]]
  });

  // Étape 2 — données membre (déverrouillé après vérif)
  form: FormGroup = this.fb.group({
    nom:       ['', Validators.required],
    prenom:    ['', Validators.required],
    email:     ['', [Validators.required, Validators.email]],
    telephone: ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
    taille:    ['', [Validators.required, Validators.min(50), Validators.max(250)]],
    poids:     ['', [Validators.required, Validators.min(20), Validators.max(300)]]
  });

  constructor(private fb: FormBuilder, private svc: AdminService) {}

  verifier(): void {
    if (this.idForm.invalid) { this.idForm.markAllAsTouched(); return; }
    this.verifying = true; this.idMsg = '';
    const id = this.idForm.get('idSalleSport')!.value;
    this.svc.verifierIdSalle(id).subscribe({
      next: r => {
        this.verifying = false;
        this.idValid   = r.valide;
        this.idMsg     = r.message;
        this.idIsError = !r.valide;
      },
      error: e => {
        this.verifying = false;
        this.idIsError = true;
        this.idMsg = e.error?.message ?? 'ID invalide ou déjà utilisé';
        this.idValid = false;
      }
    });
  }

  submit(): void {
    if (!this.idValid || this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true; this.error = '';
    const dto = {
      idSalleSport: this.idForm.get('idSalleSport')!.value as string,
      ...this.form.value,
      taille: +this.form.get('taille')!.value,
      poids:  +this.form.get('poids')!.value
    };
    this.svc.creerMembre(dto).subscribe({
      next: r => {
        this.loading = false;
        this.message = r.message ?? 'Membre créé, email envoyé ✓';
        this.form.reset(); this.idForm.reset(); this.idValid = false;
      },
      error: e => { this.loading = false; this.error = e.error?.message ?? 'Erreur'; }
    });
  }

  inv(f: string, g: FormGroup = this.form): boolean {
    const c = g.get(f); return !!(c?.invalid && c?.touched);
  }
}