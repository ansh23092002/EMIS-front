import { CommonModule } from '@angular/common';
import { AfterViewInit, ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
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
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Router, RouterLink } from '@angular/router';
declare var bootstrap: any;
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MatOptionModule } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';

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
export class EMSRCDashbordComponent implements OnInit, AfterViewInit {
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
    this.GetRCreports(); // load all contracts up front; no filter needed
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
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
// https://localhost:7036/api/BME/GetRCreports?financialYearId=14&tenderId=12&supplierId=0&status=0
  GetRCreports() {
    // debugger;
    this.spinner.show();

    this.api.get( `BME/GetRCreports?financialYearId=${this.yearId}&tenderId=${this.tenderId}&supplierId=${this.suppId}&status=${this.statusvalue}`).subscribe({
      next: (res: any) => {
        this.dispatchData = res.map((item: any, index: number) => ({
          ...item,
          sno: index + 1,
        }));
        console.log('this.dispatchData=',this.dispatchData);

        this.dataSource.data = this.dispatchData;
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.cdr.detectChanges();
        this.spinner.hide();
      },
      error: (err: any) => {
        this.spinner.hide();
        console.log('Error fetching table data:', err);
      }
    });
  }

  applyTextFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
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