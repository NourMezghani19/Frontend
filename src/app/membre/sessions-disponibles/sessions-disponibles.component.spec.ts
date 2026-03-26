import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SessionsDisponiblesComponent } from './sessions-disponibles.component';

describe('SessionsDisponiblesComponent', () => {
  let component: SessionsDisponiblesComponent;
  let fixture: ComponentFixture<SessionsDisponiblesComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SessionsDisponiblesComponent]
    });
    fixture = TestBed.createComponent(SessionsDisponiblesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
