import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatAutocompleteModule, MatAutocompleteTrigger } from '@angular/material/autocomplete';
import { ToastrService } from 'ngx-toastr';
import { environment } from '../../../../../environments/environment';
import { apiErrorMessage, resolveLoginUserId } from '../../shared/session.util';
import { printHtmlInFrame } from 'src/app/helper/print-window';
import { buildDmeIndentPrintHtml } from './dme-indent-print';
import { DateInputDirective } from '../../../../directives/date-input.directive';

interface IndentHeader {
  IndentId: number;
  UserId: number;
  McName: string;
  BudgetName: string;
  IndentDate: string;
  FinancialYearId: number;
  Year: string;
  Status: string;
  StatusLabel: string;
  AsLetterNo: string;
  AsDate: string;
  DispatchNo: string;
  IsCompleted: boolean;
}

interface EquipmentOption {
  ItemId: number;
  ItemCode: string;
  ItemName: string;
  ItemNameDisplay: string;
  ApproxRate: number;
  CategoryName: string;
}

interface DeptRow {
  LocationId: number;
  LocationName: string;
  CurrentStock: number;
  Pipeline: number;
  ExistingIndentQty: number;
  ApproxRate: number;
  qty: number | null;
  rate: number | null;
  remarks: string;
  saving: boolean;
}

interface CartRow {
  IndentItemId: number;
  LocationId: number;
  LocationName: string;
  ItemId: number;
  ItemCode: string;
  ItemName: string;
  EstimatedCost: number;
  IndentQuantity: number;
  Value: number;
  CurrentStock: number;
  Pipeline: number;
  Remarks: string;
  RcStatus: string;
  selected: boolean;
}

@Component({
  selector: 'app-dme-fac-add-indent',
  standalone: true,
  imports: [DateInputDirective, CommonModule, FormsModule, MatAutocompleteModule],
  templateUrl: './dme-fac-add-indent.component.html',
  styleUrls: ['./dme-fac-add-indent.component.css'],
})
export class DmeFacAddIndentComponent implements OnInit, OnDestroy {
  private readonly orderApi = `${environment.apiUrl}/DMEOrder/`;
  private readonly specApi = `${environment.apiUrl}/ReportSpecification/`;
  /** ItemId whose specification PDF is downloading (disables its buttons). */
  specDownloadingId: number | null = null;

  userId = 0;
  indentId = 0;
  loading = false;
  printLoading = false;
  equipmentLoading = false;
  deptLoading = false;
  deleting = false;

  header: IndentHeader | null = null;
  equipment: EquipmentOption[] = [];
  selectedItemId = 0;
  equipmentFilter = '';
  departments: DeptRow[] = [];
  cart: CartRow[] = [];

  showFinalizeModal = false;
  finalizeLoading = false;
  otpSending = false;
  otpSent = false;
  /** Seconds left before "Resend OTP" is allowed again. Kept when the modal is reopened. */
  otpCooldown = 0;
  private readonly otpCooldownSeconds = 60;
  private otpCooldownTimer: ReturnType<typeof setInterval> | null = null;
  finalizeMobile = '';
  finalizeEmail = '';
  finalizeFacilityName = '';
  finalizeOtp = '';
  /** TEMPORARY OTP bypass (environment.skipAfterLoginOtp) — see documentation/dme-ems-migration/otp-bypass.md. */
  readonly skipOtp = environment.skipAfterLoginOtp;
  /** True after the popup was opened once on this page; reopening must not wipe the OTP state. */
  private finalizeFormStarted = false;
  finalizeDispatchNo = '';
  finalizeDispatchDate = '';
  letterFile: File | null = null;
  specFile: File | null = null;

  constructor(
    private readonly http: HttpClient,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.userId = resolveLoginUserId();
    if (!this.userId) {
      this.toastr.warning('Please login again — user id missing.');
      return;
    }

    this.route.queryParamMap.subscribe((params) => {
      this.indentId = Number(params.get('indentId') || params.get('ICID') || 0);
      if (!this.indentId) {
        this.toastr.error('Indent id is required.');
        return;
      }
      this.loadPage();
    });
  }

