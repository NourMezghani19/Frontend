import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlanifierSessionComponent } from './planifier-session.component';

describe('PlanifierSessionComponent', () => {
  let component: PlanifierSessionComponent;
  let fixture: ComponentFixture<PlanifierSessionComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PlanifierSessionComponent]
    });
    fixture = TestBed.createComponent(PlanifierSessionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
