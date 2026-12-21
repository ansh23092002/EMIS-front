import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { of } from 'rxjs';
import { ApiService } from 'src/app/service/api.service';
import { EMSNEWRCComponent } from '../emsnewrc/emsnewrc.component';
import { EMSRCDashbordComponent } from './emsrcdashbord.component';

describe('Contract dashboard status', () => {
  for (const status of ['I', 'C']) {
    it('opens the selected contract with status ' + status, async () => {
      const contract = { AwardOfContractId: 84, ContractNumber: 'RC/84', ContractDate: '23/04/2026',
        TenderId: 5, SupplierId: 7, Status: status };
      const api = {
        get(url: string, options?: any) {
          if (url === 'BME/GetRCreports') expect(options.params.awardOfContractId).toBe(84);
          if (url.startsWith('BME/GetRCreports')) return of([contract]);
          if (url === 'BME/GetContractItemsByContractNo?contractNo=RC%2F84') {
            return of([{ AwardOfContractId: 84, ContractItemId: 6, ItemName: 'Sample equipment' }]);
          }
          return of([]);
        },
        put: jasmine.createSpy().and.returnValue(of({})),
      };
      TestBed.configureTestingModule({ providers: [
        provideRouter([{ path: 'contracts/dashboard', component: EMSRCDashbordComponent },
          { path: 'contracts/status/:awardId', component: EMSNEWRCComponent }]),
        provideNoopAnimations(), { provide: ApiService, useValue: api },
        { provide: NgxSpinnerService, useValue: { show() {}, hide() {} } },
        { provide: ToastrService, useValue: { success() {} } },
      ] });
      const harness = await RouterTestingHarness.create('/contracts/dashboard');
      const link = harness.routeNativeElement!.querySelector<HTMLAnchorElement>('td.mat-column-status a')!;
      expect(link.textContent!.trim()).toBe(status === 'I' ? 'Incomplete' : 'Complete');
      expect(link.pathname).toBe('/contracts/status/84');
      const page = await harness.navigateByUrl(link.pathname, EMSNEWRCComponent);
      harness.detectChanges();
      const view = harness.routeNativeElement!;
      expect(view.textContent).toContain('RC/84');
      expect(view.textContent).toContain('Sample equipment');
      expect(!!view.querySelector('#contractTabs')).toBe(status === 'I');
      expect(!!view.querySelector('td.mat-column-actions button')).toBe(status === 'I');
      expect(api.put).not.toHaveBeenCalled();
      if (status === 'I') {
        page.editItem(page.dispatchData[0]);
        page.onSubmitItem1({ invalid: false, resetForm() {} });
        expect(api.put).toHaveBeenCalledWith('BME/UpdateContractItems', jasmine.objectContaining({ ContractItemId: 6 }));
      }
    });
  }
});
