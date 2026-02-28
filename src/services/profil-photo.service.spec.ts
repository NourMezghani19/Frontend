import { TestBed } from '@angular/core/testing';

import { ProfilPhotoService } from './profil-photo.service';

describe('ProfilPhotoService', () => {
  let service: ProfilPhotoService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProfilPhotoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
