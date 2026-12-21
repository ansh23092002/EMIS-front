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
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgSelectModule,
    CollapseModule,
    NgbCollapseModule,
    MatTabsModule,
    MaterialModule,
    MatSortModule,
    MatPaginatorModule,
    MatTableModule,
    MatDialogModule,
    MatSelectModule,
    MatOptionModule,
    MatProgressSpinnerModule,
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
  selectedDME: number | null = null;
  userId: number | null = null;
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
  Diectorateid: number | null = null;

  dispatchData: ApprovedFacilityIndentReportDto[] = [];
  dataSource = new MatTableDataSource<ApprovedFacilityIndentReportDto>([]);
//  dataSource = [
//   {
//     description: 'IND/2026/001',
//     indentid: 1001,
//     location_id: 101,
//     directorate_id: 11,
//     financial_year_id: 19,
//     CONSOLIDATED_DATE: '01/12/2026',
//     FINAL_QTY: 1500,
//     nosindentQTY: 25,
//     EStatus: 'Completed',
//     uploadStatus: 'Uploaded',
//     user_name: 'Test User',
//     USER_ID: 80,
//     Dirapproved: 'Approved',
//     DispatchNo: 'DSP/2026/001',
//     DispatchDT: '02/12/2026',
//     cgmscapp: 'Y'
//   },
//   {
//     description: 'IND/2026/002',
//     indentid: 1002,
//     location_id: 102,
//     directorate_id: 11,
//     financial_year_id: 19,
//     CONSOLIDATED_DATE: '28/11/2026',
//     FINAL_QTY: 2200,
//     nosindentQTY: 32,
//     EStatus: 'Completed',
//     uploadStatus: 'Not Uploaded',
//     user_name: 'Test User',
//     USER_ID: 80,
//     Dirapproved: 'Approved',
//     DispatchNo: 'DSP/2026/002',
//     DispatchDT: '30/11/2026',
//     cgmscapp: 'N'
//   },
//   {
//     description: 'IND/2026/003',
//     indentid: 1003,
//     location_id: 103,
//     directorate_id: 11,
//     financial_year_id: 19,
//     CONSOLIDATED_DATE: '25/11/2026',
//     FINAL_QTY: 1800,
//     nosindentQTY: 18,
//     EStatus: 'Completed',
//     uploadStatus: 'Uploaded',
//     user_name: 'Test User',
//     USER_ID: 80,
//     Dirapproved: 'Approved',
//     DispatchNo: null,
//     DispatchDT: null,
//     cgmscapp: null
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
    private datePipe: DatePipe
  ) {}

  ngOnInit(): void {
    this.Getyearslist();
    this.GetDiectorate();
    this.onDirectorateChange(0);
  }

  ngAfterViewInit(): void {
    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
    }
    if (this.sort) {
      this.dataSource.sort = this.sort;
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

  GetDiectorate(): void {
    this.spinner.show();
    this.api.get('Reports/GetDiectorate').subscribe({
      next: (res: any) => {
        const list = Array.isArray(res) ? res : [];
        this.Diectoratelist = list.filter(
          (item: any) => item.facility_aut_id === 11 || item.facility_aut_id === 12
        );
        this.cdr.detectChanges();
        this.spinner.hide();
      },
      error: (err: any) => {
        console.error('Error loading directorates:', err);
        this.spinner.hide();
      },
    });
  }

  onDirectorateChange(directorateId: number): void {
    const dirId = Number(directorateId || 0);
    if (dirId === 0) {
      this.dmeInstitueList = [{ UserId: 0, UserName: 'All' }];
      this.selectedDME = null;
      this.userId = null;
      return;
    }

    this.api.get(`Tendercell/GetDmeInstitutes/${dirId}`).subscribe({
      next: (res: any) => {
        const institutes = Array.isArray(res) ? res : [];
        this.dmeInstitueList = [{ UserId: 0, UserName: 'All' }, ...institutes];
        this.selectedDME = null;
        this.userId = null;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Error loading institutes:', err);
      },
    });
  }

  onSelectedItem(years: any): void {
    this.yearid = years?.financial_year_id ?? this.selecteditem ?? null;
    console.log('Selected yearId:', this.yearid);
  }

  onSelectedDiectorate(directorate: any): void {
    this.Diectorateid = directorate?.facility_aut_id ?? null;
    this.onDirectorateChange(this.Diectorateid ?? 0);
    console.log('Selected DirectorateId:', this.Diectorateid);
  }

  onSelectedDistricts(selectedUserId: any): void {
    const resolvedUserId =
      typeof selectedUserId === 'object' && selectedUserId !== null
        ? selectedUserId.UserId ?? null
        : selectedUserId ?? null;

    this.userId = resolvedUserId ? Number(resolvedUserId) : 0;
    console.log('Selected userId:', this.userId);

    if (this.yearid && this.Diectorateid) {
      this.Getitemwisedetail(this.yearid, this.Diectorateid, this.userId);
    }
  }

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
      .get(
        `POCell/GetConsolidationAprovReport?yearId=${yearid1}&directorateId=${Diectorateid1}&userId=${userId1}`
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
    console.log('Show Indent for IndentId:', row.IndentId);
  }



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
    console.log('Download Facility Indent Letter for IndentId:', row.IndentId);
  }

  onDownloadDirectorateLetter(row: ApprovedFacilityIndentReportDto): void {
    console.log('Download Directorate Indent Letter for IndentId:', row.IndentId);
  }
}



