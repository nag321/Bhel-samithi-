import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BalavikasComponent } from './balavikas.component';

describe('BalavikasComponent', () => {
  let component: BalavikasComponent;
  let fixture: ComponentFixture<BalavikasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BalavikasComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BalavikasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
