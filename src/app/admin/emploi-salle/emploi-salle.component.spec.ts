import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmploiSalleComponent } from './emploi-salle.component';

describe('EmploiSalleComponent', () => {
  let component: EmploiSalleComponent;
  let fixture: ComponentFixture<EmploiSalleComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EmploiSalleComponent]
    });
    fixture = TestBed.createComponent(EmploiSalleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