//#region for test
// // 
// import { CommonModule,DatePipe  } from '@angular/common';
// import { Component } from '@angular/core';
// import { ChangeDetectorRef, ViewChild } from '@angular/core';
// import {
//   FormBuilder,
//   FormGroup,
//   FormsModule,
//   ReactiveFormsModule,
//   Validators,
// } from '@angular/forms';
// import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
// import { NgxSpinnerService } from 'ngx-spinner';
// import { ToastrService } from 'ngx-toastr';
// import { NgbCollapseModule } from '@ng-bootstrap/ng-bootstrap';
// import {
//   SupplierBankAccDetail_model,
//   vendorBankDetail_model,
//   UpdateBankDetails_model,
//   UpdateAnnualTurnover_model,
//   GetAnnualTurnoverDetail,
//   BankMandateDetail,
//   MassuppliergstDetails,
//   GstReturnDetails,
// } from 'src/app/Model/VendorRegisDetail';
// import { ApiService } from 'src/app/service/api.service';
// import { CollapseModule } from 'src/app/collapse';
// import { NgForm } from '@angular/forms';
// import { HttpErrorResponse } from '@angular/common/http';
// import { MatTableExporterModule } from 'mat-table-exporter';
// import { MaterialModule } from 'src/app/material-module';
// import { MatSort, MatSortModule } from '@angular/material/sort';
// import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
// import { MatTableDataSource, MatTableModule } from '@angular/material/table';
// import { Router } from '@angular/router';
// declare var bootstrap: any;
// import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
// import { MatOptionModule } from '@angular/material/core';
// import { MatDialogModule } from '@angular/material/dialog';
// import { MatSelectModule } from '@angular/material/select';
// import { MatTabsModule } from '@angular/material/tabs';
// import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
// import {DistrictWiseDetailDTO, IndentConsolidationReportDto} from 'src/app/Model/models';
// import { ActivatedRoute } from '@angular/router';

// @Component({
//   selector: 'app-consolidated-indent-cgmsc',
//      standalone: true,
//   imports: [
//     NgSelectModule,
//     CommonModule,
//     FormsModule,
//     CollapseModule,
//     NgbCollapseModule,
//     ReactiveFormsModule,
//     MatTabsModule,
//     MaterialModule,
//     MatSortModule,
//     MatPaginatorModule,
//     MatTableModule,
//     MatDialogModule,
//     MatSelectModule,
//     MatOptionModule,
//     MatTableExporterModule,
//   ],
//   templateUrl: './consolidated-indent-cgmsc.component.html',
//   styleUrls: ['../../Suppliers/supplier-po-pages.shared.css', './consolidated-indent-cgmsc.component.css'],
// })
// export class ConsolidatedIndentCGMSCComponent {
// Yearlist: any = {};
// Diectoratelist: any = {};
// dmeInstitueList: any = {};
// selecteditem=20;
// yearid:any;
// BudgetList:any;
// selectedDME=0;
// facility_aut_id:any;
// Districtslist:any;
// fromdate:any;
// todate:any;
// Districtsid:any;
// Diectorateid:any;
//     dispatchData: IndentConsolidationReportDto[] = [];
//   dataSource!: MatTableDataSource<IndentConsolidationReportDto>;
//   @ViewChild('paginator') paginator!: MatPaginator;
//   @ViewChild('sort') sort!: MatSort;
//   displayedColumns: string[] = [
//     'sno',
//     'IndentConNo',
//     'IndentConsolidationId',
//     'ConsolidatedDate',
//     'EquipmentCount',
//     'ProposedQty',
//     'FinalQty',
//     'EStatus',
//     'UploadStatus',
//     'AddItem',
//      'action'



//   ];

//   constructor(
//     private spinner: NgxSpinnerService,
//     private api: ApiService,
//     public toastr: ToastrService,
//     private fb: FormBuilder,
//     private cdr: ChangeDetectorRef,
//     private router: Router,
//     private sanitizer: DomSanitizer,private route: ActivatedRoute,private datePipe: DatePipe
//   ) {
//     this.dataSource = new MatTableDataSource<IndentConsolidationReportDto>([]);
//   }

// ngOnInit() {

//     this.Getyearslist();
//     this.GetDiectorate();
//     this.onDirectorateChange(0);
//     // this.GetBudgetDropdownList();
//     // this.GetDistricts();

// }

// // https://localhost:7036/api/GenerateNasti/Getyear

//   Getyearslist() {
//   this.spinner.show();
// let  directorateId =5 ;
//   this.api.get(`GenerateNasti/Getyear`).subscribe({
//     next: (res: any) => {
//       this.Yearlist = res; 

//       console.log('items', res);
//       this.spinner.hide();
//     },
//     error: (err: any) => {
//       console.error(err);
//       this.spinner.hide();
//     },
//   });
// }
// // https://localhost:7036/api/POCell/GetBudgetDropdownList
//   GetBudgetDropdownList() {
//   this.spinner.show();
// let  directorateId =5 ;
//   this.api.get(`POCell/GetBudgetDropdownList`).subscribe({
//     next: (res: any) => {
//       this.BudgetList = res; 

