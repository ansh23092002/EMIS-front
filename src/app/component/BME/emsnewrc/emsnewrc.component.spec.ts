import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import { ApiService } from 'src/app/service/api.service';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { EMSNEWRCComponent } from './emsnewrc.component';

describe('EMSNEWRCComponent', () => {
  let component: EMSNEWRCComponent;
  let fixture: ComponentFixture<EMSNEWRCComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EMSNEWRCComponent],
      providers: [provideRouter([]), provideNoopAnimations(),
        { provide: ApiService, useValue: { get: () => of([]) } },
        { provide: ToastrService, useValue: {} }, { provide: NgxSpinnerService, useValue: {} }]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EMSNEWRCComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
