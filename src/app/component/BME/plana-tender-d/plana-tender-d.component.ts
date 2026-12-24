import { CommonModule } from '@angular/common';
import { Component, ChangeDetectorRef, ViewChild, OnInit, AfterViewInit, OnDestroy, HostListener } from '@angular/core';
import {
  FormBuilder,
  FormsModule,
  ReactiveFormsModule,
  NgForm,
} from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { NgbCollapseModule } from '@ng-bootstrap/ng-bootstrap';
import { ApiService } from 'src/app/service/api.service';
import { CollapseModule } from 'src/app/collapse';
import { MatTableExporterModule } from 'mat-table-exporter';
import { MaterialModule } from 'src/app/material-module';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { ActivatedRoute, Router } from '@angular/router';
import { MatOptionModule } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { SupplierPageSkeletonComponent } from '../../Suppliers/supplier-page-skeleton/supplier-page-skeleton.component';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { pageMemory } from '../../DME/shared/page-memory';

// What Plan a Tender remembers when the user opens a row action and comes back
interface PlanTenderMemory {
  filterData: any;
  rowFilter: string;
  showFilters: boolean;
  pageIndex: number;
  pageSize: number;
  sortActive: string;
  sortDirection: 'asc' | 'desc' | '';
}

declare var bootstrap: any;

@Component({
  selector: 'app-plana-tender-d',
  standalone: true,
  imports: [
    NgSelectModule,
    CommonModule,
    FormsModule,
    CollapseModule,
    NgbCollapseModule,
    ReactiveFormsModule,
    MatTabsModule,
    MaterialModule,
    MatSortModule,
    MatPaginatorModule,
    MatTableModule,
    MatDialogModule,
    MatSelectModule,
    MatOptionModule,
    MatTableExporterModule,
    SupplierPageSkeletonComponent,
  ],
  templateUrl: './plana-tender-d.component.html',
  styleUrls: ['../../Suppliers/supplier-po-pages.shared.css', './plana-tender-d.component.css'],
})
export class PlanaTenderDComponent implements OnInit, AfterViewInit, OnDestroy {
  Type = [
    { Value: 0, T_name: 'All' },
    { Value: 1, T_name: 'Live' },
    { Value: 2, T_name: 'Cover-A' },
    { Value: 3, T_name: 'Cover-B' },
    { Value: 4, T_name: 'Under Demo' },
    { Value: 5, T_name: 'Price Opened' },
    { Value: 6, T_name: 'Cancelled' },
  ];

  filterData: any = {
    financialYearId: 19,
    typeId: 0,
    searchText: '',
  };

  // Legend colours double as a filter (client-side, on the loaded rows); '' = all rows
  rowColours = [
    { key: 'row-link-items', label: 'Link Items in Tender' },
    { key: 'row-price-pending', label: 'Price Not Entered' },
    { key: 'row-ar-pending', label: 'Pending Accept/Reject' },
    { key: 'row-completed', label: 'Tender Completed' },
  ];
  rowFilter = '';

  get activeFilterCount(): number {
    return (this.filterData.typeId ? 1 : 0) + (this.rowFilter ? 1 : 0);
  }

  yearlist: any = [];
  showSearch = true;
  // Status filter, row-colour legend and Show Data live in this panel
  showFilters = false;
  dispatchData: any[] = [];
  dataSource!: MatTableDataSource<any>;
  loading = false;

  @ViewChild('paginator') paginator!: MatPaginator;
  @ViewChild('sort') sort!: MatSort;
  @ViewChild('exporter') exporter!: any;

  displayedColumns: string[] = [
    'sno',
    'TenderNo',
    'TotalItems',
    'TotalValue',
    'CStatus',
    'TenderDate',
    'NosItemsBid',
    'UpdateStatus',
    'AddTenderItem',
    'UpdateExcel',
    'AddBidder',
    'AddBidItem',
    'AddLeavy',
    'TenderDescription',
    'AddnewHOD',
  ];

  newTender1: any = this.emptyTender();

