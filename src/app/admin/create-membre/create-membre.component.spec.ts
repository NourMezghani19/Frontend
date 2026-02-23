import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateMembreComponent } from './create-membre.component';

describe('CreateMembreComponent', () => {
  let component: CreateMembreComponent;
  let fixture: ComponentFixture<CreateMembreComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CreateMembreComponent]
    });
    fixture = TestBed.createComponent(CreateMembreComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
