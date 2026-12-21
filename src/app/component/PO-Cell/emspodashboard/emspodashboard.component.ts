import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { EMSNEWPOComponent } from '../emsnewpo/emsnewpo.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { Subject, Subscription, debounceTime, distinctUntilChanged, finalize } from 'rxjs';
import * as XLSX from 'xlsx';
import { ApiService } from 'src/app/service/api.service';
import { SecureFileService } from 'src/app/service/secure-file.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-emspodashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatDialogModule, NgSelectModule, MatSortModule,
    MatPaginatorModule, MatTableModule],
  templateUrl: './emspodashboard.component.html',
  styleUrls: ['../../Suppliers/supplier-po-pages.shared.css', './emspodashboard.component.css'],
})
export class EMSPODashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  yearlist: any[] = [];
  Tenderlist: any[] = [];
  Supplierrlist: any[] = [];
  yearId: number | null = null;
  tenderId: number | null = null;
  suppId: number | null = null;
  statusvalue: string | null = null;
  readonly status = [
    { value: '0', name: 'All' }, { value: 'Completed', name: 'Completed' },
    { value: 'InComplete', name: 'Incomplete' },
    { value: 'Waiting For Approval', name: 'Waiting For Approval' },
    { value: 'Order Placed', name: 'Order Placed' },
  ];
  readonly columns = [
    ['PoNo', 'PO No'], ['PoDate', 'PO Date'], ['OutwardNo', 'Dispatch No'],
    ['ItemName', 'Item'], ['Code', 'Item Code'], ['PoItemsKey', 'Consignees'],
    ['PoQty', 'PO Qty'], ['PoValue', 'PO Value (₹)'], ['SupplierName', 'Supplier'],
    ['TenderNo', 'Tender No'], ['Year', 'Year'], ['Status', 'Status'], ['PoType', 'PO Type'],
  ];
  /** Legacy EMSPODashboard file columns: Reagent List, Accessories List, Download Specification. */
  readonly fileColumns = [['Reagent', 'Reagent List'], ['Accessories', 'Accessories List'], ['Specification', 'Specification']];
  readonly displayedColumns = ['sno', ...[...this.columns, ...this.fileColumns].map(([key]) => key)];
  readonly dataSource = new MatTableDataSource<any>();
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  private orders?: Subscription;
  private suppliers?: Subscription;
  private tenders?: Subscription;

  private popup?: Subscription;
  private searchSub?: Subscription;
  private readonly search$ = new Subject<string>();

  /** Server-side paging: each call fetches only the rows of the current paginator page. */
  totalCount = 0;
  pageIndex = 0;
  pageSize = 50;
  searchText = '';

  constructor(private api: ApiService, private spinner: NgxSpinnerService, private toastr: ToastrService,
              private dialog: MatDialog, private route: ActivatedRoute, private router: Router,
              private secureFile: SecureFileService) {}

  /** File icon is active only when the row has the file (legacy shows inactive.png otherwise). */
  hasFile(row: any, key: string): boolean {
    if (key === 'Reagent') return !!row.FilePathReagent?.trim() && row.PoId > 0;
    if (key === 'Accessories') return !!row.FilePathAccessories?.trim() && row.PoId > 0;
    return row.ItemId > 0;
  }

  openFile(row: any, key: string) {
    const url = key === 'Specification'
      ? `${environment.apiUrl}/ReportSpecification/items/${row.ItemId}/download`
      : `${environment.apiUrl}/DMEOrder/pocell-po-attachment?poId=${row.PoId}&fileType=${key.toLowerCase()}`;
    this.secureFile.openInNewTab(url, `${key}_${row.PoNo || row.PoId}.pdf`);
  }

  openNewPo() {
    if (this.dialog.getDialogById('new-po')) return;
    const ref = this.dialog.open(EMSNEWPOComponent, {
      id: 'new-po', width: '1040px', maxWidth: '96vw', maxHeight: '92dvh',
      autoFocus: 'dialog', ariaLabelledBy: 'new-po-title',
    });
    ref.afterClosed().subscribe(saved => {
      if (saved) this.loadOrders();
    });
  }

  ngOnInit() {
    this.api.get('GenerateNasti/Getyear').subscribe({
      next: (years: any) => this.yearlist = years,
      error: () => this.toastr.error('Failed to load financial years.'),
    });
    this.loadOrders();
    this.searchSub = this.search$.pipe(debounceTime(400), distinctUntilChanged()).subscribe(text => {
      this.searchText = text;
      this.loadOrders();
    });
    this.popup = this.route.queryParamMap.subscribe(params => {
      if (params.get('newPo') === '1') {
        this.openNewPo();
        this.router.navigate([], {
          relativeTo: this.route, queryParams: { newPo: null }, queryParamsHandling: 'merge', replaceUrl: true,
        });
      }
    });
  }

  ngAfterViewInit() {
    // Sorting is done by the API across all rows, not on the current page only.
    this.sort.sortChange.subscribe(() => this.loadOrders());
  }

  onPage(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.fetchPage();
  }

  changeYear(id: number | null) {
    this.yearId = id;
    this.tenders?.unsubscribe();
    this.Tenderlist = [];
    if (id) {
      this.tenders = this.api.get('POCell/GetTenderList/RC').subscribe({
        next: (rows: any) => this.Tenderlist = rows,
        error: () => this.toastr.error('Failed to load tenders.'),
      });
    }
    this.changeTender(null);
  }

  changeTender(id: number | null) {
    this.tenderId = id;
    this.suppId = null;
    this.suppliers?.unsubscribe();
    this.Supplierrlist = [];
    if (id) {
      this.suppliers = this.api.get('BME/GetSuppliersByTenderId/' + id).subscribe({
        next: (rows: any) => this.Supplierrlist = rows,
        error: () => this.toastr.error('Failed to load suppliers.'),
      });
    }
    this.loadOrders();
  }

  /** Filters, search or sort changed: go back to the first page. */
  loadOrders() {
    this.pageIndex = 0;
    this.fetchPage();
  }

  private requestBody(page: number) {
    const sortDir = this.sort?.direction || '';
    return {
      YearId: String(this.yearId || 0), TenderId: String(this.tenderId || 0),
      SupplierId: String(this.suppId || ''), StatusId: this.statusvalue || '0',
      Page: page, PageSize: this.pageSize, Search: this.searchText || null,
      SortBy: sortDir ? this.sort.active : null, SortDir: sortDir || null,
    };
  }

  private fetchPage() {
    this.orders?.unsubscribe();
    this.spinner.show();
    const offset = this.pageIndex * this.pageSize;
    this.orders = this.api.post1('POCell/GetPoDashboardActual', this.requestBody(this.pageIndex + 1))
      .pipe(finalize(() => this.spinner.hide())).subscribe({
        next: (res: any) => {
          this.totalCount = res?.TotalCount ?? 0;
          this.dataSource.data = (res?.Items || []).map((row: any, index: number) => ({
            ...row, sno: offset + index + 1,
          }));
        },
        error: () => {
          this.totalCount = 0;
          this.dataSource.data = [];
          this.toastr.error('Failed to load purchase orders.');
        },
      });
  }

  applyTextFilter(event: Event) {
    this.search$.next((event.target as HTMLInputElement).value.trim());
  }

  /** Excel needs every matching row, so it asks the API for the full list (Page 0). */
  exportExcel() {
    this.spinner.show();
    this.api.post1('POCell/GetPoDashboardActual', this.requestBody(0))
      .pipe(finalize(() => this.spinner.hide())).subscribe({
        next: (rows: any) => {
          const sheet = XLSX.utils.json_to_sheet((rows || []).map((row: any, index: number) => {
            const out: Record<string, any> = { 'S.No': index + 1 };
            for (const [key, label] of this.columns) out[label] = row[key];
            return out;
          }));
          const book = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(book, sheet, 'Purchase_Orders');
          XLSX.writeFile(book, 'Purchase_Orders.xlsx');
        },
        error: () => this.toastr.error('Failed to export purchase orders.'),
      });
  }

  ngOnDestroy() {
    this.popup?.unsubscribe();
    this.searchSub?.unsubscribe();
    this.dialog.getDialogById('new-po')?.close();
    this.orders?.unsubscribe();
    this.suppliers?.unsubscribe();
    this.tenders?.unsubscribe();
  }
}