  private emptyTender() {
    return {
      tenderNo: '',
      description: '',
      tenderDate: '',
      finYearId: '',
      isGemTender: false,
      isDirectPurchase: false,
      tenderValue: 0,
      tenderValueUnit: 'Cr',
    };
  }

  constructor(
    private spinner: NgxSpinnerService,
    private api: ApiService,
    public toastr: ToastrService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private route: ActivatedRoute,
  ) {
    this.dataSource = new MatTableDataSource<any>([]);
    this.dataSource.filterPredicate = (row: any, colour: string) => this.rowClass(row) === colour;
  }

  toggleRowFilter(key: string) {
    this.rowFilter = this.rowFilter === key ? '' : key;
    this.dataSource.filter = this.rowFilter;
    this.dataSource.paginator?.firstPage();
  }

  // Back from a page this grid opened (Add Item, Upload, Add Bidder...) -> same search, filters, page, sort, scroll.
  // Opening from the menu starts fresh. Data is always reloaded.
  private readonly memory = pageMemory<PlanTenderMemory>('bme.plan-a-tender', () => ({
    filterData: { ...this.filterData },
    rowFilter: this.rowFilter,
    showFilters: this.showFilters,
    pageIndex: this.paginator?.pageIndex ?? 0,
    pageSize: this.paginator?.pageSize ?? 25,
    sortActive: this.sort?.active ?? '',
    sortDirection: this.sort?.direction ?? '',
  }));
  private pendingRestore: PlanTenderMemory | null = null;

  // Search box searches by itself 400 ms after the user stops typing (no Show Data click needed)
  private searchInput$ = new Subject<string>();
  private destroy$ = new Subject<void>();

  onSearchInput(text: string) {
    this.searchInput$.next((text || '').trim());
  }

  ngOnInit() {
    this.searchInput$
      .pipe(debounceTime(400), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => this.loadGrid());
    this.Getyear();
    const saved = this.memory.restored;
    if (saved) {
      this.filterData = { ...this.filterData, ...saved.filterData };
      this.rowFilter = saved.rowFilter || '';
      this.showFilters = !!saved.showFilters;
      this.pendingRestore = saved;
      this.loadGrid();
      return;
    }
    // Legacy: ?tenderid=<id> opens the grid on that tender's financial year, otherwise year 19
    // Home dashboard cards open the grid on one status (?status=1..6)
    const status = Number(this.route.snapshot.queryParamMap.get('status'));
    if (this.Type.some((t) => t.Value === status)) {
      this.filterData.typeId = status;
    }
    const tenderId = Number(this.route.snapshot.queryParamMap.get('tenderid'));
    if (tenderId > 0) {
      this.api.get(`BME/GetTenderDetailsById/${tenderId}`).subscribe({
        next: (res: any) => {
          const data = Array.isArray(res) ? res[0] : res;
          this.filterData.financialYearId = data?.FINANCIAL_YEAR_ID || 19;
          this.loadGrid();
        },
        error: () => this.loadGrid(),
      });
    } else {
      this.loadGrid();
    }
  }

