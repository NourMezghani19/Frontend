import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdminService } from '@services/admin.service';
import { CreateMembreDto } from '@models/membre.model';

@Component({
  selector:    'app-create-membre',
  templateUrl: './create-membre.component.html',
  styleUrls:   ['./create-membre.component.css']
})
export class CreateMembreComponent {
  loading    = false;
  verifying  = false;
  message    = '';
  error      = '';
  idValid    = false;
  idMsg      = '';
  idIsError  = false;
  idVerified = false;

  idForm: FormGroup;
  form:   FormGroup;

  constructor(private fb: FormBuilder, private svc: AdminService) {
    this.idForm = this.fb.group({
      idSalleSport: ['', [Validators.required, Validators.pattern(/^SPORT-\d{4}-\d{3}$/)]]
    });
    this.form = this.fb.group({
      nom:       ['', Validators.required],
      prenom:    ['', Validators.required],
      genre:     ['', Validators.required],

      email:     ['', [Validators.required, Validators.email]],
      telephone: ['', Validators.pattern(/^\d{8}$/)],
      taille:    ['', [Validators.required, Validators.min(50), Validators.max(250)]],
      poids:     ['', [Validators.required, Validators.min(20), Validators.max(300)]],
    });
  }

  verifier(): void {
    if (this.idForm.invalid) { this.idForm.markAllAsTouched(); return; }
    this.verifying = true;
    this.idVerified = true;
    this.idMsg = '';
    this.svc.verifierIdSalle(this.idForm.get('idSalleSport')!.value).subscribe({
      next: r => {
        this.verifying  = false;
        this.idValid    = r.valide;
        this.idMsg      = r.message;
        this.idIsError  = !r.valide;
      },
      error: e => {
        this.verifying  = false;
        this.idValid    = false;
        this.idIsError  = true;
        this.idMsg      = e.error?.message ?? 'ID invalide ou déjà utilisé';
      }
    });
  }

  submit(): void {
  if (!this.idValid) { 
    this.error = "Vérifiez d'abord l'ID salle"; 
    return; 
  }
  if (this.form.invalid) { 
    this.form.markAllAsTouched(); 
    return; 
  }

  this.loading = true; // Utilisez bien loading ici
  this.error = '';
  this.message = '';

  const formValues = this.form.value;

  const dto: CreateMembreDto = {
    idSalleSport: this.idForm.get('idSalleSport')!.value,
    nom: formValues.nom!,
    prenom: formValues.prenom!,
    genre: formValues.genre!,
    email: formValues.email!,
    telephone: formValues.telephone || '',
    taille: +formValues.taille!,
    poids: +formValues.poids!
  };

  this.svc.creerMembre(dto).subscribe({
    next: (r) => {
      this.loading = false;
      this.message = r.message ?? 'Membre créé avec succès !';
      // Reset complet
      this.form.reset();
      this.idForm.reset();
      this.idValid = false;
      this.idVerified = false;
      window.scrollTo({ top: 0, behavior: 'smooth' }); 

    },
    error: (e) => {
      this.loading = false;
      // L'erreur 403 ne renvoie souvent pas de message JSON, d'où le fallback
      this.error = e.error?.message || e.statusText || "Accès refusé (403)";
      console.error("Détails de l'erreur:", e);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
}

  inv(f: string, g: FormGroup = this.form): boolean {
    const c = g.get(f);
    return !!(c?.invalid && c?.touched);
  }

  imcPreview(): string {
    const t = +this.form.get('taille')!.value;
    const p = +this.form.get('poids')!.value;
    if (!t || !p || t < 50 || p < 20) return '';
    return (p / Math.pow(t / 100, 2)).toFixed(1);
  }

  imcCategory(): string {
    const v = +this.imcPreview();
    if (!v)       return '';
    if (v < 18.5) return 'Insuffisant';
    if (v < 25)   return 'Normal ';
    if (v < 30)   return 'Surpoids';
    return           'Obésité';
  }
}