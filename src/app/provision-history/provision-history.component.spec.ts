import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProvisionHistoryComponent } from './provision-history.component';

describe('ProvisionHistoryComponent', () => {
  let component: ProvisionHistoryComponent;
  let fixture: ComponentFixture<ProvisionHistoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProvisionHistoryComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ProvisionHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
