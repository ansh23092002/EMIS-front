import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DMEFACAPPROVEComponent } from './dmefacapprove.component';

describe('DMEFACAPPROVEComponent', () => {
  let component: DMEFACAPPROVEComponent;
  let fixture: ComponentFixture<DMEFACAPPROVEComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DMEFACAPPROVEComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DMEFACAPPROVEComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