//       console.log('items', res);
//       this.spinner.hide();
//     },
//     error: (err: any) => {
//       console.error(err);
//       this.spinner.hide();
//     },
//   });
// }
// // https://localhost:7036/api/Reports/GetDiectorate
 
// GetDiectorate() {
//   this.spinner.show();
  
//   this.api.get(`Reports/GetDiectorate`).subscribe({
//     next: (res: any) => {
//       this.Diectoratelist = res.filter((item: any) => 
//         item.facility_aut_id === 11 || item.facility_aut_id === 12
//       ); 

//       console.log('Filtered Directorates:', this.Diectoratelist);
//       this.spinner.hide();
//     },
//     error: (err: any) => {
//       console.error(err);
//       this.spinner.hide();
//     },
//   });
// }
// // https://localhost:7036/api/Tendercell/GetDmeInstitutes/11
// onDirectorateChange(directorateId: number) {
//   // debugger
//   if (directorateId === 0) {
//     this.dmeInstitueList = [{ UserId: 0, UserName: 'All' }];
//     return;
//   }

//   this.api.get(`Tendercell/GetDmeInstitutes/${directorateId}`).subscribe({
//     next: (res: any) => {
//       this.dmeInstitueList = [{ UserId: 0, UserName: 'All' }, ...res];
//     },
//     error: (err) => {
//       console.error('Error loading institutes', err);
//     }
//   });
// }
// // https://localhost:7036/api/Reports/GetDistricts
//   GetDistricts() {
//   this.spinner.show();
// let  directorateId =5 ;
//   this.api.get(`Reports/GetDistricts`).subscribe({
//     next: (res: any) => {
//       this.Districtslist = res; 

//       console.log('items', res);
//       this.spinner.hide();
//     },
//     error: (err: any) => {
//       console.error(err);
//       this.spinner.hide();
//     },
//   });
// }
// //https://localhost:7036/api/POCell/GetConsolidationReport?yearId=19&directorateId=12
//  Getitemwisedetail(yearid:any,Diectorateid:any) {
//     // debugger
// let yearid1 = yearid ? yearid : this.yearid;
// let Diectorateid1 = Diectorateid ? Diectorateid : this.Diectorateid;
//     try {
//       this.spinner.show();
//       this.api.get(`POCell/GetConsolidationReport?yearId=${yearid1}&directorateId=${Diectorateid1}`).subscribe(
//         (res: any) => {
//           this.dispatchData = res.map((item: IndentConsolidationReportDto, index: number) => ({
//             ...item,
//             sno: index + 1,
//           }));
//           console.log('GetConsolidationReport=:', this.dispatchData);
//           this.dataSource.data = this.dispatchData;
//           this.dataSource.paginator = this.paginator;
//           this.dataSource.sort = this.sort;
//           this.cdr.detectChanges();
//           this.spinner.hide();
//         },
//         (error: { message: any }) => {
//           this.spinner.hide();
//           console.log('Error fetching data:', JSON.stringify(error.message));
//           // alert(`Error fetching data: ${JSON.stringify(error.message)}`);
//         },
//       );
//     } catch (err: any) {
//       this.spinner.hide();

//       console.log(err);
//       // throw err;
//     }
//   }
//   applyTextFilter(event: Event) {
//     const filterValue = (event.target as HTMLInputElement).value;
//     this.dataSource.filter = filterValue.trim().toLowerCase();
//   }

// onSelectedItem(years: any) {
//   this.yearid=years.financial_year_id;
//   console.log(years.financial_year_id);
//   console.log(years.year);
// }
// onSelectedDiectorate(Diectorate: any) {
//   this.Diectorateid=Diectorate.facility_aut_id;
//   this.onDirectorateChange(this.Diectorateid);
//   // console.log(Diectorate.financial_year_id);
//   // console.log(Diectorate.year);
// }
// onSelectedDistricts(Districts: any) {
//   this.Districtsid=Districts.DP_DistrictID;
//   console.log(Districts.financial_year_id);
//   console.log(Districts.year);
// }

//  GetitemFulldetail(IndentConsolidationId:any) {
//    this.router.navigate(['/IndentEditDHSPO'], {
//       queryParams: { IndentConsolidationId: IndentConsolidationId},
//       // queryParams: { IndentConsolidationId: IndentConsolidationId, Icode:Icode,POid:POid,tender_no:tender_no,po_no:po_no},
//     });
//   }
//   newTender1: any = {
//   selectedUserId: '', 
//   finYearId: '',      
//   BudgetId: '',        
//   tenderDate: '',      
//   description: ''      
// };

// generateTender(form: NgForm) {
//   // 1. Session check to fetch logged-in user context identity safely
//   const storedData = localStorage.getItem('loginData');
//   let currentUserId = 0;

//   if (storedData) {
//     const loginObj = JSON.parse(storedData);
//     currentUserId = Number(loginObj.user_id || loginObj.userId || 0);
//   }

//   // 2. Client Side Form Validation Guard
//   if (form.invalid) {
//     Object.keys(form.controls).forEach(key => {
//       form.controls[key].markAsTouched();
//     });
//     this.toastr.warning("Please fill all required fields correctly.");
//     return;
//   }

