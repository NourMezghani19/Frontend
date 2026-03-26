import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListeSessionsSaComponent } from './liste-sessions-sa.component';

describe('ListeSessionsSaComponent', () => {
  let component: ListeSessionsSaComponent;
  let fixture: ComponentFixture<ListeSessionsSaComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ListeSessionsSaComponent]
    });
    fixture = TestBed.createComponent(ListeSessionsSaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
