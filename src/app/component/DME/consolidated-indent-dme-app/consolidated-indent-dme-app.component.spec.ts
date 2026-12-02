import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsolidatedIndentDMEAppComponent } from './consolidated-indent-dme-app.component';

describe('ConsolidatedIndentDMEAppComponent', () => {
  let component: ConsolidatedIndentDMEAppComponent;
  let fixture: ComponentFixture<ConsolidatedIndentDMEAppComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConsolidatedIndentDMEAppComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConsolidatedIndentDMEAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
