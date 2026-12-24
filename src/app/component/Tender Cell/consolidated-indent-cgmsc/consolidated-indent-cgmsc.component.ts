import { CommonModule, DatePipe } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  OnInit,
  ViewChild,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DomSanitizer } from '@angular/platform-browser';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { NgbCollapseModule } from '@ng-bootstrap/ng-bootstrap';
import { MatTableExporterModule } from 'mat-table-exporter';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatOptionModule } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { ApiService } from 'src/app/service/api.service';
import { CollapseModule } from 'src/app/collapse';
import { MaterialModule } from 'src/app/material-module';
import { environment } from 'src/environments/environment';
import { HttpClient } from '@angular/common/http';
export interface ApprovedFacilityIndentReportDto {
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
  DispatchNo: string;
  DispatchDT: string | null;
  CgmscApp: string | null;
  sno?: number;
}

@Component({
  selector: 'app-consolidated-indent-cgmsc',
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
  providers: [DatePipe],
  templateUrl: './consolidated-indent-cgmsc.component.html',
  styleUrls: [
    '../../Suppliers/supplier-po-pages.shared.css',
    './consolidated-indent-cgmsc.component.css',
  ],
})
export class ConsolidatedIndentCGMSCComponent implements OnInit, AfterViewInit {
selectedDME: number | null = 0;
userId: number | null = 0;
Diectorateid: number | null = 12;

//  Diectorateid: number | null = null;
//   selectedDME: number | null = null;
//   userId: number | null = null;
  Yearlist: any[] = [];
  Diectoratelist: any[] = [];
  dmeInstitueList: any[] = [{ UserId: 0, UserName: 'All' }];
  selecteditem = 20;
  yearid: number | null = 20;
  BudgetList: any;

  facility_aut_id: any;
  Districtslist: any;
  fromdate: any;
  todate: any;
  Districtsid: any;
 

  dispatchData: ApprovedFacilityIndentReportDto[] = [];
  dataSource = new MatTableDataSource<ApprovedFacilityIndentReportDto>([]);
//  dataSource = [
//   {
// CgmscApp: null,
// ConsolidatedDate: "21/12/2026",
// Description: "",
// DirApproved: "Approval pending from CME",
// DirectorateId: 12,
// DispatchDT: "2026-12-21T00:00:00",
// DispatchNo: "6538",
// EStatus:"Completed",
// FinalQty:0,
// FinancialYearId: 20,
// IndentId: 251,
// LocationId: 2310,
// NosIndentQty: 5,
// UploadStatus:"Uploaded",
// UserId: 2310,
// UserName:"Medical College Mahasamund"
//   },
//   {
// CgmscApp: null,
// ConsolidatedDate: "19/12/2026",
// Description: "",
// DirApproved: "Approval pending from CME",
// DirectorateId: 12,
// DispatchDT:"2026-12-21T00:00:00",
// DispatchNo: "2732",
// EStatus: "Completed",
// FinalQty: 0,
// FinancialYearId: 20,
// IndentId: 245,
// LocationId: 2363,
// NosIndentQty: 51,
// UploadStatus: "Uploaded",
// UserId: 2363,
// UserName: "Medical College Hospital Mahasamund"

 
//   },
//   {
// CgmscApp:null,
// ConsolidatedDate: "18/12/2026",
// Description: "",
// DirApproved: "Approval pending from CME",
// DirectorateId: 12,
// DispatchDT: "2026-12-18T00:00:00",
// DispatchNo: "8257",
// EStatus: "Completed",
// FinalQty: 0,
// FinancialYearId:20,
// IndentId: 244,
// LocationId: 93,
// NosIndentQty: 14,
// UploadStatus: "Uploaded",
// UserId: 93,
// UserName: "Medical College Jagdalpur"
  
//   }
// ];
  
approvingRowId: number | null = null;
  @ViewChild('paginator') paginator!: MatPaginator;
  @ViewChild('sort') sort!: MatSort;

