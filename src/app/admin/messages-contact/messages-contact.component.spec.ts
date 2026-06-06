import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MessagesContactComponent } from './messages-contact.component';

describe('MessagesContactComponent', () => {
  let component: MessagesContactComponent;
  let fixture: ComponentFixture<MessagesContactComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MessagesContactComponent]
    });
    fixture = TestBed.createComponent(MessagesContactComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