  ngAfterViewInit() {
    const modal = document.getElementById('SendModall') || document.getElementById('tenderModal');
    modal?.addEventListener('show.bs.modal', () => {
      document.body.classList.add('emis-modal-open');
    });
    modal?.addEventListener('shown.bs.modal', () => {
      document.body.classList.add('emis-modal-open');
      const input = document.querySelector<HTMLInputElement>('input[name="tenderNo"]');
      input?.focus();
    });
    modal?.addEventListener('hide.bs.modal', () => {
      document.body.classList.remove('emis-modal-open');
    });
    modal?.addEventListener('hidden.bs.modal', () => {
      document.body.classList.remove('emis-modal-open');
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    document.body.classList.remove('emis-modal-open');
  }

  // Description column shows a two-line preview; a click opens the full text
  descTender: any = null;

  openDescription(element: any) {
    this.descTender = element;
  }

  @HostListener('document:keydown.escape')
  closeDescription() {
    this.descTender = null;
  }

  // Legacy btnShow_Click: search text across all years, else year + status
  onSubmitFilter() {
    this.loadGrid();
  }

  private loadGrid() {
    const search = (this.filterData.searchText || '').trim();
    // 'A' = API auto search: tender no OR item code OR item name (no Search By choice)
    if (this.showSearch && search) {
      this.GetTenderDashboardReports(0, 0, 'A', search);
    } else {
      this.GetTenderDashboardReports(this.filterData.financialYearId || 0, this.filterData.typeId || 0);
    }
  }

  // Legacy GVDetail_RowDataBound row colours
  rowClass(row: any): string {
    const statusId = Number(row.CsId) || 1;
    const total = Number(row.TotalItems) || 0;
    const notFound = Number(row.NosNotFound) || 0;
    const found = Number(row.FoundItems) || 0;
    const decided = (Number(row.Accept) || 0) + (Number(row.Reject) || 0);

    if (statusId === 6) return 'row-cancelled';
    if (total === 0) return 'row-link-items';
    if (statusId === 5 && notFound === 0 && total !== notFound + found) return 'row-price-pending';
    if (statusId === 5 && notFound > 0 && found !== decided) return 'row-ar-pending';
    // Legend-only in legacy (never coloured): price opened with prices entered and accept/reject done
    if (statusId === 5) return 'row-completed';
    return '';
  }

  Getyear() {
    this.api.get('GenerateNasti/Getyear').subscribe({
      next: (res: any) => {
        this.yearlist = res;
      },
      error: (err: any) => {
        console.log('Error fetching mapped items:', err);
      },
    });
  }

  GetTenderDashboardReports(fid: any, tyid: any, searchBy?: string, searchText?: string) {
    this.loading = true;
    this.spinner.show();

    let url = `BME/GetTenderDashboardReports/${fid}/${tyid}`;
    if (searchBy && searchText) {
      url += `?searchBy=${encodeURIComponent(searchBy)}&searchText=${encodeURIComponent(searchText)}`;
    }
    this.api.get(url).subscribe({
      next: (res: any) => {
        this.loading = false;
        this.spinner.hide();
        this.dispatchData = (res || []).map((item: any, index: number) => ({
          ...item,
          sno: index + 1,
        }));

        this.dataSource.data = this.dispatchData;
        this.dataSource.filter = this.rowFilter;
        // The paginator / sort only exist once the table has rendered (*ngIf), so attach them after that
        this.cdr.detectChanges();
        const restore = this.pendingRestore;
        this.pendingRestore = null;
        if (restore && this.paginator) {
          this.paginator.pageSize = restore.pageSize || 25;
          this.paginator.pageIndex = restore.pageIndex || 0;
        }
        if (restore?.sortActive && restore.sortDirection && this.sort) {
          this.sort.active = restore.sortActive;
          this.sort.direction = restore.sortDirection;
        }
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        if (restore) {
          this.memory.restoreScroll();
        }
      },
      error: (err: any) => {
        this.loading = false;
        this.spinner.hide();
        console.log('Error fetching items data:', err);
        this.toastr.error('Failed to load tenders.', 'Error');
      },
    });
  }

  exportToExcel() {
    if (this.exporter && this.exporter.exportTable) {
      this.exporter.exportTable('xlsx', {
        fileName: 'Tender_Dashboard',
        sheet: 'Tender_Dashboard',
        Props: { Author: 'cgmsc' },
      });
    } else {
      const exporterDom: any = document.querySelector('[matTableExporter]');
      if (exporterDom && exporterDom.exportTable) {
        exporterDom.exportTable('xlsx', {
          fileName: 'Tender_Dashboard',
          sheet: 'Tender_Dashboard',
          Props: { Author: 'cgmsc' },
        });
      }
    }
  }

  // Legacy tender_details_1.aspx row buttons. Checks come from GetTenderActionChecks (Tender.cs).
  private withTenderChecks(tenderId: any, onOk: (checks: any) => void) {
    this.spinner.show();
    this.api.get(`BME/GetTenderActionChecks/${tenderId}`).subscribe({
      next: (res: any) => {
        this.spinner.hide();
        onOk(res || {});
      },
      error: () => {
        this.spinner.hide();
        this.toastr.error('Unable to verify tender status. Please try again.');
      },
    });
  }

  opennewpage(tender_no: any) {
    this.withTenderChecks(tender_no, (checks) => {
      if (checks.CoverAItemsPending) {
        this.toastr.warning('Item Entry is Pending Cover A Supplier for this Tender');
        return;
      }
      this.router.navigate(['/TenderStatusUpdate'], {
        queryParams: { tender_no: tender_no },
      });
    });
  }

  // Legacy "Tendered Items" count link -> AddExcel.aspx
  openTenderedItems(element: any) {
    this.router.navigate(['/AddExcel'], {
      queryParams: { tender_no: element.TenderId },
    });
  }

  openAddRTenderItems(tender_no: any) {
    this.router.navigate(['/AddRTenderItems'], {
      queryParams: { tender_no: tender_no },
    });
  }

  // Legacy "Upload Excel" -> AddExcel.aspx?tenderid=
  openAddRExcel(tender_no: any) {
    this.router.navigate(['/AddExcel'], {
      queryParams: { tender_no: tender_no },
    });
  }

  openCovAaddRemuvie(element: any) {
    if (Number(element.CsId) !== 2) {
      this.toastr.warning('It will Works only When Status is Cover A');
      return;
    }
    this.router.navigate(['/CovAaddRemuvie'], {
      queryParams: { tender_no: element.TenderId },
    });
  }

  OpenCovAItemsEntry(element: any) {
    if (Number(element.CsId) !== 2) {
      this.toastr.warning('It will Works only When Status is Cover A');
      return;
    }
    this.withTenderChecks(element.TenderId, (checks) => {
      if (!checks.HasBidder) {
        this.toastr.warning('Please Add Bidder First');
        return;
      }
      this.router.navigate(['/CovAItemsEntry'], {
        queryParams: { tender_no: element.TenderId },
      });
    });
  }

  OpenAddLeavy(tender_no: any) {
    this.router.navigate(['/AddLeavy'], {
      queryParams: { tender_no: tender_no },
    });
  }

  OpenAddTenderCon(tender_no: any) {
    this.router.navigate(['/AddTenderCon'], {
      queryParams: { tender_no: tender_no },
    });
  }

  closeModal() {
    document.body.classList.remove('emis-modal-open');
    const modalElement = document.getElementById('SendModall') || document.getElementById('tenderModal');
    if (modalElement && typeof bootstrap !== 'undefined' && bootstrap?.Modal) {
      const modalInstance = bootstrap.Modal.getInstance(modalElement) || new bootstrap.Modal(modalElement);
      if (modalInstance) {
        modalInstance.hide();
      }
    }
  }

  generateTender(form: NgForm) {
    if (form.invalid) {
      Object.keys(form.controls).forEach((key) => {
        form.controls[key].markAsTouched();
      });
      this.toastr.warning('Please fill all required fields correctly.');
      return;
    }
    this.spinner.show();
    const payload = {
      TenderNo: this.newTender1.tenderNo,
      TenderDescription: this.newTender1.description,
      TenderDate: this.newTender1.tenderDate,
      FinancialYearId: this.newTender1.finYearId,
      IsGemTender: this.newTender1.isGemTender,
      IsDirectPurchase: this.newTender1.isDirectPurchase,
      // tValue is stored in crore; a value entered in lakh is converted (1 Cr = 100 Lakh)
      TenderValue:
        this.newTender1.tenderValueUnit === 'L' ? Number(this.newTender1.tenderValue) / 100 : this.newTender1.tenderValue,
    };
    this.api.post1('BME/SaveTender', payload).subscribe({
      next: (res: any) => {
        this.spinner.hide();
        this.toastr.success(res.message);
        form.resetForm(this.emptyTender());
        this.closeModal();
        this.loadGrid();
      },
      error: (err: any) => {
        this.spinner.hide();
        this.toastr.error(err?.error?.message || 'Error occurred while saving.');
      },
    });
  }
}
