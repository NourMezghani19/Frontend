import { Component, OnInit }       from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router }  from '@angular/router';
import { CoachService }            from '../../../../services/coach.service';
import { UpdateCoachDto }          from '../../../../models/coach.model';

@Component({
    selector:    'app-update-coach',
    templateUrl: './update-coach.component.html',
    styleUrls:   [
        '../create-coach/create-coach.component.css',
        './update-coach.component.css'
    ]
})
export class UpdateCoachComponent implements OnInit {

    loading        = false;
    loadingData    = true;
    error          = '';
    showAutreField = false;
    coachId!:      number;
    photoFile:     File | null   = null;
    photoPreview:  string | null = null;  // ← variable de classe, pas dans le form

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
        specialiteAutre: [''],
        // ← photoUrl et disponible supprimés du form
    });

    constructor(
        private fb:     FormBuilder,
        private svc:    CoachService,
        private route:  ActivatedRoute,
        private router: Router
    ) {}

    ngOnInit(): void {
        this.coachId = Number(this.route.snapshot.paramMap.get('id'));

        this.svc.getCoach(this.coachId).subscribe({
            next: c => {
                const isAutre = !this.specialites
                    .filter(s => s !== 'Autre')
                    .includes(c.specialite);

                this.showAutreField  = isAutre;
                this.photoPreview    = c.photoUrl || null;  // ← variable de classe

                this.form.patchValue({
                    nom:             c.nom,
                    prenom:          c.prenom,
                    email:           c.email,
                    telephone:       c.telephone || '',
                    specialite:      isAutre ? 'Autre' : c.specialite,
                    specialiteAutre: isAutre ? c.specialite : '',
                    // ← pas de photoPreview ici, c'est une variable de classe
                });
                this.loadingData = false;
            },
            error: () => { this.loadingData = false; }
        });
    }

    // ── Upload photo ──────────────────────────────
    onPhotoSelected(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (!input.files?.length) return;

        this.photoFile = input.files[0];

        const reader = new FileReader();
        reader.onload = () => this.photoPreview = reader.result as string;
        reader.readAsDataURL(this.photoFile);
    }

    supprimerPhoto(): void {
        this.photoPreview = null;
        this.photoFile    = null;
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

        const payload: UpdateCoachDto = {
            nom:        this.form.value.nom!,
            prenom:     this.form.value.prenom!,
            email:      this.form.value.email!,
            telephone:  this.form.value.telephone || undefined,
            specialite: this.specialiteFinal,
            photoUrl:   this.photoPreview         || null  
        };

        this.svc.updateCoach(this.coachId, payload).subscribe({
            next:  ()  => this.router.navigate(['/superadmin/coachs']),
            error: e   => {
                this.loading = false;
                this.error   = e.error?.message ?? 'Erreur lors de la modification';
            }
        });
    }

    inv(f: string): boolean {
        const c = this.form.get(f);
        return !!(c?.invalid && c?.touched);
    }
}