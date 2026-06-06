import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { SuperAdminService } from '@services/superadmin.service';

@Component({
  selector: 'app-create-admin',
  templateUrl: './create-admin.component.html',
  styleUrls: ['./create-admin.component.css']
})
export class CreateAdminComponent {
 ngOnInit(): void {
    document.body.style.overflow = 'hidden';
  }

  ngOnDestroy(): void {
    document.body.style.overflow = '';  
  }
  loading   = false;
  succesMsg = '';
  erreurMsg = '';
  showPassword = false;
  form = this.fb.group({
    nom:        ['', Validators.required],
    prenom:     ['', Validators.required],
    email:      ['', [Validators.required, Validators.email]],
    telephone:  ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
    role:       ['Administrateur', Validators.required],  // valeur par défaut
    motDePasse: ['', [Validators.required, Validators.minLength(6)]]
  });

  constructor(
    private fb:     FormBuilder,
    private svc:    SuperAdminService,
    private router: Router
  ) {}

  inv(f: string): boolean {
    const c = this.form.get(f);
    return !!(c?.invalid && c?.touched);
  }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    this.loading   = true;
    this.succesMsg = '';
    this.erreurMsg = '';

    this.svc.creerCompte(this.form.value as any).subscribe({
      next: res => {
        this.loading   = false;
        this.succesMsg = res.message;
        setTimeout(() => this.router.navigate(['/superadmin/dashboard']), 1500);
      },
      error: err => {
        this.loading   = false;
        this.erreurMsg = err.error?.message ?? 'Une erreur est survenue';
      }
    });
  }

  annuler(): void {
    this.router.navigate(['/superadmin/dashboard']);
  }
}