//   this.spinner.show();

//   // 3. CORRECT KEY MAPPING: Form UI data mapped into strict backend DTO properties
//   const payload = {
//     FundId: Number(this.newTender1.BudgetId),
//     IndentDescription: this.newTender1.description ? this.newTender1.description.trim() : '',
//     IndentDateStr: this.newTender1.tenderDate, // Browser returns standard "YYYY-MM-DD"
//     UserId: currentUserId,                     // Automatically bound from local storage session
//     DirectorateId: Number(this.newTender1.selectedUserId),
//     FinancialYearId: Number(this.newTender1.finYearId)
//   };

//   console.log('Dispatching Final Bound Curl Payload Container:', payload);
 
//   // 'https://localhost:7036/api/POCell/SaveIndentConsolidationActual
//   // 4. API Request Triggering
//   this.api.post1('POCell/SaveIndentConsolidationActual', payload).subscribe({
//     next: (res: any) => {
//       this.spinner.hide();
//       this.toastr.success(res.message || "Indent Saved Successfully!");
//        this.Getitemwisedetail(this.newTender1.finYearId,this.newTender1.selectedUserId);
//       // 5. Clean Reset Form Fields Properties
//       form.resetForm();
//       this.newTender1 = {
//         selectedUserId: '',
//         finYearId: '',
//         BudgetId: '',
//         tenderDate: '',
//         description: ''
//       };
      
//       this.closeModal(); // Hide modal popup container layout overlays
      
//       // 6. Refresh active reporting dashboard grid tables if method exists
//       if (typeof (this as any).loadGridDataReport === 'function') {
//          (this as any).loadGridDataReport();
//       }
//     },
//     error: (err) => {
//       this.spinner.hide();
//       console.error('API Error Response:', err);
//       this.toastr.error(err.error?.message || "Error occurred while saving transaction.");
//     }
//   });
// }

// closeModal() {
//   const modalElement = document.getElementById('tenderModal');
//   const modalInstance = bootstrap.Modal.getInstance(modalElement);
//   if (modalInstance) {
//     modalInstance.hide();
//   }
// }
// ngAfterViewInit(){
//   // ngAfterViewInit mein ye jodein agar problem solve na ho
//   document.getElementById('tenderModal')?.addEventListener('shown.bs.modal', (e) => {
//     const input = document.getElementById('tenderNo');
//     input?.focus();
//   });

// }
// }
// html
// <div class="supplier-po-page">
    
//     <div class="datagrid">
//     <div class="table-toolbar filters">
//       <ng-select [items]="Yearlist" bindLabel="year" bindValue="financial_year_id" appendTo="body" [(ngModel)]="selecteditem" name="selecteditem" placeholder="Select year" (change)="onSelectedItem($event)"></ng-select>
//       <ng-select [items]="Diectoratelist" bindLabel="facility_aut_name" bindValue="facility_aut_id" appendTo="body" name="selectedDiectorate" placeholder="Select Directorate" (change)="onSelectedDiectorate($event)"></ng-select>
//       <ng-select [items]="dmeInstitueList" bindLabel="UserName" bindValue="UserId" appendTo="body" [(ngModel)]="selectedDME" name="selectedDistricts" placeholder="Select DME" (change)="onSelectedDistricts($event)"></ng-select>
//       <button type="button" class="show-btn" (click)="Getitemwisedetail(0,0)">Show Data</button>
//       <input type="text" class="toolbar-search" placeholder="Search..." aria-label="Filter rows" (keyup)="applyTextFilter($event)" />
//       <button type="button" class="export-btn" (click)="exporter.exportTable('xlsx')">Export Excel</button>
//     </div>

//     <div class="table-wrap">
//         <table class="po-grid" mat-table matTableExporter
//                [dataSource]="dataSource" #exporter="matTableExporter" matSort #sort="matSort">

//           <ng-container matColumnDef="sno">
//             <th mat-header-cell *matHeaderCellDef mat-sort-header class="table-header text-center px-3"> S.No </th>
//             <td mat-cell *matCellDef="let element; let i = index" class="text-center fw-medium text-muted px-3"> 
//               {{ i + 1 }} 
//             </td>
//           </ng-container>

//           <ng-container matColumnDef="IndentConNo">
//             <th mat-header-cell *matHeaderCellDef mat-sort-header class="table-header px-3"> Indent No </th>
//             <td mat-cell *matCellDef="let element" class="fw-bold text-primary px-3"> 
//               {{element.IndentConNo || '-'}} 
//             </td>
//           </ng-container>

//           <ng-container matColumnDef="IndentConsolidationId">
//             <th mat-header-cell *matHeaderCellDef mat-sort-header class="table-header px-3"> Indent Letter No </th>
//             <td mat-cell *matCellDef="let element" class="fw-medium text-dark-emphasis px-3"> 
//               {{element.IndentConsolidationId || '-'}} 
//             </td>
//           </ng-container>

//           <ng-container matColumnDef="ConsolidatedDate">
//             <th mat-header-cell *matHeaderCellDef mat-sort-header class="table-header text-center px-3"> Indent Date </th>
//             <td mat-cell *matCellDef="let element" class="text-center text-muted px-3"> 
//               {{element.ConsolidatedDate || '-'}} 
//             </td>
//           </ng-container>



