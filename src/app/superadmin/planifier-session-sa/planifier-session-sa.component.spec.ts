import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlanifierSessionSaComponent } from './planifier-session-sa.component';

describe('PlanifierSessionSaComponent', () => {
  let component: PlanifierSessionSaComponent;
  let fixture: ComponentFixture<PlanifierSessionSaComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PlanifierSessionSaComponent]
    });
    fixture = TestBed.createComponent(PlanifierSessionSaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
