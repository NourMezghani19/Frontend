import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MembreSalleInfoComponent } from './membre-salle-info.component';

describe('MembreSalleInfoComponent', () => {
  let component: MembreSalleInfoComponent;
  let fixture: ComponentFixture<MembreSalleInfoComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MembreSalleInfoComponent]
    });
    fixture = TestBed.createComponent(MembreSalleInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
