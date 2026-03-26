import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlanningMembreComponent } from './planning.component';

describe('PlanningMembreComponent', () => {
  let component: PlanningMembreComponent;
  let fixture: ComponentFixture<PlanningMembreComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PlanningMembreComponent]
    });
    fixture = TestBed.createComponent(PlanningMembreComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