//           <ng-container matColumnDef="ProposedQty">
//             <th mat-header-cell *matHeaderCellDef mat-sort-header class="table-header text-center px-3"> Requested Qty </th>
//             <td mat-cell *matCellDef="let element" class="text-center fw-bold text-secondary px-3"> 
//               {{element.ProposedQty | number}} 
//             </td>
//           </ng-container>

//           <ng-container matColumnDef="FinalQty">
//             <th mat-header-cell *matHeaderCellDef mat-sort-header class="table-header text-center px-3"> Approved Qty </th>
//             <td mat-cell *matCellDef="let element" class="text-center fw-bold text-success px-3"> 
//               {{element.FinalQty | number}} 
//             </td>
//           </ng-container>

//           <ng-container matColumnDef="EStatus">
//             <th mat-header-cell *matHeaderCellDef mat-sort-header class="table-header text-center px-3"> Status </th>
//             <td mat-cell *matCellDef="let element" class="text-center px-3"> 
//               <span class="badge bg-opacity-10 px-2.5 py-1.5 rounded-2 text-uppercase fw-bold tracking-wide"
//                     [ngClass]="{
//                       'bg-success text-success border border-success-subtle': element.EStatus === 'Completed',
//                       'bg-warning text-warning border border-warning-subtle': element.EStatus === 'Incomplete'
//                     }">
//                 <i class="bi me-1" [ngClass]="element.EStatus === 'Completed' ? 'bi-check-circle-fill' : 'bi-exclamation-circle-fill'"></i>
//                 {{element.EStatus || 'Unknown'}}
//               </span>
//             </td>
//           </ng-container>

//           <ng-container matColumnDef="UploadStatus">
//             <th mat-header-cell *matHeaderCellDef mat-sort-header class="table-header text-center px-3"> File Upload </th>
//             <td mat-cell *matCellDef="let element" class="text-center px-3"> 
//               <span class="badge rounded-pill px-2.5 py-1 fw-medium"
//                     [ngClass]="element.UploadStatus === 'Uploaded' ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'">
//                 <i class="bi me-1" [ngClass]="element.UploadStatus === 'Uploaded' ? 'bi-cloud-check' : 'bi-cloud-slash'"></i>
//                 {{element.UploadStatus || 'Not Uploaded'}}
//               </span>
//             </td>
//           </ng-container>

//           <ng-container matColumnDef="EquipmentCount">
//             <th mat-header-cell *matHeaderCellDef mat-sort-header class="table-header text-center px-3"> Equipments </th>
//             <td mat-cell *matCellDef="let element" class="text-center px-3"> 
//               <span class="badge rounded-circle bg-dark bg-opacity-10 text-dark fw-bold px-2 py-1">
//                 {{element.EquipmentCount || 0}}
//               </span>
//             </td>
//           </ng-container>
//                <ng-container matColumnDef="AddItem">
//             <th mat-header-cell *matHeaderCellDef class="table-header text-center px-3"> Add Item </th>
//             <td mat-cell *matCellDef="let element" class="text-center px-3"> 
//               <button type="button" class="btn btn-sm rounded-pill px-3 fw-semibold shadow-none transition-all add-btn" (click)="GetitemFulldetail(element.IndentConsolidationId)">
//                 <i class="bi bi-plus-circle me-1"></i> Add Item
//               </button>
//             </td>
//           </ng-container>
//           <ng-container matColumnDef="action">
//             <th mat-header-cell *matHeaderCellDef class="table-header text-center px-3"> Actions </th>
//             <td mat-cell *matCellDef="let element" class="text-center px-3">
//               <button type="button" class="btn btn-sm btn-light border btn-hover-info rounded p-2 d-inline-flex align-items-center justify-content-center"
//                       title="View Full Details">
//                 <i class="bi bi-eye text-info fs-6"></i>
//               </button>
//             </td>
//           </ng-container>

//           <tr mat-header-row *matHeaderRowDef="displayedColumns; sticky: true" class="bg-light border-bottom border-light-subtle"></tr>
//           <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="table-row"></tr>

//           <tr class="mat-row" *matNoDataRow>
//             <td class="mat-cell text-center py-5 text-muted" [attr.colspan]="displayedColumns.length">
//               <div class="d-flex flex-column align-items-center justify-content-center py-4">
//                 <i class="bi bi-folder-x fs-1 opacity-40 text-secondary mb-2"></i>
//                 <span class="fw-medium text-secondary">No consolidation data grids available matching selected context.</span>
//               </div>
//             </td>
//           </tr>
//         </table>
//       </div>

//       <div class="card-footer bg-white border-top border-light-subtle p-0">
//         <mat-paginator #paginator [pageSizeOptions]="[20, 30, 50]" showFirstLastButtons class="border-0"></mat-paginator>
//     </div>
//   </div>

//   <!-- <div class="card shadow-lg p-2 mt-0 pt-0 border-0 bg-white rounded ">
//             <div class="card-body border rounded px-0 pt-2 pb-3 bg-light"
//                 style="height: auto; overflow: hidden; position: relative;">

