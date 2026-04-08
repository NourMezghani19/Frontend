import { Component, OnInit } from '@angular/core'; // AJOUT: OnInit
import { FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router'; // AJOUT: ActivatedRoute
import { CoursService } from '@services/cours.service';
import { CreateCoursDto, Cours } from '@models/cours.model'; // AJOUT: Cours
import { HttpErrorResponse } from '@angular/common/http';
import { Observable } from 'rxjs'; // AJOUT: Observable

@Component({
  selector:    'app-create-cours',
  templateUrl: './create-cours.component.html',
  styleUrls:   ['./create-cours.component.css']
})
export class CreateCoursComponent implements OnInit { // AJOUT: implements OnInit

  loading = false;
  error   = '';
  
  // --- AJOUTS POUR L'ÉDITION ---
  isEditMode = false;
  coursId: number | null = null;
  // -----------------------------

  genreOptions = [
    { value: 0, label: '🟢 Mixte — tous les membres' },
    { value: 1, label: '🔵 Hommes uniquement'        },
    { value: 2, label: '🔴 Femmes uniquement'        },
    {value: 3, label: '🟡 Enfants uniquement' }
  ];

  form = this.fb.group({
    nom:         ['', [Validators.required,
                       Validators.minLength(3),
                       Validators.maxLength(100)]],
    description: [''],
    capaciteMax: [20, [Validators.required,
                       Validators.min(1),
                      Validators.pattern("^[0-9]*$") // Optionnel : Force les nombres entiers uniquement
  ]],
    genre:       [0,   Validators.required]
  });

  get genrePreview(): string {
    switch (Number(this.form.get('genre')?.value)) {
      case 1: return '🔵 Réservé aux hommes';
      case 2: return '🔴 Réservé aux femmes';
      case 3: return '🟡 Réservé aux enfants';
      default:return '🟢 Ouvert à tous les membres';
    }
  }

  constructor(
    private fb:     FormBuilder,
    private svc:    CoursService,
    private router: Router,
    private route:  ActivatedRoute // AJOUT
  ) {}

  // --- AJOUT: Détection du mode Edit au chargement ---
  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.coursId = Number(id);
      this.chargerCoursPourEdition(this.coursId);
    }
  }

  chargerCoursPourEdition(id: number): void {
    this.loading = true;
    this.svc.getCoursById(id).subscribe({
      next: (cours: Cours) => {
        this.form.patchValue({
          nom: cours.nom,
          description: cours.description,
          capaciteMax: cours.capaciteMax,
          genre: cours.genre
        });
        this.loading = false;
      },
      error: () => {
        this.error = "Erreur lors de la récupération des données du cours.";
        this.loading = false;
      }
    });
  }
  // --------------------------------------------------

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.error   = '';

    const dto: CreateCoursDto = {
      nom:         this.form.value.nom!,
      capaciteMax: Number(this.form.value.capaciteMax!),
      genre:       Number(this.form.value.genre),
      description: this.form.value.description || undefined
    };

    // --- LOGIQUE DYNAMIQUE (CREATE OU UPDATE) ---
    // On utilise Observable<any> pour éviter l'erreur de compilation TS2349
    let request$: Observable<any>;

    if (this.isEditMode && this.coursId) {
      request$ = this.svc.updateCours(this.coursId, dto);
    } else {
      request$ = this.svc.createCours(dto);
    }

    request$.subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/superadmin/cours']);
      },
     error: (e: HttpErrorResponse) => {
  this.loading = false;
  console.error("Détails complets de l'erreur:", e);

  // Si .NET renvoie des erreurs de validation (BadRequest 400)
  if (e.status === 400 && e.error?.errors) {
    const validationErrors = e.error.errors;
    const messages = Object.keys(validationErrors).map(key => `${key}: ${validationErrors[key].join(', ')}`);
    this.error = "Erreur de validation : " + messages.join(" | ");
  } else {
    // Sinon, affiche le message d'erreur de l'API ou un message générique
    this.error = e.error?.message || e.message || 'Une erreur est survenue.';
  }
}
    });
  }

  inv(f: string): boolean {
    const c = this.form.get(f);
    return !!(c?.invalid && c?.touched);
  }
}