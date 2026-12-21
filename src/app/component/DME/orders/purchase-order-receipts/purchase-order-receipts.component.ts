import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { environment } from '../../../../../environments/environment';
import { DmePageSkeletonComponent } from '../../shared/dme-page-skeleton/dme-page-skeleton.component';
import {
  apiErrorMessage,
  resolveLoginAuthorityId,
  resolveLoginUserId,
} from '../../shared/session.util';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { ListPager } from 'src/app/helper/list-pager';
import { pageMemory } from '../../shared/page-memory';

interface FinancialYearOption {
  FinancialYearId: number;
  Year: string;
}

interface PoEquipmentOption {
  ItemName: string;
  ItemCodeAsPerTender: string;
}

interface PoReceiptBatch {
  IssueId: string;
  DispatchNo: string;
  DispatchDate: string;
  TentativeSupplyDate: string;
  ReceiptNo: string;
  ReceiptDate: string;
  SuppliedQty: number;
  SupplyStatus: string;
  ReceiptId?: number;
}

interface PoReceiptDeskMemory {
  financialYearId: number;
  itemCode: string;
  receiptStatus: string;
  searchText: string;
  pageIndex: number;
  pageSize: number;
}

interface PoReceiptDeskRow {
  PoItemId: number;
  PoId: number;
  ConsigneeId: number;
  LocationName: string;
  PoNo: string;
  PoDate: string;
  ItemName: string;
  ItemCode: string;
  SupplierName: string;
  Quantity: number;
  TotalPrice?: number;
  Batches: PoReceiptBatch[];
}

@Component({
  selector: 'app-purchase-order-receipts',
  standalone: true,
  imports: [MatPaginatorModule, CommonModule, FormsModule, NgSelectModule, DmePageSkeletonComponent],
  templateUrl: './purchase-order-receipts.component.html',
  styleUrls: ['./purchase-order-receipts.component.css'],
})
export class PurchaseOrderReceiptsComponent implements OnInit, OnDestroy {
  readonly pager = new ListPager();
  private readonly apiRoot = `${environment.apiUrl}/DMEOrder/`;

  financialYears: FinancialYearOption[] = [];
  itemOptions: PoEquipmentOption[] = [];
  rows: PoReceiptDeskRow[] = [];
  totalCount = 0;

  selectedFinancialYearId = 0;
  selectedItemCode = '0';
  /** '' = all, 'received', 'pending' (dispatched, not received), 'notdispatched' */
  selectedReceiptStatus = '';
  searchText = '';
  readonly receiptStatusOptions = [
    { value: '', label: 'All Status' },
    { value: 'received', label: 'Received' },
    { value: 'pending', label: 'Pending Receipt' },
    { value: 'notdispatched', label: 'Not Dispatched' },
  ];
  private searchTimer?: ReturnType<typeof setTimeout>;
  loading = false;
  userId = 0;
  authorityId = '';

  /** Restores filters + search + page + scroll when returning from Receipt Entry / Installation Report. */
  private readonly memory = pageMemory<PoReceiptDeskMemory>('po-receipt-desk', () => ({
    financialYearId: this.selectedFinancialYearId,
    itemCode: this.selectedItemCode,
    receiptStatus: this.selectedReceiptStatus,
    searchText: this.searchText,
    pageIndex: this.pager.index,
    pageSize: this.pager.size,
  }));

  get hasActiveFilter(): boolean {
    return (
      this.selectedFinancialYearId > 0 ||
      (this.selectedItemCode !== '0' && !!this.selectedItemCode) ||
      !!this.selectedReceiptStatus ||
      !!this.searchText.trim()
    );
  }

  constructor(
    private readonly http: HttpClient,
    private readonly toastr: ToastrService,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.userId = resolveLoginUserId();
    this.authorityId = resolveLoginAuthorityId();
    this.loadFinancialYears();
    this.loadItemOptions();

    const saved = this.memory.restored;
    if (saved) {
      this.selectedFinancialYearId = Number(saved.financialYearId) || 0;
      this.selectedItemCode = saved.itemCode || '0';
      this.selectedReceiptStatus = saved.receiptStatus || '';
      this.searchText = saved.searchText || '';
      this.pager.restore(saved.pageIndex, saved.pageSize);
      this.loadDesk(false, true);
    } else {
      this.loadDesk();
    }
  }

