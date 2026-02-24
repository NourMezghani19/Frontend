import { Component } from '@angular/core';
import { FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { MembreService } from '@services/membre.service';

// Validator : confirmationMotDePasse doit égaler nouveauMotDePasse
function passwordMatch(g: AbstractControl): ValidationErrors | null {
  return g.get('nouveauMotDePasse')?.value ===
         g.get('confirmationMotDePasse')?.value
    ? null : { mismatch: true };
}

@Component({ selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.css'] })
export class ChangePasswordComponent {
  saving  = false;
  message = '';
  error   = '';

  form = this.fb.group({
    ancienMotDePasse:       ['', Validators.required],
    nouveauMotDePasse:      ['', [Validators.required, Validators.minLength(6)]],
    confirmationMotDePasse: ['', Validators.required]
  }, { validators: passwordMatch });

  constructor(private fb: FormBuilder, private svc: MembreService) {}

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true; this.error = '';
    this.svc.changerMotDePasse(this.form.value as any).subscribe({
      next: r => { this.saving = false; this.message = r.message ?? 'Mot de passe modifié ✓'; this.form.reset(); },
      error: e => { this.saving = false; this.error = e.error?.message ?? 'Erreur'; }
    });
  }

  inv(f: string): boolean {
    const c = this.form.get(f); return !!(c?.invalid && c?.touched);
  }

  mismatch(): boolean {
    return !!(this.form.errors?.['mismatch'] &&
      this.form.get('confirmationMotDePasse')?.touched);
  }
}