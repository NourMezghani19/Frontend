import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-register-form',
  templateUrl: './register-form.component.html',
  styleUrls: ['./register-form.component.css']
})
export class RegisterFormComponent implements OnInit {
  registerForm!: FormGroup;
  isLoading = false;

  roles = [
    'Super Administrateur',
    'Administrateur',
  ];

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.registerForm = this.fb.group({
      nom:       ['', Validators.required],
      prenom:    ['', Validators.required],
      email:     ['', [Validators.required, Validators.email]],
      telephone: ['', [Validators.required, Validators.pattern('^[0-9 ]{8,15}$')]],
      role:      ['Super Administrateur', Validators.required]
    });
  }

  get nom()       { return this.registerForm.get('nom'); }
  get prenom()    { return this.registerForm.get('prenom'); }
  get email()     { return this.registerForm.get('email'); }
  get telephone() { return this.registerForm.get('telephone'); }
  get role()      { return this.registerForm.get('role'); }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }
    this.isLoading = true;
    setTimeout(() => {
      this.isLoading = false;
      alert('Compte créé avec succès !');
      this.registerForm.reset({ role: 'Super Administrateur' });
    }, 1500);
  }
}
