import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, OnDestroy } from '@angular/core';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import * as XLSX from 'xlsx';
import { ChangeDetectorRef, ViewChild } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { NgbCollapseModule } from '@ng-bootstrap/ng-bootstrap';
import {
  SupplierBankAccDetail_model,
  vendorBankDetail_model,
  UpdateBankDetails_model,
  UpdateAnnualTurnover_model,
  GetAnnualTurnoverDetail,
  BankMandateDetail,
  MassuppliergstDetails,
  GstReturnDetails,
} from 'src/app/Model/VendorRegisDetail';
import { ApiService } from 'src/app/service/api.service';
import { CollapseModule } from 'src/app/collapse';
import { NgForm } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { MatTableExporterModule } from 'mat-table-exporter';
import { MaterialModule } from 'src/app/material-module';
import { MatSort, MatSortModule, Sort } from '@angular/material/sort';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Router } from '@angular/router';
declare var bootstrap: any;
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MatOptionModule } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import {EquipmentItemDTO } from 'src/app/Model/models';

@Component({
  selector: 'app-items-bme',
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
  templateUrl: './items-bme.component.html',
  styleUrls: ['../../Suppliers/supplier-po-pages.shared.css', './items-bme.component.css'],
})
export class ItemsBMEComponent implements AfterViewInit, OnDestroy {
equipmentForm!: FormGroup;
  showForm: boolean = false; 
  Categorylist: any[] = [];






  show: boolean = false;
  SupplierResponseDTO: EquipmentItemDTO[] = [];
  dispatchData: EquipmentItemDTO[] = [];
  dataSource!: MatTableDataSource<EquipmentItemDTO>;
  @ViewChild('paginator') paginator!: MatPaginator;
  @ViewChild('sort') sort!: MatSort;
  displayedColumns: string[] = [
    'sno',
    'ItemCodeAsPerTender',
    'ItemName',
    'RCValid',
    'EstimatedCost',
    'AMC',
    'PmMonth',
    'TenderNo',
    'Category',
    'File-uplod',
    'action',
  ];
  constructor(
    private spinner: NgxSpinnerService,
    private api: ApiService,
    public toastr: ToastrService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private sanitizer: DomSanitizer,
  ) {
    this.dataSource = new MatTableDataSource<EquipmentItemDTO>([]);
  this.equipmentForm = this.fb.group({
      ItemCode: ['', Validators.required],
      ItemName: ['', Validators.required],
      CategoryId: ['', Validators.required], // DTO में इसका नाम CategoryId है
      Price: [null], // Optional
      PreventivePeriod: [null], // Optional
      
      // Radio Buttons के Default Values ('f' = No, 't' = Yes)
      Warranty: ['f'],
      AMC: ['f'],
      PrevMaint: ['f'],
      Installation: ['f']
    });
  }

  // Server-side paging (BME/GetEquipmentItePaged): only one page of items is fetched at a time.
  // The table's dataSource holds just that page, so paginator / sort are NOT attached to it.
  totalCount = 0;
  pageIndex = 0;
  pageSize = 25;
  searchText = '';
  sortBy = '';
  sortDir: 'asc' | 'desc' | '' = '';
  exporting = false;
  private search$ = new Subject<string>();
  private destroy$ = new Subject<void>();
  private loadSeq = 0;