  get filteredEquipment(): EquipmentOption[] {
    const q = this.equipmentFilter.trim().toLowerCase();
    if (!q) {
      return this.equipment;
    }
    return this.equipment.filter(
      (e) =>
        e.ItemNameDisplay.toLowerCase().includes(q) ||
        e.ItemCode.toLowerCase().includes(q) ||
        e.ItemName.toLowerCase().includes(q) ||
        e.CategoryName.toLowerCase().includes(q),
    );
  }

  /** Category of the equipment currently chosen in the search box (shown next to it). */
  get selectedCategory(): string {
    return this.equipment.find((e) => e.ItemId === this.selectedItemId)?.CategoryName ?? '';
  }

  /** Suggestions under the equipment search box (capped so a long list stays fast). */
  get equipmentSuggestions(): EquipmentOption[] {
    const selected = this.equipment.find((e) => e.ItemId === this.selectedItemId);
    // Text still equals the picked item → show the full list again so the user can switch.
    const list = selected && this.equipmentFilter === selected.ItemNameDisplay ? this.equipment : this.filteredEquipment;
    return list.slice(0, 100);
  }

  /**
   * Runs on every text change, including when a suggestion is picked (the autocomplete writes the
   * option's ItemNameDisplay into the box). Exact match → that equipment is selected; else none.
   */
  onEquipmentTyping(): void {
    const text = String(this.equipmentFilter ?? '');
    const match = this.equipment.find((e) => e.ItemNameDisplay === text);
    const nextId = match ? match.ItemId : 0;
    if (nextId !== this.selectedItemId) {
      this.selectedItemId = nextId;
      this.onEquipmentChange();
    }
  }

  /** ▾ button: open/close the equipment list like a normal select. */
  toggleEquipmentList(event: MouseEvent, trigger: MatAutocompleteTrigger, input: HTMLInputElement): void {
    event.stopPropagation();
    if (trigger.panelOpen) {
      trigger.closePanel();
      return;
    }
    input.focus();
    trigger.openPanel();
  }

  clearEquipment(): void {
    this.equipmentFilter = '';
    this.selectedItemId = 0;
    this.onEquipmentChange();
  }

  get selectedCount(): number {
    return this.cart.filter((r) => r.selected).length;
  }

  goBack(): void {
    this.router.navigate(['/indents/annual-indent']);
  }

