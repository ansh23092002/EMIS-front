import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IndentReportDMEMCwiseComponent } from './indent-report-dme-mcwise.component';

describe('IndentReportDMEMCwiseComponent', () => {
  let component: IndentReportDMEMCwiseComponent;
  let fixture: ComponentFixture<IndentReportDMEMCwiseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IndentReportDMEMCwiseComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IndentReportDMEMCwiseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