  displayedColumns: string[] = [
    'sno',
    'UserName',
    'ConsolidatedDate',
    'DispatchNo',
    'DispatchDT',
    'NosIndentQty',
    'indentReport',
    'approve',
    'facilityLetter',
    'directorateLetter',
  ];

  constructor(
    private spinner: NgxSpinnerService,
    private api: ApiService,
    public toastr: ToastrService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private sanitizer: DomSanitizer,
    private route: ActivatedRoute,
    private datePipe: DatePipe,  private http: HttpClient
  ) {}

  // Page loads data by itself (no Show button): on open once the current year and the default
  // directorate's institutes are known, then on every Year / Directorate / DME change.
  private yearReady = false;
  private institutesReady = false;

  ngOnInit(): void {
    this.Getyearslist();
    this.GetDiectorate();
    this.onDirectorateChange(0);
    this.api.get('GenerateNasti/GetCurrentYear').subscribe({
      next: (res: any) => {
        const id = Number(res?.financial_year_id);
        if (id > 0) {
          this.selecteditem = id;
          this.yearid = id;
        }
        this.yearReady = true;
        this.reload();
      },
      error: () => {
        this.yearReady = true;
        this.reload();
      },
    });
  }

  private reload(): void {
    if (!this.yearReady || !this.institutesReady) return;
    this.Getitemwisedetail(this.yearid, this.Diectorateid, this.userId);
  }

  ngAfterViewInit(): void {
    if (this.paginator) {
      // this.dataSource.paginator = this.paginator;
    }
    if (this.sort) {
      // this.dataSource.sort = this.sort;
    }
  }

  Getyearslist(): void {
    this.spinner.show();
    this.api.get('GenerateNasti/Getyear').subscribe({
      next: (res: any) => {
        this.Yearlist = Array.isArray(res) ? res : [];
        if (!this.yearid && this.selecteditem) {
          this.yearid = this.selecteditem;
        }
        this.cdr.detectChanges();
        this.spinner.hide();
      },
      error: (err: any) => {
        console.error('Error loading years:', err);
        this.spinner.hide();
      },
    });
  }

  GetBudgetDropdownList(): void {
    this.spinner.show();
    this.api.get('POCell/GetBudgetDropdownList').subscribe({
      next: (res: any) => {
        this.BudgetList = res;
        this.spinner.hide();
      },
      error: (err: any) => {
        console.error('Error loading budget list:', err);
        this.spinner.hide();
      },
    });
  }

  // GetDiectorate(): void {
  //   this.spinner.show();
  //   this.api.get('Reports/GetDiectorate').subscribe({
  //     next: (res: any) => {
  //       const list = Array.isArray(res) ? res : [];
  //       this.Diectoratelist = list.filter(
  //         (item: any) => item.facility_aut_id === 11 || item.facility_aut_id === 12
  //       );
  //       this.cdr.detectChanges();
  //       this.spinner.hide();
  //     },
  //     error: (err: any) => {
  //       console.error('Error loading directorates:', err);
  //       this.spinner.hide();
  //     },
  //   });
  // }
// 2. GetDiectorate() mein 12 select rakhein aur uske institutes load karein
GetDiectorate(): void {
  this.spinner.show();
  this.api.get('Reports/GetDiectorate').subscribe({
    next: (res: any) => {
      const list = Array.isArray(res) ? res : [];
      this.Diectoratelist = list.filter(
        (item: any) => item.facility_aut_id === 11 || item.facility_aut_id === 12
      );

      // List mein 12 maujood ho to default select rakhein
      const hasDir12 = this.Diectoratelist.some(
        (item: any) => item.facility_aut_id === 12
      );
      if (hasDir12) {
        this.Diectorateid = 12;
      } else {
        this.Diectorateid = this.Diectoratelist[0]?.facility_aut_id ?? null;
      }

      // Default Directorate (12) ke institutes load karein
      if (this.Diectorateid) {
        this.onDirectorateChange(this.Diectorateid);
      } else {
        this.institutesReady = true;
        this.reload();
      }

      this.cdr.detectChanges();
      this.spinner.hide();
    },
    error: (err: any) => {
      console.error('Error loading directorates:', err);
      this.spinner.hide();
      this.institutesReady = true;
      this.reload();
    },
  });
}
  // onDirectorateChange(directorateId: number): void {
  //   const dirId = Number(directorateId || 0);
  //   if (dirId === 0) {
  //     this.dmeInstitueList = [{ UserId: 0, UserName: 'All' }];
  //     this.selectedDME = null;
  //     this.userId = null;
  //     return;
  //   }

