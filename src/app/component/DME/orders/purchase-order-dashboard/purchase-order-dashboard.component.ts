import { CommonModule, Location } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { environment } from '../../../../../environments/environment';
import { DmePageSkeletonComponent } from '../../shared/dme-page-skeleton/dme-page-skeleton.component';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { ListPager } from 'src/app/helper/list-pager';

type PoAttachmentType = 'reagent' | 'accessories';

interface FinancialYearOption {
  FinancialYearId: number;
  Year: string;
}

interface PoEquipmentOption {
  ItemId: number;
  ItemName: string;
  ItemCodeAsPerTender: string;
}

interface PoDashboardRow {
  PoId: number;
  ItemName: string;
  Code: string;
  IndentDt: string;
  IndentYear: string;
  IndentQuantity: number;
  PoNo: string;
  PoDate: string;
  PoYear: string;
  PoQty: number;
  TenderNo: string;
  TenderDate: string;
  SupplierName: string;
  FilePathReagent?: string;
  FilePathAccessories?: string;
}

@Component({
  selector: 'app-purchase-order-dashboard',
  standalone: true,
  imports: [MatPaginatorModule, CommonModule, FormsModule, NgSelectModule, DmePageSkeletonComponent],
  templateUrl: './purchase-order-dashboard.component.html',
  styleUrls: ['./purchase-order-dashboard.component.css'],
})
export class PurchaseOrderDashboardComponent implements OnInit {
  readonly pager = new ListPager();
  private readonly apiRoot = `${environment.apiUrl}/DMEOrder/`;

  financialYears: FinancialYearOption[] = [];
  equipmentOptions: PoEquipmentOption[] = [];
  rows: PoDashboardRow[] = [];
  totalCount = 0;

  selectedFinancialYearId = 0;
  selectedItemCode = '0';
  loading = false;
  userId = 0;

  get hasActiveFilter(): boolean {
    return this.selectedFinancialYearId > 0 || (this.selectedItemCode !== '0' && !!this.selectedItemCode);
  }

  constructor(
    private readonly http: HttpClient,
    private readonly toastr: ToastrService,
    private readonly router: Router,
    private readonly location: Location,
  ) {}

  ngOnInit(): void {
    this.userId = this.resolveUserId();
    this.loadFinancialYears();
    this.loadEquipmentOptions();
    this.loadOrders();
  }

  onFilterChange(): void {
    this.loadOrders();
  }

  clearFilters(): void {
    this.selectedFinancialYearId = 0;
    this.selectedItemCode = '0';
    this.loadOrders();
  }

  onPageChange(e: PageEvent): void {
    this.pager.onPage(e);
    this.loadOrders(false);
  }

  /** Server-side paging: API returns only the current page plus `totalCount`. */
  loadOrders(resetPage = true): void {
    if (!this.userId) {
      this.toastr.warning('Please login again — user id missing.');
      return;
    }

    if (resetPage) {
      this.pager.reset();
    }
    this.loading = true;
    const itemQ =
      this.selectedItemCode && this.selectedItemCode !== '0'
        ? `&itemCode=${encodeURIComponent(this.selectedItemCode)}`
        : '';
    this.http
      .get<{ Items?: unknown; items?: unknown; TotalCount?: number; totalCount?: number }>(
        `${this.apiRoot}po-dashboard?userId=${this.userId}&financialYearId=${this.selectedFinancialYearId}${itemQ}` +
          `&page=${this.pager.index + 1}&pageSize=${this.pager.size}`,
      )
      .subscribe({
        next: (res) => {
          this.rows = this.mapRows(res?.Items ?? res?.items);
          this.totalCount = Number(res?.TotalCount ?? res?.totalCount ?? 0);
          this.loading = false;
        },
        error: (e) => {
          this.loading = false;
          this.rows = [];
          this.totalCount = 0;
          this.toastr.error(this.apiError(e, 'Could not load purchase orders.'));
        },
      });
  }

  hasFile(path?: string): boolean {
    return Boolean(path?.trim());
  }

  /** Same new-tab open as supplier PO Supply Print (`target=_blank`). */
  printUrl(row: PoDashboardRow): string {
    if (!row.PoId) {
      return '#';
    }
    const urlTree = this.router.createUrlTree(['/orders/po-print'], {
      queryParams: { poId: row.PoId },
    });
    return this.location.prepareExternalUrl(this.router.serializeUrl(urlTree));
  }