  /** DMEFACADDIndent.aspx imgBtnSpecFile / grid "Specification" — item spec PDF from masitems_upload. */
  downloadSpecification(itemId: number): void {
    if (!itemId || this.specDownloadingId) return;
    this.specDownloadingId = itemId;
    this.http.get(`${this.specApi}items/${itemId}/download`, { responseType: 'blob' }).subscribe({
      next: (blob) => {
        this.specDownloadingId = null;
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Specification_${itemId}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: async (e) => {
        this.specDownloadingId = null;
        // Blob responses carry the API's JSON error as a Blob: read it so the reason is visible.
        let apiMsg = '';
        try {
          apiMsg = e?.error instanceof Blob ? JSON.parse(await e.error.text())?.message ?? '' : '';
        } catch {
          apiMsg = '';
        }
        if (e?.status === 404 && /on disk/i.test(apiMsg)) {
          this.toastr.warning('Specification is recorded for this item but the PDF is missing on the server.');
        } else if (e?.status === 404) {
          this.toastr.warning('There is no specification file in this item.');
        } else {
          this.toastr.error(apiMsg || 'Could not download specification.');
        }
      },
    });
  }

  /** DMEFACADDIndent.aspx btnPrint — prints directly in the legacy rdlDMEAIReport layout, no report page. */
  printIndent(): void {
    if (this.printLoading) return;
    this.printLoading = true;
    this.http
      .get<Record<string, unknown>>(`${this.orderApi}facility-indents/${this.indentId}/report?userId=${this.userId}`)
      .subscribe({
        next: (res) => {
          this.printLoading = false;
          printHtmlInFrame(buildDmeIndentPrintHtml(res));
        },
        error: (e) => {
          this.printLoading = false;
          this.toastr.error(apiErrorMessage(e, 'Could not load indent for print.'));
        },
      });
  }

  onEquipmentChange(): void {
    this.departments = [];
  }

  showDepartments(): void {
    if (!this.selectedItemId) {
      this.toastr.warning('Select equipment first.');
      return;
    }
    if (this.header?.IsCompleted) {
      this.toastr.warning('Indent is completed. Items cannot be added.');
      return;
    }

    this.deptLoading = true;
    this.http
      .get<unknown[]>(
        `${this.orderApi}facility-indents/${this.indentId}/departments?userId=${this.userId}&itemId=${this.selectedItemId}`,
      )
      .subscribe({
        next: (res) => {
          this.departments = this.mapDepartments(res);
          this.deptLoading = false;
          if (!this.departments.length) {
            this.toastr.info('No departments found for this indent.');
          }
        },
        error: (e) => {
          this.deptLoading = false;
          this.departments = [];
          this.toastr.error(apiErrorMessage(e, 'Could not load departments.'));
        },
      });
  }

  addLine(row: DeptRow): void {
    if (this.header?.IsCompleted) {
      this.toastr.warning('Indent is completed. Items cannot be added.');
      return;
    }
    const qty = Number(row.qty ?? 0);
    const rate = Number(row.rate ?? 0);
    if (!qty || qty <= 0) {
      this.toastr.warning('Indent qty should be greater than zero.');
      return;
    }
    if (rate < 0) {
      this.toastr.warning('Approx rate cannot be negative.');
      return;
    }

    row.saving = true;
    this.http
      .post(`${this.orderApi}facility-indents/${this.indentId}/items`, {
        UserId: this.userId,
        ItemId: this.selectedItemId,
        LocationId: row.LocationId,
        FacilityIndQty: qty,
        ApproxRate: rate,
        Remarks: (row.remarks || '').trim(),
      })
      .subscribe({
        next: (res: { message?: string }) => {
          row.saving = false;
          row.qty = null;
          row.remarks = '';
          this.toastr.success(res?.message ?? 'Saved successfully.');
          this.loadCart();
          this.showDepartments();
        },
        error: (e) => {
          row.saving = false;
          this.toastr.error(apiErrorMessage(e, 'Could not save indent item.'));
        },
      });
  }

  toggleSelectAll(checked: boolean): void {
    this.cart.forEach((row) => (row.selected = checked));
  }

  deleteSelected(): void {
    if (this.header?.IsCompleted) {
      this.toastr.warning('Indent is completed. Delete not allowed.');
      return;
    }
    const ids = this.cart.filter((r) => r.selected).map((r) => r.IndentItemId);
    if (!ids.length) {
      this.toastr.warning('Select at least one item to delete.');
      return;
    }

    this.deleting = true;
    this.http
      .post(`${this.orderApi}facility-indents/${this.indentId}/items/delete`, {
        UserId: this.userId,
        IndentItemIds: ids,
      })
      .subscribe({
        next: (res: { message?: string }) => {
          this.deleting = false;
          this.toastr.success(res?.message ?? 'Deleted.');
          this.loadCart();
          if (this.selectedItemId) {
            this.showDepartments();
          }
        },
        error: (e) => {
          this.deleting = false;
          this.toastr.error(apiErrorMessage(e, 'Could not delete items.'));
        },
      });
  }

  openFinalizeModal(): void {
    if (this.header?.IsCompleted) {
      this.toastr.warning('Indent is Complete , Now No updation is allowed.');
      return;
    }
    if (!this.cart.length) {
      this.toastr.warning('Please Enter Indent First');
      return;
    }

    // Reopening (e.g. after printing the report) keeps the OTP already sent, typed values and files.
    if (!this.finalizeFormStarted) {
      this.resetFinalizeForm();
      this.finalizeFormStarted = true;
    }
    this.showFinalizeModal = true;
    this.http
      .get<Record<string, unknown>>(
        `${this.orderApi}facility-indents/${this.indentId}/otp-contact?userId=${this.userId}`,
      )
      .subscribe({
        next: (res) => {
          // Keep a number/email the user already edited in this popup.
          this.finalizeMobile ||= String(res['mobile'] ?? res['Mobile'] ?? '');
          this.finalizeEmail ||= String(res['email'] ?? res['Email'] ?? '');
          this.finalizeFacilityName = String(res['facilityName'] ?? res['FacilityName'] ?? '');
        },
        error: (e) => {
          this.toastr.error(apiErrorMessage(e, 'Could not load contact details.'));
        },
      });
  }

  closeFinalizeModal(): void {
    if (this.finalizeLoading) {
      return;
    }
    this.showFinalizeModal = false;
  }

  sendFinalizeOtp(): void {
    if (this.otpSending || this.otpCooldown > 0) {
      return;
    }
    if (!this.finalizeMobile.trim()) {
      this.toastr.warning('Please Provide Mobile Number.');
      return;
    }
    if (!this.finalizeEmail.trim()) {
      this.toastr.warning('Please Provide Email Id.');
      return;
    }

    this.otpSending = true;
    this.http
      .post<{ message?: string }>(`${this.orderApi}facility-indents/${this.indentId}/send-otp`, {
        UserId: this.userId,
        Mobile: this.finalizeMobile.trim(),
        Email: this.finalizeEmail.trim(),
      })
      .subscribe({
        next: (res) => {
          this.otpSending = false;
          this.otpSent = true;
          this.startOtpCooldown();
          this.toastr.success(res?.message ?? 'OTP is sent to Your Mobile Number.');
        },
        error: (e) => {
          this.otpSending = false;
          this.toastr.error(apiErrorMessage(e, 'Failed to send OTP.'));
        },
      });
  }

  onLetterSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.letterFile = input.files?.[0] ?? null;
  }

  onSpecSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.specFile = input.files?.[0] ?? null;
  }

  submitFinalize(): void {
    if (!this.skipOtp && !this.finalizeOtp.trim()) {
      this.toastr.warning('Please Submit 4 digit OTP sent on your mobile/email ');
      return;
    }
    if (!this.finalizeDispatchNo.trim()) {
      this.toastr.warning('Please enter Dispatch No.');
      return;
    }
    if (!this.finalizeDispatchDate.trim()) {
      this.toastr.warning('Please enter Dispatch Date.');
      return;
    }
    if (!this.letterFile) {
      this.toastr.warning('Please Select Document to Upload.');
      return;
    }
    // Covering letter is mandatory; specification PDF is optional.
    if (
      !this.letterFile.name.toLowerCase().endsWith('.pdf') ||
      (this.specFile && !this.specFile.name.toLowerCase().endsWith('.pdf'))
    ) {
      this.toastr.warning('Please upload pdf file only');
      return;
    }
    if (this.letterFile.size > 2_000_000) {
      this.toastr.warning("You can't upload file more then 2 mb.");
      return;
    }
    if (this.specFile && this.specFile.size > 5_000_000) {
      this.toastr.warning("You can't upload file more then 5 mb.");
      return;
    }

    const form = new FormData();
    form.append('userId', String(this.userId));
    form.append('otp', this.finalizeOtp.trim());
    form.append('dispatchNo', this.finalizeDispatchNo.trim());
    // Calendar gives yyyy-MM-dd; API expects dd/MM/yyyy.
    const [y, m, d] = this.finalizeDispatchDate.trim().split('-');
    form.append('dispatchDate', d ? `${d}/${m}/${y}` : this.finalizeDispatchDate.trim());
    form.append('letter', this.letterFile, this.letterFile.name);
    if (this.specFile) form.append('spec', this.specFile, this.specFile.name);

    this.finalizeLoading = true;
    this.http
      .post<{ message?: string }>(`${this.orderApi}facility-indents/${this.indentId}/finalize`, form)
      .subscribe({
        next: (res) => {
          this.finalizeLoading = false;
          this.showFinalizeModal = false;
          this.toastr.success(res?.message ?? 'Uploaded Successfully.');
          void this.router.navigate(['/indents/annual-indent']);
        },
        error: (e) => {
          this.finalizeLoading = false;
          this.toastr.error(apiErrorMessage(e, 'Failed to Upload ,Please Retry'));
        },
      });
  }

  ngOnDestroy(): void {
    this.stopOtpCooldown();
  }

  private startOtpCooldown(): void {
    this.stopOtpCooldown();
    this.otpCooldown = this.otpCooldownSeconds;
    this.otpCooldownTimer = setInterval(() => {
      this.otpCooldown--;
      if (this.otpCooldown <= 0) this.stopOtpCooldown();
    }, 1000);
  }

  private stopOtpCooldown(): void {
    if (this.otpCooldownTimer) clearInterval(this.otpCooldownTimer);
    this.otpCooldownTimer = null;
    this.otpCooldown = 0;
  }

  private resetFinalizeForm(): void {
    this.otpSending = false;
    this.otpSent = false;
    this.finalizeLoading = false;
    this.finalizeMobile = '';
    this.finalizeEmail = '';
    this.finalizeFacilityName = '';
    this.finalizeOtp = '';
    this.finalizeDispatchNo = '';
    this.finalizeDispatchDate = '';
    this.letterFile = null;
    this.specFile = null;
  }

  private loadPage(): void {
    this.loading = true;
    this.http
      .get<Record<string, unknown>>(`${this.orderApi}facility-indents/${this.indentId}?userId=${this.userId}`)
      .subscribe({
        next: (res) => {
          this.header = this.mapHeader(res);
          this.loading = false;
          this.loadEquipment();
          this.loadCart();
        },
        error: (e) => {
          this.loading = false;
          this.header = null;
          this.toastr.error(apiErrorMessage(e, 'Could not load indent.'));
        },
      });
  }

  private loadEquipment(): void {
    this.equipmentLoading = true;
    this.http.get<unknown[]>(`${this.orderApi}facility-indent-equipment`).subscribe({
      next: (res) => {
        this.equipment = this.mapEquipment(res);
        this.equipmentLoading = false;
      },
      error: (e) => {
        this.equipmentLoading = false;
        this.equipment = [];
        this.toastr.error(apiErrorMessage(e, 'Could not load equipment list.'));
      },
    });
  }

  private loadCart(): void {
    this.http
      .get<unknown[]>(`${this.orderApi}facility-indents/${this.indentId}/items?userId=${this.userId}`)
      .subscribe({
        next: (res) => (this.cart = this.mapCart(res)),
        error: (e) => {
          this.cart = [];
          this.toastr.error(apiErrorMessage(e, 'Could not load indent items.'));
        },
      });
  }

  private mapHeader(raw: Record<string, unknown>): IndentHeader {
    const status = String(raw['status'] ?? raw['Status'] ?? '');
    const completed = Boolean(raw['isCompleted'] ?? raw['IsCompleted']) || status.toUpperCase() === 'C';
    return {
      IndentId: Number(raw['indentId'] ?? raw['IndentId'] ?? this.indentId),
      UserId: Number(raw['userId'] ?? raw['UserId'] ?? 0),
      McName: String(raw['mcName'] ?? raw['McName'] ?? ''),
      BudgetName: String(raw['budgetName'] ?? raw['BudgetName'] ?? ''),
      IndentDate: String(raw['indentDate'] ?? raw['IndentDate'] ?? ''),
      FinancialYearId: Number(raw['financialYearId'] ?? raw['FinancialYearId'] ?? 0),
      Year: String(raw['year'] ?? raw['Year'] ?? ''),
      Status: status,
      StatusLabel: String(raw['statusLabel'] ?? raw['StatusLabel'] ?? (completed ? 'Completed' : 'Incomplete')),
      AsLetterNo: String(raw['asLetterNo'] ?? raw['AsLetterNo'] ?? ''),
      AsDate: String(raw['asDate'] ?? raw['AsDate'] ?? ''),
      DispatchNo: String(raw['dispatchNo'] ?? raw['DispatchNo'] ?? ''),
      IsCompleted: completed,
    };
  }

  private mapEquipment(raw: unknown): EquipmentOption[] {
    const arr = Array.isArray(raw) ? raw : [];
    const list = arr.map((r: Record<string, unknown>) => ({
      ItemId: Number(r['itemId'] ?? r['ItemId'] ?? 0),
      ItemCode: String(r['itemCode'] ?? r['ItemCode'] ?? ''),
      ItemName: String(r['itemName'] ?? r['ItemName'] ?? '').trim(),
      ItemNameDisplay: String(r['itemNameDisplay'] ?? r['ItemNameDisplay'] ?? ''),
      ApproxRate: Number(r['approxRate'] ?? r['ApproxRate'] ?? 0),
      CategoryName: String(r['categoryName'] ?? r['CategoryName'] ?? '').trim(),
    }));
    // Users pick by name, not code: show just the name. The text must stay unique because the box
    // selects by exact text, so the code is added only when two items share the same name.
    const nameCount = new Map<string, number>();
    list.forEach((e) => nameCount.set(e.ItemName.toLowerCase(), (nameCount.get(e.ItemName.toLowerCase()) ?? 0) + 1));
    list.forEach((e) => {
      if (e.ItemName && nameCount.get(e.ItemName.toLowerCase()) === 1) e.ItemNameDisplay = e.ItemName;
      else if (e.ItemName) e.ItemNameDisplay = `${e.ItemName} (${e.ItemCode})`;
    });
    return list;
  }

  private mapDepartments(raw: unknown): DeptRow[] {
    const arr = Array.isArray(raw) ? raw : [];
    return arr.map((r: Record<string, unknown>) => {
      const rate = Number(r['approxRate'] ?? r['ApproxRate'] ?? 0);
      return {
        LocationId: Number(r['locationId'] ?? r['LocationId'] ?? 0),
        LocationName: String(r['locationName'] ?? r['LocationName'] ?? ''),
        CurrentStock: Number(r['currentStock'] ?? r['CurrentStock'] ?? 0),
        Pipeline: Number(r['pipeline'] ?? r['Pipeline'] ?? 0),
        ExistingIndentQty: Number(r['existingIndentQty'] ?? r['ExistingIndentQty'] ?? 0),
        ApproxRate: rate,
        qty: null,
        rate: rate > 0 ? rate : null,
        remarks: '',
        saving: false,
      };
    });
  }

  private mapCart(raw: unknown): CartRow[] {
    const arr = Array.isArray(raw) ? raw : [];
    return arr.map((r: Record<string, unknown>) => ({
      IndentItemId: Number(r['indentItemId'] ?? r['IndentItemId'] ?? 0),
      LocationId: Number(r['locationId'] ?? r['LocationId'] ?? 0),
      LocationName: String(r['locationName'] ?? r['LocationName'] ?? ''),
      ItemId: Number(r['itemId'] ?? r['ItemId'] ?? 0),
      ItemCode: String(r['itemCode'] ?? r['ItemCode'] ?? ''),
      ItemName: String(r['itemName'] ?? r['ItemName'] ?? ''),
      EstimatedCost: Number(r['estimatedCost'] ?? r['EstimatedCost'] ?? 0),
      IndentQuantity: Number(r['indentQuantity'] ?? r['IndentQuantity'] ?? 0),
      Value: Number(r['value'] ?? r['Value'] ?? 0),
      CurrentStock: Number(r['currentStock'] ?? r['CurrentStock'] ?? 0),
      Pipeline: Number(r['pipeline'] ?? r['Pipeline'] ?? 0),
      Remarks: String(r['remarks'] ?? r['Remarks'] ?? ''),
      RcStatus: String(r['rcStatus'] ?? r['RcStatus'] ?? ''),
      selected: false,
    }));
  }
}