  //   this.api.get(`Tendercell/GetDmeInstitutes/${dirId}`).subscribe({
  //     next: (res: any) => {
  //       const institutes = Array.isArray(res) ? res : [];
  //       this.dmeInstitueList = [{ UserId: 0, UserName: 'All' }, ...institutes];
  //       this.selectedDME = null;
  //       this.userId = null;
  //       this.cdr.detectChanges();
  //     },
  //     error: (err: any) => {
  //       console.error('Error loading institutes:', err);
  //     },
  //   });
  // }
onDirectorateChange(directorateId: number): void {
  const dirId = Number(directorateId || 0);
  if (dirId === 0) {
    this.dmeInstitueList = [{ UserId: 0, UserName: 'All' }];
    this.selectedDME = 0;
    this.userId = 0;
    // Directorate cleared by the user = all directorates (initial call happens before institutesReady)
    this.reload();
    return;
  }

  this.api.get(`Tendercell/GetDmeInstitutes/${dirId}`).subscribe({
    next: (res: any) => {
      const institutes = Array.isArray(res) ? res : [];
      this.dmeInstitueList = [{ UserId: 0, UserName: 'All' }, ...institutes];
      this.selectedDME = 0; // 'All' selected rahega
      this.userId = 0;
      this.cdr.detectChanges();
      this.institutesReady = true;
      this.reload();
    },
    error: (err: any) => {
      console.error('Error loading institutes:', err);
      this.dmeInstitueList = [{ UserId: 0, UserName: 'All' }];
      this.selectedDME = 0;
      this.userId = 0;
      this.institutesReady = true;
      this.reload();
    },
  });
}
  onSelectedItem(years: any): void {
    this.yearid = years?.financial_year_id ?? this.selecteditem ?? null;
    this.reload();
  }

  onSelectedDiectorate(directorate: any): void {
    this.Diectorateid = directorate?.facility_aut_id ?? null;
    this.onDirectorateChange(this.Diectorateid ?? 0);
    console.log('Selected DirectorateId:', this.Diectorateid);
  }
onSelectedDistricts(selectedUserId: any): void {
  const resolvedUserId =
    typeof selectedUserId === 'object' && selectedUserId !== null
      ? selectedUserId.UserId ?? 0
      : selectedUserId ?? 0;

  this.userId = Number(resolvedUserId) || 0;
  this.selectedDME = this.userId;
  console.log('Selected userId:', this.userId);

  this.reload();
}
  // onSelectedDistricts(selectedUserId: any): void {
  //   const resolvedUserId =
  //     typeof selectedUserId === 'object' && selectedUserId !== null
  //       ? selectedUserId.UserId ?? null
  //       : selectedUserId ?? null;

  //   this.userId = resolvedUserId ? Number(resolvedUserId) : 0;
  //   console.log('Selected userId:', this.userId);

  //   if (this.yearid && this.Diectorateid) {
  //     this.Getitemwisedetail(this.yearid, this.Diectorateid, this.userId);
  //   }
  // }

