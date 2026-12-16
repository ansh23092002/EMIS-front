import { CommonModule } from '@angular/common';
import { AfterViewInit, ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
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
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Router, RouterLink } from '@angular/router';
declare var bootstrap: any;
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MatOptionModule } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { Subject, Subscription, debounceTime, distinctUntilChanged, finalize } from 'rxjs';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-emsrcdashbord',
   standalone: true,
  imports: [RouterLink,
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
  templateUrl: './emsrcdashbord.component.html',
  styleUrls: ['../../Suppliers/supplier-po-pages.shared.css', './emsrcdashbord.component.css'],
})
export class EMSRCDashbordComponent implements OnInit, AfterViewInit, OnDestroy {
mappingForm!: FormGroup; 
  showForm: boolean = true; 
  
  yearlist: any[] = []; 
  Tenderlist: any[] = []; 
  Supplierrlist: any[] = []; 
yearId:any = '';
statusvalue:any = '';
suppId:any = '';
  dispatchData: any[] = [];
  dataSource!: MatTableDataSource<any>;
  @ViewChild('paginator') paginator!: MatPaginator;
  @ViewChild('sort') sort!: MatSort;
  
  // displayedColumns: string[] = ['sno','PItemName', 'ItemCode', 'ItemName', 'IsElectrical','ProgReq','SRorBulkEntry','AmcReq'];
displayedColumns: string[] = [
  'sno',
  'contractNumber', 
  'contractDate', 
  'supplierName', 
  'tenderNo', 
  'tenderDate', 
  'contractDuration', 
  'contractSignDate', 
  'contractEndDate',
  'status'
];
  selectedItems: number[] = [];
status=[{value:0,name:'All'},{value:'C',name:'Completed'},{value:'I',name:'Incomplete'}

]
  tenderId: any = '';

  /** Server-side paging: each call fetches only the rows of the current paginator page. */
  totalCount = 0;
  pageIndex = 0;
  pageSize = 50;
  searchText = '';
  private readonly search$ = new Subject<string>();
  private searchSub?: Subscription;
  private reportSub?: Subscription;
  /** Excel export columns (same order as the grid). */
  private readonly exportColumns: [string, string][] = [
    ['ContractNumber', 'Contract No.'], ['ContractDate', 'Contract Date'], ['SupplierName', 'Supplier Name'],
    ['TenderNo', 'Tender No.'], ['TenderDate', 'Tender Date'], ['ContractDuration', 'Duration'],
    ['ContractSignDate', 'Sign Date'], ['ContractEndDate', 'End Date'], ['Status', 'Status'],
  ];

