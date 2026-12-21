import { SecureFileService } from 'src/app/service/secure-file.service';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { ApiService } from 'src/app/service/api.service';
import { EMSPODashboardComponent } from './emspodashboard.component';

describe('EMSPODashboardComponent', () => {
  it('displays PO data and opens the report using the numeric PO ID', async () => {
    const api = {
      get: () => of([]),
      post1: () => of([{ PoId: 87, PoNo: 'PO/2026/9', PoDate: '23/04/2026',
        PoQty: 0, PoValue: 123.45, SupplierName: 'Sample supplier', Status: 'Order Placed' },
        { PoId: 88, PoValue: 0 }]),
    };
    await TestBed.configureTestingModule({
      imports: [EMSPODashboardComponent],
      providers: [{ provide: SecureFileService, useValue: {} }, provideRouter([]), provideNoopAnimations(), { provide: ApiService, useValue: api },
        { provide: ToastrService, useValue: {} },
        { provide: NgxSpinnerService, useValue: { show() {}, hide() {} } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(EMSPODashboardComponent);
    fixture.detectChanges();
    const row = fixture.nativeElement.querySelector('tbody tr');
    expect(row.textContent).toContain('Sample supplier');
    expect(row.textContent).toContain('Order Placed');
    expect(row.querySelector('.mat-column-PoValue').textContent.trim()).toBe('₹123.45');
    expect(row.nextElementSibling.querySelector('.mat-column-PoValue').textContent.trim()).toBe('₹0.00');
    expect(row.querySelector('.mat-column-PoQty').textContent.trim()).toBe('0');
    expect(row.querySelector('a').textContent.trim()).toBe('PO/2026/9');
    expect(row.querySelector('a').getAttribute('href')).toContain('/PODetailsRDLC?pono_id=87');
  });
});
