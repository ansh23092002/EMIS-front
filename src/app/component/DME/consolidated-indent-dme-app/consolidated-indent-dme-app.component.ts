import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatOptionModule } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSort, MatSortModule, SortDirection } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { Router, ActivatedRoute } from '@angular/router';
import { NgbCollapseModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { MatTableExporterModule } from 'mat-table-exporter';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { CollapseModule } from 'src/app/collapse';
import { MaterialModule } from 'src/app/material-module';
import { ApiService } from 'src/app/service/api.service';
import { pageMemory } from '../shared/page-memory';
import { environment } from 'src/environments/environment';

interface ConsolidatedIndentAppMemory {
  userId: number | null;
  yearId: number | null;
  textFilter: string;
  /** Kept for older saved state; the list now always loads on open. */
  loaded: boolean;
  pageIndex: number;
  pageSize: number;
  sortActive: string;
  sortDirection: SortDirection;
}
export interface ConsolidatedIndentItem {
  Description: string;
  IndentId: number;
  LocationId: number;
  DirectorateId: number;
  FinancialYearId: number;
  ConsolidatedDate: string;
  /** dd/MM/yyyy string from the API. */
  Entrydate: string;
  FinalQty: number;
  NosIndentQty: number;
  EStatus: string;
  UploadStatus: string;
  UserName: string;
  UserId: number;
  DirApproved: string;
  DispatchNo: string | null;
  DispatchDT: string | null;
}
export interface AuthorityUser {
  UserId: number;
  EmailId: string;
  UserName: string;
  Designation: string;
  DisplayText?: string;
}
export interface FinancialYear {
  FinancialYearId: number;
  Year: string;
}

@Component({
  selector: 'app-consolidated-indent-dme-app',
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
  ],
  templateUrl: './consolidated-indent-dme-app.component.html',
  styleUrl: './consolidated-indent-dme-app.component.css',
})
export class ConsolidatedIndentDMEAppComponent implements OnInit {
  authorityUsers: AuthorityUser[] = [];
  selectedUserId: number | null = null;
years: FinancialYear[] = [];
selectedYearId: number | null = null;
displayedColumns: string[] = [
  'sno',
  'UserName',
  'ConsolidatedDate',
  'DispatchNo',
  'DispatchDT',
  // 'Entrydate',
  'NosIndentQty',
  'validateApprove',
  'indentReport',
  'facilityLetter',
  'directorateLetter'
];
dataSource = new MatTableDataSource<ConsolidatedIndentItem>([]);
@ViewChild('paginator') paginator!: MatPaginator;
@ViewChild('sort') sort!: MatSort;
/** Search box text (kept so it can be restored on Back). */
textFilter = '';
private loaded = false;

/** Restores authority user + year + search + page + sort + scroll when returning from Approve / Indent Report. */
private readonly memory = pageMemory<ConsolidatedIndentAppMemory>('consolidated-indent-dme-app', () => ({
  userId: this.selectedUserId,
  yearId: this.selectedYearId,
  textFilter: this.textFilter,
  loaded: this.loaded,
  pageIndex: this.paginator?.pageIndex ?? 0,
  pageSize: this.paginator?.pageSize ?? 5,
  sortActive: this.sort?.active ?? '',
  sortDirection: this.sort?.direction ?? '',
}));
  constructor(
    private spinner: NgxSpinnerService,
    private api: ApiService,
    public toastr: ToastrService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private route: ActivatedRoute,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.loadAuthorityUsers();
    this.loadfinancialyears();
    const saved = this.memory.restored;
    if (saved) {
      this.selectedUserId = saved.userId ?? null;
      this.selectedYearId = saved.yearId ?? null;
      this.textFilter = saved.textFilter || '';
      this.dataSource.filter = this.textFilter.trim().toLowerCase();
    }
    // Latest indents load straight away (no Show button); filters re-query on change.
    this.loadConsolidatedIndentList(saved ?? undefined);
  }
ngAfterViewInit(): void {
  this.dataSource.paginator = this.paginator;
  this.dataSource.sort = this.sort;
}
loadAuthorityUsers(): void {
  this.api.get('DMEIndent/Users/GetAuthorityUsers').subscribe({
    next: (res: any) => {
      const users = Array.isArray(res) ? (res as AuthorityUser[]) : [];
      this.authorityUsers = users.map(u => ({
        ...u,
        DisplayText: u.Designation ? `${u.UserName} (${u.Designation})` : u.UserName
      }));
    },
    error: (err: any) => {
      console.error('Error loading authority users:', err);
      this.toastr.error('Failed to load authority users');
    }
  });
}

loadfinancialyears(): void {
  // https://localhost:7036/api/DMEOrder/financial-years
  this.api.get('DMEOrder/financial-years').subscribe({
    next: (res: any) => {
      const list: FinancialYear[] = Array.isArray(res) ? res : [];
      this.years = list.filter(y => y.FinancialYearId !== 0);
    },
    error: (err: any) => {
      console.error('Error loading financial years:', err);
      this.toastr.error('Failed to load financial years');
    }
  });
}

onFinancialYearChange(year: FinancialYear | null): void {
  this.selectedYearId = year ? year.FinancialYearId : null;
  this.loadConsolidatedIndentList();
}
  onAuthorityUserChange(user: AuthorityUser | null): void {
    this.selectedUserId = user ? user.UserId : null;
    this.loadConsolidatedIndentList();
  }


loadConsolidatedIndentList(restore?: ConsolidatedIndentAppMemory): void {

  const params: string[] = [];
  if (this.selectedYearId) {
    params.push(`yearId=${this.selectedYearId}`);
  }
  if (this.selectedUserId) {
    params.push(`userId=${this.selectedUserId}`);
  }

  const queryString = params.length > 0 ? `?${params.join('&')}` : '';

  this.spinner.show();
  this.api.get(`DMEIndent/Indent/GetConsolidatedIndentList${queryString}`).subscribe({
    next: (res: any) => {
      const rows: ConsolidatedIndentItem[] = Array.isArray(res) ? res : [];
      this.dataSource.data = rows;
      this.loaded = true;
      if (restore) {
        // Paginator/sort are bound in ngAfterViewInit; apply the saved view after it.
        setTimeout(() => this.applyRestoredView(restore));
      } else {
        this.dataSource.paginator?.firstPage();
      }
      this.spinner.hide();
    },
    error: (err: any) => {
      console.error('Error loading consolidated indent list:', err);
      this.toastr.error('Failed to load consolidated indent list');
      this.spinner.hide();
    }
  });
}

private applyRestoredView(saved: ConsolidatedIndentAppMemory): void {
  if (this.sort && saved.sortActive && saved.sortDirection) {
    this.sort.active = saved.sortActive;
    this.sort.direction = saved.sortDirection;
    this.sort.sortChange.emit({ active: saved.sortActive, direction: saved.sortDirection });
  }
  if (this.paginator) {
    this.paginator.pageSize = saved.pageSize || this.paginator.pageSize;
    this.paginator.pageIndex = saved.pageIndex || 0;
    this.dataSource.paginator = this.paginator;
  }
  this.memory.restoreScroll();
}

applyTextFilter(event: Event): void {
  const filterValue = (event.target as HTMLInputElement).value || '';
  this.textFilter = filterValue;
  this.dataSource.filter = filterValue.trim().toLowerCase();

  if (this.dataSource.paginator) {
    this.dataSource.paginator.firstPage();
  }
}


onShowIndentReport(row: ConsolidatedIndentItem): void {
   this.router.navigate(['/IndentReportDMEMCwise'], {
    queryParams: { ICID: row.IndentId }
  });
}

onDownloadFacilityLetter(row: ConsolidatedIndentItem): void {
  this.downloadIndentLetter(row, 'facility-letter', `facility_indent_${row.IndentId}.pdf`);
}

onDownloadDirectorateLetter(row: ConsolidatedIndentItem): void {
  this.downloadIndentLetter(row, 'directorate-letter', `directorate_indent_${row.IndentId}.pdf`);
}

/** Legacy ConsolidatedIndentDME_App.aspx Download / Downloaddir row commands. */
private downloadIndentLetter(row: ConsolidatedIndentItem, kind: 'facility-letter' | 'directorate-letter', fallbackName: string): void {
  if (!row?.IndentId) {
    this.toastr.warning('Indent id missing.');
    return;
  }
  this.spinner.show();
  this.http
    .get(`${environment.apiUrl}/DMEIndent/Indent/${row.IndentId}/${kind}`, { responseType: 'blob', observe: 'response' })
    .subscribe({
      next: (res) => {
        this.spinner.hide();
        const body = res.body;
        if (!body || body.size === 0) {
          this.toastr.error('File not found.');
          return;
        }
        // A JSON body here is an API message, not the PDF.
        if (body.type?.includes('application/json')) {
          body.text().then((t) => {
            try { this.toastr.error(JSON.parse(t)?.message || 'File not found.'); }
            catch { this.toastr.error('File not found.'); }
          });
          return;
        }
        const cd = res.headers.get('content-disposition') || '';
        const match = /filename\*?=(?:UTF-8'')?"?([^";]+)/i.exec(cd);
        const fileName = match ? decodeURIComponent(match[1].trim()) : fallbackName;
        const blob = body.type === 'application/pdf' ? body : new Blob([body], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => window.URL.revokeObjectURL(url), 10000);
      },
      error: async (e) => {
        this.spinner.hide();
        let msg = e?.status === 0
          ? 'Could not reach the server (network/CORS).'
          : `Download failed (HTTP ${e?.status}).`;
        try {
          if (e?.error instanceof Blob) {
            const parsed = JSON.parse(await e.error.text());
            msg = parsed?.message || msg;
          }
        } catch { /* keep default */ }
        this.toastr.error(msg);
      },
    });
}

onValidateAndApprove(row: ConsolidatedIndentItem): void {
  if (row?.DirApproved === 'Approved') {
    return;
  }
  this.router.navigate(['/DMEFACAPPROVE'], {
    queryParams: { ICID: row.IndentId }
  });
}


}