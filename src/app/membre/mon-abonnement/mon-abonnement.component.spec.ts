import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MonAbonnementComponent } from './mon-abonnement.component';

describe('MonAbonnementComponent', () => {
  let component: MonAbonnementComponent;
  let fixture: ComponentFixture<MonAbonnementComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MonAbonnementComponent]
    });
    fixture = TestBed.createComponent(MonAbonnementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