  Getitemwisedetail(yearid?: any, Diectorateid?: any, userId?: any): void {
    // debugger;
    const yearid1 = yearid ? Number(yearid) : Number(this.yearid ?? this.selecteditem ?? 0);
    const Diectorateid1 = Diectorateid ? Number(Diectorateid) : Number(this.Diectorateid ?? 0);
    const userId1 =
      userId !== undefined && userId !== null
        ? Number(userId)
        : Number(this.userId ?? 0);

    // if (!yearid1 || !Diectorateid1) {
    //   this.toastr.warning('Please select Financial Year and Directorate');
    //   return;
    // }

    this.spinner.show();
    this.api
      // .get(
      //   `POCell/GetConsolidationAprovReport?yearId=${yearid1}&directorateId=${Diectorateid1}&userId=${userId1}`
      // )
      // https://localhost:7036/api/POCell/GetConsolidationCMEAprovReport?yearId=0&directorateId=0&userId=0
      .get(
        `POCell/GetConsolidationCMEAprovReport?yearId=${yearid1}&directorateId=${Diectorateid1}&userId=${userId1}`
      )
      .subscribe({
        next: (res: any) => {
          const rows: ApprovedFacilityIndentReportDto[] = Array.isArray(res) ? res : [];
          this.dispatchData = rows.map((item, index) => ({
            ...item,
            sno: index + 1,
          }));
          // console.log('GetConsolidationAprovReport=:', this.dispatchData);
          this.dataSource.data = this.dispatchData;
         

          if (this.paginator) {
            this.dataSource.paginator = this.paginator;
            this.paginator.firstPage();
          }
          if (this.sort) {
            this.dataSource.sort = this.sort;
          }

          this.cdr.detectChanges();
          this.spinner.hide();
        },
        error: (error: any) => {
          this.spinner.hide();
          console.error('Error fetching data:', error);
          this.toastr.error(error?.error?.message || 'Failed to load consolidation report');
        },
      });
  }

  applyTextFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value ?? '';
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
       this.dataSource.paginator.firstPage();
    }
  }

onShowIndentReport(row: ApprovedFacilityIndentReportDto): void {
    // IndentReportDMEMCwise?ICID=251
   this.router.navigate(['/IndentReportDMEMCwise'], {
    queryParams: { ICID: row.IndentId }
  });
}
//  status -- is case me   EStatus (Status) c ho to downlod ayega or jab I ho to not apro in cme 

onApproveRow(row: ApprovedFacilityIndentReportDto): void {
  console.log('Approve row:', row);

  const anyRow = row as any;
  const payload = {
    IndentId: Number(anyRow?.indentId ?? anyRow?.indentid ?? 0),
    UserId: Number(anyRow?.userId ?? anyRow?.USER_ID ?? 0),
    FinancialYearId: Number(anyRow?.financialYearId ?? anyRow?.financial_year_id ?? 0)
  };

  if (!payload.IndentId) {
    console.error('Invalid IndentId:', row);
    return;
  }

  this.approvingRowId = payload.IndentId;

  const options = {
    headers: {
      accept: '*/*',
      'Content-Type': 'application/json'
    }
  };

  // Agar this.apiUrls mein already '/api/' hai to 'POCell/forwardIndent' use karein;
  // warna 'api/POCell/forwardIndent' use karein.
   this.api.post('POCell/forwardIndent', payload, options).subscribe({
    next: (res: any) => {
      console.log('Forward indent success:', res);
      this.approvingRowId = null;

      anyRow.DirApproved = 'Approved';
      anyRow.cgmscapp = 'Y';
    }, 
    error: (err: any) => {
      console.error('Forward indent error:', err);
      this.approvingRowId = null;
    }
  });
}



  onDownloadFacilityLetter(row: ApprovedFacilityIndentReportDto): void {
    this.downloadIndentLetter(row, 'facility-letter', `facility_indent_${row.IndentId}.pdf`);
  }
  
  onDownloadDirectorateLetter(row: ApprovedFacilityIndentReportDto): void {
    this.downloadIndentLetter(row, 'directorate-letter', `directorate_indent_${row.IndentId}.pdf`);
  }
  
  /** Legacy ConsolidatedIndentDME_App.aspx Download / Downloaddir row commands. */
  private downloadIndentLetter(row: ApprovedFacilityIndentReportDto, kind: 'facility-letter' | 'directorate-letter', fallbackName: string): void {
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
}



