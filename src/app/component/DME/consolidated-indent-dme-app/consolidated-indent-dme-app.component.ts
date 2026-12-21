import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatOptionModule } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSort, MatSortModule } from '@angular/material/sort';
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
export interface ConsolidatedIndentItem {
  Description: string;
  IndentId: number;
  LocationId: number;
  DirectorateId: number;
  FinancialYearId: number;
  ConsolidatedDate: string;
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
  'Entrydate',
  'NosIndentQty',
  'validateApprove',
  'indentReport',
  'facilityLetter',
  'directorateLetter'
];
dataSource = new MatTableDataSource<ConsolidatedIndentItem>([]);
@ViewChild('paginator') paginator!: MatPaginator;
@ViewChild('sort') sort!: MatSort;
  constructor(
    private spinner: NgxSpinnerService,
    private api: ApiService,
    public toastr: ToastrService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.loadAuthorityUsers();
    this.loadfinancialyears()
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
}
  onAuthorityUserChange(user: AuthorityUser | null): void {
    this.selectedUserId = user ? user.UserId : null;
  }
 onShowClick(): void {
  this.loadConsolidatedIndentList();
}

loadConsolidatedIndentList(): void {
  // debugger;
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
      this.dataSource.paginator?.firstPage();
      this.spinner.hide();
    },
    error: (err: any) => {
      console.error('Error loading consolidated indent list:', err);
      this.toastr.error('Failed to load consolidated indent list');
      this.spinner.hide();
    }
  });
}

applyTextFilter(event: Event): void {
  const filterValue = (event.target as HTMLInputElement).value || '';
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
  console.log('Download Facility Indent Letter:', row);
}

onDownloadDirectorateLetter(row: ConsolidatedIndentItem): void {
  console.log('Download Directorate Indent Letter:', row);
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