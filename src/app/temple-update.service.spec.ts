import { TestBed } from '@angular/core/testing';

import { TempleUpdateService } from './temple-update.service';

describe('TempleUpdateService', () => {
  let service: TempleUpdateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TempleUpdateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