//                 <div class="container-fluid p-3 m-0">
//                     <div class="row justify-content-center g-4 ">

//                         <div class="col-lg-12 mb-2">
//                             <div class=" card row shadow ">
//                                 <div class="d-flex justify-content-between align-items-center m-2">
//                                     <div class="filter-field flex-grow-1">
//                                         <input type="text" class="form-control" placeholder="Search"
//                                             (keyup)="applyTextFilter($event)">
//                                     </div>


//                                     <div class="export-menu-container m-2">

//                                         <button type="button" class="btn border rounded export-btn"
//                                             mat-button [matMenuTriggerFor]="exportMenu">Export</button>
//                                         <mat-menu #exportMenu="matMenu">
//                                             <button mat-menu-item
//                                                 (click)="exporter.exportTable('xlsx', { fileName: 'PODetails', sheet: 'PODetails', Props: { Author: 'cgmsc' }})">Excel</button>

//                                         </mat-menu>
//                                     </div>
//                                 </div>
//                                 <div class="table-responsive">
//                                     <table class="table table-bordered table-striped border rounded " mat-table
//                                         matTableExporter [dataSource]="dataSource" #exporter="matTableExporter" matSort
//                                         #sort="matSort">

//                                         <ng-container matColumnDef="sno">
//                                             <th mat-header-cell *matHeaderCellDef> S.No </th>
//                                             <td mat-cell *matCellDef="let element; let i = index">
//                                                 {{element.sno}}
//                                             </td>
//                                         </ng-container>

//                                         <ng-container matColumnDef="IndentConNo">
//                                             <th mat-header-cell *matHeaderCellDef>Indent No</th>
//                                             <td mat-cell *matCellDef="let element">
//                                                 {{element.IndentConNo}}
//                                             </td>
//                                         </ng-container>

//                                         <ng-container matColumnDef="IndentConsolidationId">
//                                             <th mat-header-cell *matHeaderCellDef>Indent Letter No</th>
//                                             <td mat-cell *matCellDef="let element">
//                                                 {{element.IndentConsolidationId}}
//                                             </td>
//                                         </ng-container>

//                                         <ng-container matColumnDef="ConsolidatedDate">
//                                             <th mat-header-cell *matHeaderCellDef>Indent Date</th>
//                                             <td mat-cell *matCellDef="let element">
//                                                 {{element.ConsolidatedDate}}
//                                             </td>
//                                         </ng-container>

                                   
//                                         <ng-container matColumnDef="AddItem">
//                                             <th mat-header-cell *matHeaderCellDef>Add Item</th>
//                                             <td mat-cell *matCellDef="let element">
//                                                 Add Item
//                                             </td>
//                                         </ng-container>

//                                         <ng-container matColumnDef="ProposedQty">
//                                             <th mat-header-cell *matHeaderCellDef>Total Requested QTY</th>
//                                             <td mat-cell *matCellDef="let element">
//                                                 {{element.ProposedQty}}
//                                             </td>
//                                         </ng-container>
//                                         <ng-container matColumnDef="FinalQty">
//                                             <th mat-header-cell *matHeaderCellDef>Total Approved QTY</th>
//                                             <td mat-cell *matCellDef="let element">
//                                                 {{element.FinalQty}}
//                                             </td>
//                                         </ng-container>
//                                         <ng-container matColumnDef="EStatus">
//                                             <th mat-header-cell *matHeaderCellDef>Status</th>
//                                             <td mat-cell *matCellDef="let element">
//                                                 {{element.EStatus}}
//                                             </td>
//                                         </ng-container>
//                                         <ng-container matColumnDef="UploadStatus">
//                                             <th mat-header-cell *matHeaderCellDef>File Upload</th>
//                                             <td mat-cell *matCellDef="let element">
//                                                 {{element.UploadStatus}}
//                                             </td>
//                                         </ng-container>
//                                         <ng-container matColumnDef="EquipmentCount">
//                                             <th mat-header-cell *matHeaderCellDef>No of Equipment</th>
//                                             <td mat-cell *matCellDef="let element">
//                                                 {{element.EquipmentCount}}
//                                             </td>
//                                         </ng-container>
//                                         <ng-container matColumnDef="action">
//                                             <th mat-header-cell *matHeaderCellDef>Action</th>
//                                             <td mat-cell *matCellDef="let element">
//                                                 <span class="d-flex  flex-row-reverse p-2">action
//                                                     <a type="link" class="download-link text-info" (click)="GetitemFulldetail(element.IndentConsolidationId)">
//                                                     </a>
//                                                 </span>
//                                             </td>
//                                         </ng-container>




//                                         <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
//                                         <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
//                                     </table>
//                                     <mat-paginator #paginator [pageSizeOptions]="[5, 15, 30]"
//                                         showFirstLastButtons></mat-paginator>
//                                 </div>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             </div>
//         </div> -->
    



// <div class="modal fade rounded" id="SendModall" data-bs-backdrop="static" data-bs-keyboard="false" tabindex="-1"
//     aria-hidden="true">
//     <div class="modal-dialog modal-dialog-centered modal-lg">
//         <div class="modal-content border-0 shadow-lg rounded-4">

