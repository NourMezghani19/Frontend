import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '@services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loading = false;
  error   = '';
  showPassword = false;
  form = this.fb.group({
    email:      ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  constructor(
    private fb:     FormBuilder,
    private auth:   AuthService,
    private router: Router
  ) {}

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.error   = '';

    this.auth.login(this.form.value as any).subscribe({
      next: res => {
        this.loading = false;
        switch (res.role) {
          case 'SuperAdministrateur': this.router.navigate(['/superadmin/dashboard']); break;
          case 'Administrateur':      this.router.navigate(['/admin/dashboard']);      break;
          case 'Membre':             this.router.navigate(['/membre/profil']);        break;
          default: this.error = 'Rôle inconnu';
        }
      },
      error: err => {
        this.loading = false;
        this.error = err.error?.message ?? 'Email ou mot de passe incorrect';
      }
    });
  }

  inv(f: string): boolean {
    const c = this.form.get(f);
    return !!(c?.invalid && c?.touched);
  }
}