  ngOnInit() {
    this.search$
      .pipe(debounceTime(400), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((text) => {
        this.searchText = text;
        this.pageIndex = 0;
        this.GetEquipmentIte();
      });
    this.GetEquipmentIte();
    this.GetCategorylist();
  }

  ngAfterViewInit(): void {}

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onPage(e: PageEvent) {
    this.pageIndex = e.pageIndex;
    this.pageSize = e.pageSize;
    this.GetEquipmentIte();
  }

  onSort(e: Sort) {
    this.sortBy = e.direction ? e.active : '';
    this.sortDir = e.direction;
    this.pageIndex = 0;
    this.GetEquipmentIte();
  }

  private pagedUrl(page: number, size: number): string {
    const q = new URLSearchParams({ page: String(page), pageSize: String(size) });
    if (this.searchText) q.set('search', this.searchText);
    if (this.sortBy && this.sortDir) {
      q.set('sortBy', this.sortBy);
      q.set('sortDir', this.sortDir);
    }
    return `BME/GetEquipmentItePaged?${q.toString()}`;
  }

  //https://localhost:7036/api/BME/GetCategorylist

  GetCategorylist() {
    // debugger
    try {
      // this.spinner.show();
      this.api.get('BME/GetCategorylist').subscribe(
        (res: any) => {
      this.Categorylist=res;
          // console.log('ContractItem=:', this.dispatchData);
          // this.spinner.hide();
        },
        (error: { message: any }) => {
          this.spinner.hide();
          console.log('Error fetching data:', JSON.stringify(error.message));
          // alert(`Error fetching data: ${JSON.stringify(error.message)}`);
        },
      );
    } catch (err: any) {
      this.spinner.hide();

      console.log(err);
      // throw err;
    }
  }
  // Loads the current page (search / sort / page from the fields above)
  GetEquipmentIte() {
    this.spinner.show();
    const seq = ++this.loadSeq;
    try {
      this.api.get(this.pagedUrl(this.pageIndex + 1, this.pageSize)).subscribe(
        (res: any) => {
          if (seq !== this.loadSeq) return; // a newer request (fast typing / paging) wins
          const items: EquipmentItemDTO[] = res?.Items || [];
          this.totalCount = Number(res?.Total) || 0;
          // Page past the end (e.g. after a search shrank the list): go back to the last page
          if (!items.length && this.pageIndex > 0) {
            this.pageIndex = Math.max(0, Math.ceil(this.totalCount / this.pageSize) - 1);
            this.spinner.hide();
            this.GetEquipmentIte();
            return;
          }
          const offset = this.pageIndex * this.pageSize;
          this.dispatchData = items.map((item: EquipmentItemDTO, index: number) => ({
            ...item,
            sno: offset + index + 1,
          }));
          this.dataSource.data = this.dispatchData;
          this.cdr.detectChanges();
          this.spinner.hide();
        },
        (error: { message: any }) => {
          this.spinner.hide();
          console.log('Error fetching data:', JSON.stringify(error.message));
          // alert(`Error fetching data: ${JSON.stringify(error.message)}`);
        },
      );
    } catch (err: any) {
      this.spinner.hide();

      console.log(err);
      // throw err;
    }
  }
  // Search runs on the server (400 ms after typing stops)
  applyTextFilter(event: Event) {
    this.search$.next(((event.target as HTMLInputElement).value || '').trim());
  }

  // Export every row that matches the current search / sort (not just the page on screen)
  exportToExcel() {
    if (this.exporting) return;
    this.exporting = true;
    const all: EquipmentItemDTO[] = [];
    const size = 500;
    const fetchPage = (page: number) => {
      this.api.get(this.pagedUrl(page, size)).subscribe({
        next: (res: any) => {
          const items: EquipmentItemDTO[] = res?.Items || [];
          all.push(...items);
          const total = Number(res?.Total) || 0;
          if (items.length === size && all.length < total) {
            fetchPage(page + 1);
            return;
          }
          const rows = all.map((r: any, i: number) => ({
            'S.No': i + 1,
            'Item Code': r.ItemCodeAsPerTender,
            'Equipment Name': r.ItemName,
            'RC Valid': r.RCValid,
            'Approx Rate (₹)': r.EstimatedCost ?? 0,
            'AMC Req.': r.AMC,
            'Prev. Maint.': r.PM === 'Yes' && r.PmMonth ? `${r.PmMonth} Months` : r.PM,
            'Tender No': r.TenderNo || 'N/A',
            Category: r.Category,
          }));
          const sheet = XLSX.utils.json_to_sheet(rows);
          const book = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(book, sheet, 'Data');
          XLSX.writeFile(book, 'EquipmentDetails.xlsx');
          this.exporting = false;
        },
        error: () => {
          this.exporting = false;
          this.toastr.error('Export failed. Please try again.');
        },
      });
    };
    fetchPage(1);
  }
  onButtonClick(poid: any) {
    return;

    this.router.navigate(['/InstallationDetails'], {
      queryParams: { poId: poid },
    });
    // InstallationDetails
    // alert(poid)
    // InstallationDetails
  }
  showinput() {
    this.show = true;
  }

  openForm(): void {
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.equipmentForm.reset({
      Warranty: 'f', AMC: 'f', PrevMaint: 'f', Installation: 'f', CategoryId: ''
    });
  }

  //   'https://localhost:7036/api/BME/Create' \

onSubmit(): void {
      this.spinner.show();
    if (this.equipmentForm.valid) {
      
      const payload = this.equipmentForm.value;
      
      // API Call
      this.api.post2('BME/CreateEquipment', payload).subscribe({
        next: (response: any) => {
          this.toastr.success(response.message || 'Equipment Successfully Inserted!', 'Success');
          this.equipmentForm.reset({
            Warranty: 'f', AMC: 'f', PrevMaint: 'f', Installation: 'f', CategoryId: ''
          });

          this.GetEquipmentIte();
          this.showForm = false;
              this.spinner.hide();
        },
        error: (err: any) => {
          this.spinner.hide();
          console.error('API Error:', err);

          this.toastr.error(err.message || 'Something went wrong.', 'Error');
        },
      });

    } else {
              this.spinner.hide();


      this.equipmentForm.markAllAsTouched();
      this.toastr.warning('Please fill all required fields correctly.', 'Warning');
    }
  }
// onSubmit(): void {
//   // debugger;
//     this.spinner.show();
//   if (this.supplierForm.valid) {
    
//     // ==========================================
//     // 1. UPDATE CONDITION (currentSupplierId)
//     // ==========================================
//     if (this.currentSupplierId) {
      
//       const updatePayload = {
//         SupplierId: this.currentSupplierId,
//         ...this.supplierForm.value 
//       };

//       this.api.put(`BME/Update/${this.currentSupplierId}`, updatePayload).subscribe({
//         next: (response: any) => {
//           let msg = 'Record Successfully Updated!';
//           try {
//             let parsedRes = JSON.parse(response);
//             msg = parsedRes.message || msg;
//           } catch (e) {
//             msg = response || msg;
//           }

//           this.toastr.success(msg, 'Success');
//           this.resetFormState(); 
//           this.GetSupplierlist();
//             this.spinner.hide();
//         },
//         error: (err: any) => {
//             this.spinner.hide();
//           console.error('API Error:', err);
//           let errMsg = err.error?.message || err.error || 'Something went wrong.';
//           this.toastr.error(errMsg, 'Error');
//         }
//       });
      
//     } 
//     // ==========================================
//     // 2. CREATE CONDITION (currentSupplierId null)
//     // ==========================================
//     else {
//       this.api.post2('BME/Create', this.supplierForm.value).subscribe({
//         next: (response: any) => {
//           this.toastr.success(response.message || 'Record Successfully Inserted!', 'Success');
//           this.resetFormState(); 
//           this.GetSupplierlist();
//         },
//         error: (err: any) => {
//             this.spinner.hide();
//           console.error('API Error:', err);
//           this.toastr.error(err.error?.message || 'Something went wrong.', 'Error');
//         }
//       });
//     }

//   } else {
//       this.spinner.hide();
//     this.supplierForm.markAllAsTouched();
//     this.toastr.warning('Please fill all required fields correctly.', 'Warning');
//   }
// }

// resetFormState(): void {
//   this.supplierForm.reset();
//   this.currentSupplierId = null; 
//    this.spinner.hide();

// }
  // https://localhost:7036/api/BME/GetById/22

  // SupplierResponseDTO
// GetById(SupID: any) {
//     this.show = true;
//     this.spinner.show();
    
//     this.api.get(`BME/GetById/${SupID}`).subscribe({
//       next: (res: any) => {
//         console.log('Fetched Data:', res);
        
//       this.currentSupplierId = res.SupplierId; 
      
//       this.supplierForm.patchValue(res);
//         // this.supplierForm.patchValue({
//         //   SupplierName: res.SupplierName,
//         //   ContactPersonName: res.ContactPersonName,
//         //   ContactPersonNumber: res.ContactPersonNumber,
//         //   MobileNo: res.MobileNo,
//         //   Email: res.Email,
//         //   GSTNo: res.GSTNo,
//         //   PhnNo: res.PhnNo,
//         //   TinNo: res.TinNo,
//         //   Address: res.Address
//         // });
        
//         this.spinner.hide();
//       },
//       error: (err: any) => {
//         console.error(err);
//         this.spinner.hide();
//       },
//     });
// }


}
