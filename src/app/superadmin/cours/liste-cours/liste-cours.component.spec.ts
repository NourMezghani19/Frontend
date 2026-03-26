import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListeCoursComponentsuper } from './liste-cours.component';

describe('ListeCoursComponentsuper', () => {
  let component: ListeCoursComponentsuper;
  let fixture: ComponentFixture<ListeCoursComponentsuper>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ListeCoursComponentsuper]
    });
    fixture = TestBed.createComponent(ListeCoursComponentsuper);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
