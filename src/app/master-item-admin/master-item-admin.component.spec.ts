import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MasterItemAdminComponent } from './master-item-admin.component';

describe('MasterItemAdminComponent', () => {
  let component: MasterItemAdminComponent;
  let fixture: ComponentFixture<MasterItemAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MasterItemAdminComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MasterItemAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
