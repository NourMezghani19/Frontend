import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CoursMembreComponent } from './cours-membre.component';

describe('CoursMembreComponent', () => {
  let component: CoursMembreComponent;
  let fixture: ComponentFixture<CoursMembreComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CoursMembreComponent]
    });
    fixture = TestBed.createComponent(CoursMembreComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
