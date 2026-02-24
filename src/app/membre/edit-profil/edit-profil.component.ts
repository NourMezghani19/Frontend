import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MembreService } from '@services/membre.service';
import { AuthService } from '@services/auth.service';

@Component({ selector: 'app-edit-profil',
  templateUrl: './edit-profil.component.html',
  styleUrls: ['./edit-profil.component.css'] })
export class EditProfilComponent implements OnInit {
  saving  = false;
  loading = true;
  error   = '';
  id      = 0;

  form = this.fb.group({
    nom:       ['', Validators.required],
    prenom:    ['', Validators.required],
    telephone: ['', [Validators.pattern(/^\d{8}$/)]],
    taille:    ['', [Validators.required, Validators.min(50), Validators.max(250)]],
    poids:     ['', [Validators.required, Validators.min(20), Validators.max(300)]]
  });

  constructor(
    private fb:     FormBuilder,
    private svc:    MembreService,
    private auth:   AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.id = this.auth.getCurrentUser()!.userId;
    this.svc.getProfil(this.id).subscribe({
      next: p => {
        this.form.patchValue({
          nom: p.nom, prenom: p.prenom, telephone: p.telephone ?? '',
          taille: p.taille as any, poids: p.poids as any
        });
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    const dto = {
      ...this.form.value,
      taille: +this.form.get('taille')!.value!,
      poids:  +this.form.get('poids')!.value!
    };
    this.svc.modifierProfil(this.id, dto as any).subscribe({
      next: () => { this.saving = false; this.router.navigate(['/membre/profil']); },
      error: e  => { this.saving = false; this.error = e.error?.message ?? 'Erreur'; }
    });
  }

  inv(f: string): boolean {
    const c = this.form.get(f); return !!(c?.invalid && c?.touched);
  }
}