import { Component }               from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router }                  from '@angular/router';
import { CoachService }            from '../../../../services/coach.service';
import { CreateCoachDto }          from '../../../../models/coach.model';

@Component({
    selector:    'app-create-coach',
    templateUrl: './create-coach.component.html',
    styleUrls:   ['./create-coach.component.css']
})
export class CreateCoachComponent {

    loading        = false;
    error          = '';
    showAutreField = false;

    // ── Photo ─────────────────────────────────────
    photoFile:    File | null   = null;
    photoPreview: string | null = null;

    specialites = [
        'Yoga', 'Pilates', 'Musculation', 'Cardio',
        'Natation', 'Arts martiaux', 'Crossfit', 'Stretching', 'Autre'
    ];

    form = this.fb.group({
        nom:             ['', [Validators.required, Validators.minLength(2)]],
        prenom:          ['', [Validators.required, Validators.minLength(2)]],
        email:           ['', [Validators.required, Validators.email]],
        telephone:       ['', [Validators.pattern(/^\d{8}$/)]],
        specialite:      ['', Validators.required],
        specialiteAutre: ['']
        // ← photoUrl supprimé du form, géré séparément
    });

    constructor(
        private fb:     FormBuilder,
        private svc:    CoachService,
        private router: Router
    ) {}

    // ── Photo sélectionnée ────────────────────────
    onPhotoSelected(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (!input.files?.length) return;

        this.photoFile = input.files[0];

        const reader = new FileReader();
        reader.onload = () => this.photoPreview = reader.result as string;
        reader.readAsDataURL(this.photoFile);
    }

    // ── Spécialité Autre ──────────────────────────
    onSpecialiteChange(value: string): void {
        this.showAutreField = value === 'Autre';
        if (!this.showAutreField)
            this.form.get('specialiteAutre')?.setValue('');
    }

    get specialiteFinal(): string {
        const s = this.form.get('specialite')?.value;
        return s === 'Autre'
            ? this.form.get('specialiteAutre')?.value || ''
            : s || '';
    }

    // ── Submit ────────────────────────────────────
    submit(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        this.loading = true;
        this.error   = '';

        const payload: CreateCoachDto = {
            nom:        this.form.value.nom!,
            prenom:     this.form.value.prenom!,
            email:      this.form.value.email!,
            telephone:  this.form.value.telephone  || undefined,
            specialite: this.specialiteFinal,
            photoUrl:   this.photoPreview           || undefined  // ← base64
        };

        this.svc.createCoach(payload).subscribe({
            next:  ()  => this.router.navigate(['/superadmin/coachs']),
            error: e   => {
                this.loading = false;
                this.error   = e.error?.message ?? 'Erreur lors de la création';
            }
        });
    }

    inv(f: string): boolean {
        const c = this.form.get(f);
        return !!(c?.invalid && c?.touched);
    }
}