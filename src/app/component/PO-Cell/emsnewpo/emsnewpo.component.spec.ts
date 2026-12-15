import { SecureFileService } from 'src/app/service/secure-file.service';
import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { of, Subject, throwError } from 'rxjs';
import { ApiService } from 'src/app/service/api.service';
import { EMSPODashboardComponent } from '../emspodashboard/emspodashboard.component';
import { EMSNEWPOComponent } from './emsnewpo.component';

describe('New PO popup', () => {
  it('opens over the dashboard, preserves filters and refreshes only after success', async () => {
    const available = of([{ ItemId: 9, ItemName: '', CoreItemName: 'Sample equipment', TenderId: 11, SupplierId: 22 }]);
    const items = jasmine.createSpy().and.returnValues(of([]), throwError(() => new Error('Offline')), available, available);
    const get = (url: string) => url === 'POCell/GetActiveContractItemsReport' ? items() : of([]);
    const saved = new Subject<object>();
    const post1 = jasmine.createSpy().and.callFake((url: string) =>
      url === 'POCell/GeneratePurchaseOrderActual' ? saved : of([]));
    TestBed.configureTestingModule({ providers: [{ provide: SecureFileService, useValue: {} },
      provideRouter([{ path: 'EMSNEWPO', redirectTo: '/EMSPODashboard?newPo=1', pathMatch: 'full' },
        { path: 'EMSPODashboard', component: EMSPODashboardComponent }]),
      provideNoopAnimations(), { provide: ApiService, useValue: { get, post1 } },
      { provide: NgxSpinnerService, useValue: { show() {}, hide() {} } },
      { provide: ToastrService, useValue: { success() {} } },
    ] });
    const harness = await RouterTestingHarness.create('/EMSNEWPO');
    await harness.fixture.whenStable();
    const dialog = TestBed.inject(MatDialog);
    expect(dialog.openDialogs.length).toBe(1);
    expect(document.querySelector('#new-po-title')?.textContent).toContain('Create New PO');
    const content = document.querySelector<HTMLElement>('#new-po mat-dialog-content')!;
    const notice = () => content.querySelector<HTMLButtonElement>('.item-notice button')!;
    expect(notice().textContent).toContain('Refresh');
    notice().click();
    await harness.fixture.whenStable();
    expect(notice().textContent).toContain('Retry');
    notice().click();
    await harness.fixture.whenStable();
    expect(notice()).toBeNull();
    const fields = Array.from(content.querySelectorAll('[name]'));
    expect(fields.map(field => field.getAttribute('name'))).toEqual([
      'financialYearId', 'poDateStr', 'itemId', 'directorateId', 'covidPoValue', 'gemPoText',
      'tenderId', 'supplierId', 'supplierEmail', 'supplierMobile', 'basicRate', 'percentage',
      'licenceNumber', 'model', 'supplyType', 'supplyDaysValue', 'fundSourceValue', 'programId',
    ]);
    expect(fields.filter(field => !field.hasAttribute('required')).map(field => field.getAttribute('name')))
      .toEqual(['gemPoText']);
    dialog.openDialogs[0].updateSize('350px');
    expect(content.scrollWidth).toBeLessThanOrEqual(content.clientWidth);
    expect(fields[1].getBoundingClientRect().top).toBeGreaterThan(fields[0].getBoundingClientRect().top);
    document.querySelector<HTMLButtonElement>('#new-po footer button')!.click();
    await harness.fixture.whenStable();
    expect(dialog.openDialogs.length).toBe(0);
    expect(post1).toHaveBeenCalledTimes(1);
    const dashboard = harness.routeDebugElement!.componentInstance as EMSPODashboardComponent;
    dashboard.yearId = 15;
    harness.routeNativeElement!.querySelector<HTMLButtonElement>('.add-btn')!.click();
    harness.detectChanges();
    await harness.fixture.whenStable();
    const form = dialog.openDialogs[0].componentInstance as EMSNEWPOComponent;
    expect(form.TenderItem[0].ItemName).toBe('Sample equipment');
    form.Onselecttitem(form.TenderItem[0]);
    expect(form.newPoData.supplierId).toBe(22);
    form.onSubmitItem({ invalid: false });
    form.onSubmitItem({ invalid: false });
    expect(post1).toHaveBeenCalledTimes(2);
    saved.next({});
    saved.complete();
    await harness.fixture.whenStable();
    expect(dialog.openDialogs.length).toBe(0);
    expect(post1).toHaveBeenCalledTimes(3);
    expect(post1.calls.mostRecent().args[1].YearId).toBe('15');
  });
});
