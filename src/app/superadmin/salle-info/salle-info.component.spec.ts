import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalleInfoComponent } from './salle-info.component';

describe('SalleInfoComponent', () => {
  let component: SalleInfoComponent;
  let fixture: ComponentFixture<SalleInfoComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SalleInfoComponent]
    });
    fixture = TestBed.createComponent(SalleInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