//             <div class="modal-header bg-success text-white py-3 border-0 rounded-top-4">
//                 <h5 class="modal-title d-flex align-items-center">
//                     <i class="bi bi-plus-circle me-2"></i>New Indent No Generation
//                 </h5>
//                 <button type="button" class="btn-close btn-close-white shadow-none" data-bs-dismiss="modal"
//                     aria-label="Close"></button>
//             </div>

//             <div class="modal-body p-4 bg-light-subtle">
//                 <!-- <form #forwardForm="ngForm" (ngSubmit)="generateTender(forwardForm)" novalidate>
//                     <div class="row g-4">

//                         <div class="col-md-6">
//                             <label class="form-label fw-bold small text-muted">Select Facility <span
//                                     class="text-danger">*</span></label>
//                             <select class="form-select border-2 shadow-none py-2 rounded-3" name="selectedUserId"
//                                 [(ngModel)]="newTender1.selectedUserId" #facility="ngModel"
//                                 [ngClass]="{'is-invalid': facility.invalid && (facility.dirty || facility.touched)}"
//                                 required>
//                                 <option value="" selected disabled>-- Select Facility --</option>
//                                 <option *ngFor="let Dlist of Diectoratelist" [value]="Dlist.facility_aut_id">{{Dlist.facility_aut_name}}
//                                 </option>
//                             </select>
//                             <div class="invalid-feedback"
//                                 *ngIf="facility.invalid && (facility.dirty || facility.touched)">
//                                 Please select a facility.
//                             </div>
//                         </div>

//                         <div class="col-md-6">
//                             <label class="form-label fw-bold small text-muted">Select Financial Year <span
//                                     class="text-danger">*</span></label>
//                             <select class="form-select border-2 shadow-none py-2 rounded-3" name="finYearId"
//                                 [(ngModel)]="newTender1.finYearId" #finYear="ngModel"
//                                 [ngClass]="{'is-invalid': finYear.invalid && (finYear.dirty || finYear.touched)}"
//                                 required>
//                                 <option value="" selected disabled>-- Select Year --</option>
//                                 <option *ngFor="let fYear of Yearlist" [value]="fYear.financial_year_id">{{fYear.year}}
//                                 </option>
//                             </select>
//                             <div class="invalid-feedback" *ngIf="finYear.invalid && (finYear.dirty || finYear.touched)">
//                                 Please select a financial year.
//                             </div>
//                         </div>
//                         <div class="col-md-12">
//                             <label class="form-label fw-bold small text-muted">Select Fund Head <span
//                                     class="text-danger">*</span></label>
//                             <select class="form-select border-2 shadow-none py-2 rounded-3" name="BudgetId"
//                                 [(ngModel)]="newTender1.BudgetId" #Budget="ngModel"
//                                 [ngClass]="{'is-invalid': Budget.invalid && (Budget.dirty || Budget.touched)}"
//                                 required>
//                                 <option value="" selected disabled>-- Select  Fund Head --</option>
//                                 <option *ngFor="let bug of BudgetList" [value]="bug.BudgetId">{{bug.BudgetName}}
//                                 </option>
//                             </select>
//                             <div class="invalid-feedback" *ngIf="Budget.invalid && (Budget.dirty || Budget.touched)">
//                                 Please select a  Fund Head.
//                             </div>
//                         </div>

//                         <div class="col-md-6">
//                             <label class="form-label fw-bold small text-muted">Indent Date <span
//                                     class="text-danger">*</span></label>
//                             <div class="input-group">
//                                 <span class="input-group-text bg-white border-2 border-end-0 text-muted">
//                                     <i class="bi bi-calendar3"></i>
//                                 </span>
//                                 <input type="date"
//                                     class="form-control border-2 border-start-0 shadow-none py-2 rounded-end-3"
//                                     name="tenderDate" [(ngModel)]="newTender1.tenderDate" #tDate="ngModel"
//                                     [ngClass]="{'is-invalid': tDate.invalid && (tDate.dirty || tDate.touched)}"
//                                     required>
//                                 <div class="invalid-feedback" *ngIf="tDate.invalid && (tDate.dirty || tDate.touched)">
//                                     Date is required.
//                                 </div>
//                             </div>
//                         </div>

//                         <div class="col-md-6">
//                             <label class="form-label fw-bold small text-muted">Description/Letter No <span
//                                     class="text-danger">*</span></label>
//                             <textarea class="form-control border-2 shadow-none rounded-3" rows="1" name="description"
//                                 [(ngModel)]="newTender1.description" #tDesc="ngModel"
//                                 [ngClass]="{'is-invalid': tDesc.invalid && (tDesc.dirty || tDesc.touched)}"
//                                 placeholder="Enter description or letter no..." required></textarea>
//                             <div class="invalid-feedback" *ngIf="tDesc.invalid && (tDesc.dirty || tDesc.touched)">
//                                 Description or Letter No is required.
//                             </div>
//                         </div>

//                     </div>

//                     <div class="d-flex justify-content-center gap-2 gap-md-3 mt-4 mt-md-5 px-2">
//                         <button type="button"
//                             class="btn btn-light border px-3 px-md-5 py-2 rounded-pill fw-semibold text-muted w-auto"
//                             data-bs-dismiss="modal">
//                             Cancel
//                         </button>
//                         <button type="submit"
//                             class="btn btn-primary px-3 px-md-5 py-2 rounded-pill fw-bold shadow w-auto"
//                             [disabled]="forwardForm.invalid">
//                             <i class="bi bi-cloud-arrow-up me-2"></i> Save & Add
//                         </button>
//                     </div>
//                 </form> -->