  constructor(
    private spinner: NgxSpinnerService,
    private api: ApiService,
    public toastr: ToastrService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {
    this.dataSource = new MatTableDataSource<any>([]);
    

  }

  ngOnInit() {
    this.Getyear();
    this.GetRCreports(); // first page of all contracts up front; no filter needed
    this.searchSub = this.search$.pipe(debounceTime(400), distinctUntilChanged()).subscribe(text => {
      this.searchText = text;
      this.GetRCreports();
    });
  }

  ngAfterViewInit() {
    // Sorting is done by the API across all rows, not on the current page only.
    this.sort.sortChange.subscribe(() => this.GetRCreports());
  }

  ngOnDestroy() {
    this.searchSub?.unsubscribe();
    this.reportSub?.unsubscribe();
  }

  onPage(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.fetchPage();
  }
//https://localhost:7036/api/BME/GetSuppliersByTenderId/120
GetSuppliersByTenderId(event: any) {
    // Tender changed -> supplier filter no longer applies
    this.suppId = '';
    this.Supplierrlist = [];
    if (event) {
     this.tenderId= event.Tenderid;
        const selectedTenderId = event.Tenderid;
            this.api.get(`BME/GetSuppliersByTenderId/${selectedTenderId}`).subscribe({
      next: (res: any) => {
        this.Supplierrlist=res;
      },
      error: (err: any) => {
        console.log('Error fetching suppliers:', err);
      }
    });
    } else {
        this.tenderId = '';
    }
    this.GetRCreports();
}
// https://localhost:7036/api/GenerateNasti/Getyear

  Getyear() {
    this.api.get('GenerateNasti/Getyear').subscribe({
      next: (res: any) => {
       const ylist= res; 
        //  this.yearlist  = ylist.filter((y: { financial_year_id: number; }) => y.financial_year_id >= 14);
         this.yearlist = ylist
  .filter((y: { financial_year_id: number; }) => y.financial_year_id >= 14)
  .sort((a: { financial_year_id: number; }, b: { financial_year_id: number; }) => a.financial_year_id - b.financial_year_id);
      },
      error: (err: any) => {
        console.log('Error fetching mapped items:', err);
      }
    });
  }
  // https://localhost:7036/api/BME/GetTenderlist
  GetTenderlist(event: any) {
    // Year changed -> tender & supplier filters no longer apply
    this.tenderId = '';
    this.suppId = '';
    this.Tenderlist = [];
    this.Supplierrlist = [];
   if (event) {
    this.yearId=event.financial_year_id;
        const selectedyearId = event.financial_year_id;
    this.api.get(`BME/GetTenderlist/${selectedyearId}`).subscribe({
      next: (res: any) => {
     this.Tenderlist= res;
      },
      error: (err: any) => {
        console.log('Error fetching tenders:', err);
      }
    });
    } else {
        this.yearId = '';
    }
    this.GetRCreports();
  }
  OnselectSupplierrlist(event:any){
    this.suppId = event ? event.sId : '';
    this.GetRCreports();
  }
  Onselectstatus(event:any){
    this.statusvalue = event ? event.value : '';
    this.GetRCreports();
  }
// https://localhost:7036/api/BME/GetRCreports?financialYearId=14&tenderId=12&supplierId=0&status=0&page=1&pageSize=50
  /** Filters, search or sort changed: go back to the first page. */
  GetRCreports() {
    this.pageIndex = 0;
    this.fetchPage();
  }

  private reportParams(page: number): Record<string, string | number> {
    const sortDir = this.sort?.direction || '';
    const params: Record<string, string | number> = {
      financialYearId: this.yearId ?? '', tenderId: this.tenderId ?? '',
      supplierId: this.suppId ?? '', status: this.statusvalue ?? '',
      page, pageSize: this.pageSize,
    };
    if (this.searchText) params['search'] = this.searchText;
    if (sortDir) { params['sortBy'] = this.sort.active; params['sortDir'] = sortDir; }
    return params;
  }

  private fetchPage() {
    this.reportSub?.unsubscribe();
    this.spinner.show();
    const offset = this.pageIndex * this.pageSize;
    this.reportSub = this.api.get('BME/GetRCreports', { params: this.reportParams(this.pageIndex + 1) })
      .pipe(finalize(() => this.spinner.hide())).subscribe({
        next: (res: any) => {
          this.totalCount = res?.TotalCount ?? 0;
          this.dispatchData = (res?.Items || []).map((item: any, index: number) => ({
            ...item,
            sno: offset + index + 1,
          }));
          this.dataSource.data = this.dispatchData;
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          this.totalCount = 0;
          this.dataSource.data = [];
          console.log('Error fetching table data:', err);
          this.toastr.error('Failed to load rate contracts.');
        }
      });
  }

  applyTextFilter(event: Event) {
    this.search$.next((event.target as HTMLInputElement).value.trim());
  }

  /** Excel needs every matching row, so it asks the API for the full list (page 0). */
  exportExcel() {
    this.spinner.show();
    this.api.get('BME/GetRCreports', { params: this.reportParams(0) })
      .pipe(finalize(() => this.spinner.hide())).subscribe({
        next: (rows: any) => {
          const sheet = XLSX.utils.json_to_sheet((rows || []).map((row: any, index: number) => {
            const out: Record<string, any> = { 'S.No': index + 1 };
            for (const [key, label] of this.exportColumns) {
              out[label] = key === 'Status'
                ? (row.Status === 'C' ? 'Complete' : row.Status === 'I' ? 'Incomplete' : 'NA')
                : row[key];
            }
            return out;
          }));
          const book = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(book, sheet, 'Rate_Contracts');
          XLSX.writeFile(book, 'Rate_Contracts.xlsx');
        },
        error: () => this.toastr.error('Failed to export rate contracts.'),
      });
  }

  // ==========================================
  // Checkbox Selection Logic
  // ==========================================
  isSelected(itemId: number): boolean {
    return this.selectedItems.includes(itemId);
  }

  toggleAll(event: any): void {
    if (event.target.checked) {
      this.selectedItems = this.dataSource.data.map((item: any) => item.ItemId);
    } else {
      this.selectedItems = [];
    }
  }

  toggleSelection(itemId: number): void {
    const index = this.selectedItems.indexOf(itemId);
    if (index > -1) {
      this.selectedItems.splice(index, 1);
    } else {
      this.selectedItems.push(itemId);
    }
  }


 AddnewRC() {
  // Same form as sidebar "New Contract" — use its route so that menu item is highlighted.
  this.router.navigate(['/contracts/new-rc']);
}
  // ==========================================
  // Submit Logic (API Call)
  // ==========================================
  onSubmit(): void {
    this.spinner.show();
    
    if (this.mappingForm.valid && this.selectedItems.length > 0) {
      
      const payload = {
        MainItemTypeId: this.mappingForm.value.MainItemTypeId,
        SelectedItemIds: this.selectedItems
      };
      
      this.api.post2('BME/MapExistingItems', payload).subscribe({
        next: (response: any) => {
          this.spinner.hide();
          this.toastr.success(response.message || 'Items Successfully Mapped!', 'Success');
          
          this.mappingForm.reset();
          this.selectedItems = [];

          // this.GetEquipmentIte(); 
        },
        error: (err: any) => {
          this.spinner.hide();
          console.error('API Error:', err);
          this.toastr.error(err.error?.message || 'Something went wrong.', 'Error');
        },
      });

    } else {
      this.spinner.hide();
      
      if (this.selectedItems.length === 0) {
        this.toastr.warning('Please select at least one item from the table to map.', 'Warning');
      } else {
        this.mappingForm.markAllAsTouched();
        this.toastr.warning('Please select a Main Item Type.', 'Warning');
      }
    }
  }


  // https://localhost:7036/api/BME/GetSuppliersByTenderId/680

  // https://localhost:7036/api/POCell/GetTenderList/RC
  // https://localhost:7036/api/POCell/GetTenderList/RC
}