  ngOnDestroy(): void {
    clearTimeout(this.searchTimer);
  }

  onFilterChange(): void {
    this.loadDesk();
  }

  /** Debounced server-side text search (PO no, item, supplier, consignee, dispatch/receipt no). */
  onSearchChange(): void {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.loadDesk(), 400);
  }

  clearSearch(): void {
    if (!this.searchText) return;
    this.searchText = '';
    clearTimeout(this.searchTimer);
    this.loadDesk();
  }

  clearFilters(): void {
    clearTimeout(this.searchTimer);
    this.selectedFinancialYearId = 0;
    this.selectedItemCode = '0';
    this.selectedReceiptStatus = '';
    this.searchText = '';
    this.loadDesk();
  }

  onPageChange(e: PageEvent): void {
    this.pager.onPage(e);
    this.loadDesk(false);
  }

  /** Server-side paging: API returns only the current page (with batches) plus `totalCount`. */
  loadDesk(resetPage = true, restoreScroll = false): void {
    if (!this.userId) {
      this.toastr.warning('Please login again — user id missing.');
      return;
    }

    if (resetPage) {
      this.pager.reset();
    }
    this.loading = true;
    const authQ = this.authorityId ? `&authorityId=${encodeURIComponent(this.authorityId)}` : '';
    const yearQ = this.selectedFinancialYearId > 0 ? `&financialYearId=${this.selectedFinancialYearId}` : '';
    const itemQ =
      this.selectedItemCode && this.selectedItemCode !== '0'
        ? `&itemCode=${encodeURIComponent(this.selectedItemCode)}`
        : '';
    const statusQ = this.selectedReceiptStatus ? `&receiptStatus=${this.selectedReceiptStatus}` : '';
    const search = this.searchText.trim();
    const searchQ = search ? `&search=${encodeURIComponent(search)}` : '';

    this.http
      .get<{ Items?: unknown; items?: unknown; TotalCount?: number; totalCount?: number }>(
        `${this.apiRoot}po-receipt-desk?userId=${this.userId}${authQ}${yearQ}${itemQ}${statusQ}${searchQ}` +
          `&page=${this.pager.index + 1}&pageSize=${this.pager.size}`,
      )
      .subscribe({
        next: (res) => {
          this.rows = this.mapRows(res?.Items ?? res?.items);
          this.totalCount = Number(res?.TotalCount ?? res?.totalCount ?? 0);
          this.loading = false;
          if (restoreScroll) {
            // Saved page no longer exists (e.g. row moved out of the filter after saving) → first page.
            if (!this.rows.length && this.pager.index > 0) {
              this.loadDesk(true);
              return;
            }
            this.memory.restoreScroll();
          }
        },
        error: (e) => {
          this.loading = false;
          this.rows = [];
          this.totalCount = 0;
          this.toastr.error(apiErrorMessage(e, 'Could not load PO receipt desk.'));
        },
      });
  }

  onReceiptAction(row: PoReceiptDeskRow, batch: PoReceiptBatch): void {
    const status = (batch.SupplyStatus || '').trim();
    if (status === 'Installation Completed' && batch.ReceiptId) {
      this.router.navigate(['/orders/po-installation-report'], {
        queryParams: { receiptId: batch.ReceiptId },
      });
      return;
    }

    const issueId = Number(batch.IssueId);
    if (!row.PoId || !row.ConsigneeId || !issueId) {
      this.toastr.warning('PO, consignee and issue are required to open receipt entry.');
      return;
    }

    this.router.navigate(['/orders/po-receipt-entry'], {
      queryParams: {
        poId: row.PoId,
        locId: row.ConsigneeId,
        issueId,
      },
    });
  }

  formatPrice(value?: number): string {
    if (value == null || Number.isNaN(value)) return '—';
    return value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  private loadFinancialYears(): void {
    this.http.get<FinancialYearOption[]>(`${this.apiRoot}financial-years`).subscribe({
      next: (res) => {
        this.financialYears = this.mapYears(res);
      },
      error: (e) => this.toastr.error(apiErrorMessage(e, 'Could not load financial years.')),
    });
  }

  private loadItemOptions(): void {
    this.http.get<PoEquipmentOption[]>(`${this.apiRoot}po-receipt-items`).subscribe({
      next: (res) => {
        this.itemOptions = this.mapItems(res);
      },
      error: (e) => this.toastr.error(apiErrorMessage(e, 'Could not load items.')),
    });
  }

  private mapYears(raw: unknown): FinancialYearOption[] {
    const arr = Array.isArray(raw) ? raw : [];
    return arr.map((r: Record<string, unknown>) => {
      const id = Number(r['FinancialYearId'] ?? r['financialYearId'] ?? 0);
      return { FinancialYearId: id, Year: String(r['Year'] ?? r['year'] ?? '') };
    });
  }

  private mapItems(raw: unknown): PoEquipmentOption[] {
    const arr = Array.isArray(raw) ? raw : [];
    return arr.map((r: Record<string, unknown>) => ({
      ItemName: String(r['ItemName'] ?? r['itemName'] ?? ''),
      ItemCodeAsPerTender: String(r['ItemCodeAsPerTender'] ?? r['itemCodeAsPerTender'] ?? '0'),
    }));
  }

  private mapRows(raw: unknown): PoReceiptDeskRow[] {
    const arr = Array.isArray(raw) ? raw : [];
    return arr.map((r: Record<string, unknown>) => ({
      PoItemId: Number(r['PoItemId'] ?? r['poItemId'] ?? 0),
      PoId: Number(r['PoId'] ?? r['poId'] ?? 0),
      ConsigneeId: Number(r['ConsigneeId'] ?? r['consigneeId'] ?? 0),
      LocationName: String(r['LocationName'] ?? r['locationName'] ?? ''),
      PoNo: String(r['PoNo'] ?? r['poNo'] ?? ''),
      PoDate: String(r['PoDate'] ?? r['poDate'] ?? ''),
      ItemName: String(r['ItemName'] ?? r['itemName'] ?? ''),
      ItemCode: String(r['ItemCode'] ?? r['itemCode'] ?? ''),
      SupplierName: String(r['SupplierName'] ?? r['supplierName'] ?? ''),
      Quantity: Number(r['Quantity'] ?? r['quantity'] ?? 0),
      TotalPrice:
        r['TotalPrice'] != null || r['totalPrice'] != null
          ? Number(r['TotalPrice'] ?? r['totalPrice'])
          : undefined,
      Batches: this.mapBatches(r['Batches'] ?? r['batches']),
    }));
  }

  private mapBatches(raw: unknown): PoReceiptBatch[] {
    const arr = Array.isArray(raw) ? raw : [];
    return arr.map((b: Record<string, unknown>) => ({
      IssueId: String(b['IssueId'] ?? b['issueId'] ?? ''),
      DispatchNo: String(b['DispatchNo'] ?? b['dispatchNo'] ?? ''),
      DispatchDate: String(b['DispatchDate'] ?? b['dispatchDate'] ?? ''),
      TentativeSupplyDate: String(b['TentativeSupplyDate'] ?? b['tentativeSupplyDate'] ?? ''),
      ReceiptNo: String(b['ReceiptNo'] ?? b['receiptNo'] ?? ''),
      ReceiptDate: String(b['ReceiptDate'] ?? b['receiptDate'] ?? ''),
      SuppliedQty: Number(b['SuppliedQty'] ?? b['suppliedQty'] ?? 0),
      SupplyStatus: String(b['SupplyStatus'] ?? b['supplyStatus'] ?? ''),
      ReceiptId:
        b['ReceiptId'] != null || b['receiptId'] != null
          ? Number(b['ReceiptId'] ?? b['receiptId'])
          : undefined,
    }));
  }
}
