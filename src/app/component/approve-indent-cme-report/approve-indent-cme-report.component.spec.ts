import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApproveIndentCMEReportComponent } from './approve-indent-cme-report.component';

describe('ApproveIndentCMEReportComponent', () => {
  let component: ApproveIndentCMEReportComponent;
  let fixture: ComponentFixture<ApproveIndentCMEReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApproveIndentCMEReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApproveIndentCMEReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
