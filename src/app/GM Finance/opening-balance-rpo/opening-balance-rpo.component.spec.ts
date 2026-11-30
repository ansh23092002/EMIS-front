import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpeningBalanceRpoComponent } from './opening-balance-rpo.component';

describe('OpeningBalanceRpoComponent', () => {
  let component: OpeningBalanceRpoComponent;
  let fixture: ComponentFixture<OpeningBalanceRpoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OpeningBalanceRpoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpeningBalanceRpoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
