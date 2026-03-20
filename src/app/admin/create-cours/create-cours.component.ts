import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, Validators } from '@angular/forms';
import { CoursService } from '@services/cours.service';

@Component({
  selector: 'app-create-cours',
  templateUrl: './create-cours.component.html',
  styleUrls: ['./create-cours.component.css']
})
export class CreateCoursComponent implements OnInit {
  isEditMode = false;
  coursId: number | null = null;
  loading = false;
  error = "";
  message = "";

  form = this.fb.group({
  nom: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
  description: [''],
  genre: [1, Validators.required], // 1 au lieu de 'Homme'
  capaciteMax: [20, [Validators.required, Validators.min(1), Validators.max(30)]]
});
  constructor(
    private fb: FormBuilder,
    private svc: CoursService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.coursId = +id;
      this.svc.getCoursById(this.coursId).subscribe({
        next: (cours: any) => {
          this.form.patchValue(cours);
        },
        error: () => this.goBack()
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/admin/cours']);
  }

  inv(field: string): boolean {
    const control = this.form.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  submit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = "";
    this.message = "";

    const data = this.form.getRawValue();
    const payload = { ...data, actif: true };

    if (this.isEditMode && this.coursId) {
      const updateData = { ...payload, id: this.coursId };
      this.svc.updateCours(this.coursId, updateData).subscribe({
        next: () => {
          this.message = "Cours modifié !";
          setTimeout(() => this.goBack(), 1000);
        },
        error: () => {
          this.loading = false;
          this.error = "Erreur lors de la modification.";
        }
      });
    } else {
      this.svc.createCours(payload).subscribe({
        next: () => {
          this.message = "Cours créé !";
          setTimeout(() => this.goBack(), 1000);
        },
        error: () => {
          this.loading = false;
          this.error = "Erreur lors de la création.";
        }
      });
    }
  }
}