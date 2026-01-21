import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MasterBreakfastComponent } from './master-breakfast.component';

describe('MasterBreakfastComponent', () => {
  let component: MasterBreakfastComponent;
  let fixture: ComponentFixture<MasterBreakfastComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MasterBreakfastComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MasterBreakfastComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