  openAttachment(row: PoDashboardRow, fileType: PoAttachmentType): void {
    if (!this.userId || !row.PoId) {
      this.toastr.warning('Please login again — user id missing.');
      return;
    }

    this.http
      .get(`${this.apiRoot}po-attachment?userId=${this.userId}&poId=${row.PoId}&fileType=${fileType}`, {
        responseType: 'blob',
        observe: 'response',
      })
      .subscribe({
        next: (res) => {
          const blob = res.body;
          if (!blob || blob.size === 0) {
            this.toastr.error('File not found.');
            return;
          }
          if (blob.type && blob.type.includes('application/json')) {
            blob.text().then((t) => {
              try {
                const parsed = JSON.parse(t) as { message?: string };
                this.toastr.error(parsed.message || 'Could not open file.');
              } catch {
                this.toastr.error('Could not open file.');
              }
            });
            return;
          }

          const url = window.URL.createObjectURL(blob);
          const opened = window.open(url, '_blank');
          if (!opened) {
            const a = document.createElement('a');
            a.href = url;
            a.download = `${fileType}_${row.PoId}.pdf`;
            a.click();
          }
          setTimeout(() => window.URL.revokeObjectURL(url), 60_000);
        },
        error: async (e) => {
          let msg = 'Could not open file.';
          const errBlob = e?.error;
          if (errBlob instanceof Blob) {
            try {
              const parsed = JSON.parse(await errBlob.text()) as { message?: string; detail?: string };
              msg = parsed.detail || parsed.message || msg;
            } catch {
              /* keep default */
            }
          }
          this.toastr.error(msg);
        },
      });
  }

  private loadFinancialYears(): void {
    this.http.get<FinancialYearOption[]>(`${this.apiRoot}financial-years`).subscribe({
      next: (res) => {
        this.financialYears = this.mapYears(res);
        this.selectedFinancialYearId = 0;
      },
      error: (e) => this.toastr.error(this.apiError(e, 'Could not load financial years.')),
    });
  }

  private loadEquipmentOptions(): void {
    this.http.get<PoEquipmentOption[]>(`${this.apiRoot}po-equipment-options`).subscribe({
      next: (res) => {
        this.equipmentOptions = this.mapEquipment(res);
        this.selectedItemCode = '0';
      },
      error: (e) => this.toastr.error(this.apiError(e, 'Could not load equipment list.')),
    });
  }

  private resolveUserId(): number {
    const login = JSON.parse(localStorage.getItem('loginData') || '{}');
    return Number(login.user_id ?? login.userId ?? login.DistId ?? 0);
  }

  private mapYears(raw: unknown): FinancialYearOption[] {
    const arr = Array.isArray(raw) ? raw : [];
    return arr.map((r: Record<string, unknown>) => {
      const id = Number(r['FinancialYearId'] ?? r['financialYearId'] ?? 0);
      return { FinancialYearId: id, Year: String(r['Year'] ?? r['year'] ?? '') };
    });
  }

  private mapEquipment(raw: unknown): PoEquipmentOption[] {
    const arr = Array.isArray(raw) ? raw : [];
    return arr.map((r: Record<string, unknown>) => ({
      ItemId: Number(r['ItemId'] ?? r['itemId'] ?? 0),
      ItemName: String(r['ItemName'] ?? r['itemName'] ?? ''),
      ItemCodeAsPerTender: String(r['ItemCodeAsPerTender'] ?? r['itemCodeAsPerTender'] ?? '0'),
    }));
  }

  private mapRows(raw: unknown): PoDashboardRow[] {
    const arr = Array.isArray(raw) ? raw : [];
    return arr.map((r: Record<string, unknown>) => ({
      PoId: Number(r['PoId'] ?? r['poId'] ?? 0),
      ItemName: String(r['ItemName'] ?? r['itemName'] ?? ''),
      Code: String(r['Code'] ?? r['code'] ?? ''),
      IndentDt: String(r['IndentDt'] ?? r['indentDt'] ?? ''),
      IndentYear: String(r['IndentYear'] ?? r['indentYear'] ?? ''),
      IndentQuantity: Number(r['IndentQuantity'] ?? r['indentQuantity'] ?? 0),
      PoNo: String(r['PoNo'] ?? r['poNo'] ?? ''),
      PoDate: String(r['PoDate'] ?? r['poDate'] ?? ''),
      PoYear: String(r['PoYear'] ?? r['poYear'] ?? ''),
      PoQty: Number(r['PoQty'] ?? r['poQty'] ?? 0),
      TenderNo: String(r['TenderNo'] ?? r['tenderNo'] ?? ''),
      TenderDate: String(r['TenderDate'] ?? r['tenderDate'] ?? ''),
      SupplierName: String(r['SupplierName'] ?? r['supplierName'] ?? ''),
      FilePathReagent: r['FilePathReagent'] ?? r['filePathReagent'] ? String(r['FilePathReagent'] ?? r['filePathReagent']) : undefined,
      FilePathAccessories: r['FilePathAccessories'] ?? r['filePathAccessories']
        ? String(r['FilePathAccessories'] ?? r['filePathAccessories'])
        : undefined,
    }));
  }

  private apiError(err: { error?: { message?: string; detail?: string } }, fallback: string): string {
    const detail = err?.error?.detail?.trim();
    const message = err?.error?.message?.trim();
    return detail ? (message ? `${message} (${detail})` : detail) : message || fallback;
  }
}
