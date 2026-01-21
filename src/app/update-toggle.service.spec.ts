import { TestBed } from '@angular/core/testing';

import { UpdateToggleService } from './update-toggle.service';

describe('UpdateToggleService', () => {
  let service: UpdateToggleService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UpdateToggleService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