//                 <form #forwardForm="ngForm" (ngSubmit)="generateTender(forwardForm)" novalidate>
//     <div class="row g-4">

//         <div class="col-md-6">
//             <label class="form-label fw-bold small text-muted">Select Facility <span class="text-danger">*</span></label>
//             <select class="form-select border-2 shadow-none py-2 rounded-3" name="selectedUserId"
//                     [(ngModel)]="newTender1.selectedUserId" #facility="ngModel"
//                     [ngClass]="{'is-invalid': facility.invalid && (facility.dirty || facility.touched)}" required>
//                 <option value="" selected disabled>-- Select Facility --</option>
//                 <option *ngFor="let Dlist of Diectoratelist" [value]="Dlist.facility_aut_id">
//                     {{Dlist.facility_aut_name}}
//                 </option>
//             </select>
//             <div class="invalid-feedback" *ngIf="facility.invalid && (facility.dirty || facility.touched)">
//                 Please select a facility.
//             </div>
//         </div>

//         <div class="col-md-6">
//             <label class="form-label fw-bold small text-muted">Select Financial Year <span class="text-danger">*</span></label>
//             <select class="form-select border-2 shadow-none py-2 rounded-3" name="finYearId"
//                     [(ngModel)]="newTender1.finYearId" #finYear="ngModel"
//                     [ngClass]="{'is-invalid': finYear.invalid && (finYear.dirty || finYear.touched)}" required>
//                 <option value="" selected disabled>-- Select Year --</option>
//                 <option *ngFor="let fYear of Yearlist" [value]="fYear.financial_year_id">
//                     {{fYear.year}}
//                 </option>
//             </select>
//             <div class="invalid-feedback" *ngIf="finYear.invalid && (finYear.dirty || finYear.touched)">
//                 Please select a financial year.
//             </div>
//         </div>

//         <div class="col-md-12">
//             <label class="form-label fw-bold small text-muted">Select Fund Head <span class="text-danger">*</span></label>
//             <select class="form-select border-2 shadow-none py-2 rounded-3" name="BudgetId"
//                     [(ngModel)]="newTender1.BudgetId" #Budget="ngModel"
//                     [ngClass]="{'is-invalid': Budget.invalid && (Budget.dirty || Budget.touched)}" required>
//                 <option value="" selected disabled>-- Select Fund Head --</option>
//                 <option *ngFor="let bug of BudgetList" [value]="bug.BudgetId">
//                     {{bug.BudgetName}}
//                 </option>
//             </select>
//             <div class="invalid-feedback" *ngIf="Budget.invalid && (Budget.dirty || Budget.touched)">
//                 Please select a Fund Head.
//             </div>
//         </div>

//         <div class="col-md-6">
//             <label class="form-label fw-bold small text-muted">Indent Date <span class="text-danger">*</span></label>
//             <div class="input-group">
//                 <span class="input-group-text bg-white border-2 border-end-0 text-muted">
//                     <i class="bi bi-calendar3"></i>
//                 </span>
//                 <input type="date" class="form-control border-2 border-start-0 shadow-none py-2 rounded-end-3"
//                        name="tenderDate" [(ngModel)]="newTender1.tenderDate" #tDate="ngModel"
//                        [ngClass]="{'is-invalid': tDate.invalid && (tDate.dirty || tDate.touched)}" required>
//                 <div class="invalid-feedback" *ngIf="tDate.invalid && (tDate.dirty || tDate.touched)">
//                     Date is required.
//                 </div>
//             </div>
//         </div>

//         <div class="col-md-6">
//             <label class="form-label fw-bold small text-muted">Description/Letter No <span class="text-danger">*</span></label>
//             <textarea class="form-control border-2 shadow-none rounded-3" rows="1" name="description"
//                       [(ngModel)]="newTender1.description" #tDesc="ngModel"
//                       [ngClass]="{'is-invalid': tDesc.invalid && (tDesc.dirty || tDesc.touched)}"
//                       placeholder="Enter description or letter no..." required></textarea>
//             <div class="invalid-feedback" *ngIf="tDesc.invalid && (tDesc.dirty || tDesc.touched)">
//                 Description or Letter No is required.
//             </div>
//         </div>

//     </div>

//     <div class="d-flex justify-content-center gap-2 gap-md-3 mt-4 mt-md-5 px-2">
//         <button type="button" class="btn btn-light border px-3 px-md-5 py-2 rounded-pill fw-semibold text-muted w-auto" data-bs-dismiss="modal">
//             Cancel
//         </button>
//         <button type="submit" class="btn btn-primary px-3 px-md-5 py-2 rounded-pill fw-bold shadow w-auto" [disabled]="forwardForm.invalid">
//             <i class="bi bi-cloud-arrow-up me-2"></i> Save & Add
//         </button>
//     </div>
// </form>
//             </div>

//         </div>
//     </div>
// </div>
// </div>

//#endregion



