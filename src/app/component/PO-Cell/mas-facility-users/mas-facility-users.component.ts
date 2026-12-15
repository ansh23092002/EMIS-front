import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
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
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Router } from '@angular/router';
declare var bootstrap: any;
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MatOptionModule } from '@angular/material/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MasFacilityUsersLocationsmasterComponent } from '../../mas-facility-users-locationsmaster/mas-facility-users-locationsmaster.component';
import { MatSelectModule } from '@angular/material/select';
import { MasFacilityUserAddComponent } from '../mas-facility-user-add/mas-facility-user-add.component';
import { FacilityDetailDialogComponent } from './facility-detail-dialog.component';
import { MatTabsModule } from '@angular/material/tabs';

@Component({
  selector: 'app-mas-facility-users',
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
  templateUrl: './mas-facility-users.component.html',
  styleUrls: ['../../Suppliers/supplier-po-pages.shared.css', './mas-facility-users.component.css'],
})
export class MasFacilityUsersComponent {

mappingForm!: FormGroup; 
  showForm: boolean = true; 
  
  mappedItems: any[] = []; 

  dispatchData: any[] = [];
  dataSource!: MatTableDataSource<any>;
  @ViewChild('paginator') paginator!: MatPaginator;
  @ViewChild('sort') sort!: MatSort;
  
  displayedColumns: string[] = ['sno', 'FacilityTypeName','NoOfConsignee', 'NoOfUser','Addlocation','adduser',];


  selectedItems: number[] = [];

  constructor(
    private spinner: NgxSpinnerService,
    private api: ApiService,
    public toastr: ToastrService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private dialog: MatDialog
  ) {
    this.dataSource = new MatTableDataSource<any>([]);
    
    this.mappingForm = this.fb.group({
      MainItemTypeId: [null, Validators.required]
    });
  }

  ngOnInit() {
    // this.GetmappedItems(); 
    this.GetEquipmentIte(); 
  }

  GetmappedItems() {
    this.api.get('BME/GetmappedItems').subscribe({
      next: (res: any) => {
        this.mappedItems = res; 
      },
      error: (err: any) => {
        console.log('Error fetching mapped items:', err);
      }
    });
  }

  GetEquipmentIte() {
    // https://localhost:7036/api/POCell/GetFacilityUserList
    this.spinner.show();
    this.api.get('POCell/GetFacilityUserList').subscribe({
      next: (res: any) => {
        this.dispatchData = res.map((item: any, index: number) => ({
          ...item,
          sno: index + 1,
        }));
        console.log('add=',res);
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
AddLocation(fid:any,did:any){
    const ref = this.dialog.open(MasFacilityUsersLocationsmasterComponent, {
      width: '820px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      autoFocus: false,
      data: { fid: fid, did: did },
    });
    ref.afterClosed().subscribe((saved) => {
      if (saved) this.GetEquipmentIte();
    });
}
/** Shows the consignees (locations) behind a "No Of Consignee" count. */
ShowConsignees(element: any) {
  if (!element?.NoOfConsignee) return;
  this.spinner.show();
  this.api
    .get(`POCell/GetConsigneeDetails?facilityTypeId=${element.FacilityTypeId}&authority=${element.Authority || 0}`)
    .subscribe({
      next: (rows: any) => {
        this.spinner.hide();
        this.dialog.open(FacilityDetailDialogComponent, {
          width: '760px',
          maxWidth: '95vw',
          maxHeight: '90vh',
          autoFocus: false,
          data: {
            title: `Consignees — ${element.FacilityTypeName}`,
            columns: [
              { key: 'LocationName', label: 'Consignee Name' },
              { key: 'District', label: 'District' },
              { key: 'ContactPerson', label: 'Contact Person' },
              { key: 'MobileNo', label: 'Mobile' },
              { key: 'EmailId', label: 'Email' },
            ],
            rows: rows || [],
          },
        });
      },
      error: (err: any) => {
        this.spinner.hide();
        console.log('Error fetching consignee details:', err);
        this.toastr.error('Failed to load consignees.');
      },
    });
}

/** Shows the facility users behind a "No Of User" count. */
ShowUsers(element: any) {
  if (!element?.NoOfUser) return;
  this.spinner.show();
  this.api
    .get(`POCell/GetFacilityUserDetails?facilityTypeId=${element.FacilityTypeId}`)
    .subscribe({
      next: (rows: any) => {
        this.spinner.hide();
        this.dialog.open(FacilityDetailDialogComponent, {
          width: '760px',
          maxWidth: '95vw',
          maxHeight: '90vh',
          autoFocus: false,
          data: {
            title: `Users — ${element.FacilityTypeName}`,
            columns: [
              { key: 'UserName', label: 'User Name' },
              { key: 'EmailId', label: 'Login ID (Email)' },
              { key: 'LocationName', label: 'Consignee' },
              { key: 'District', label: 'District' },
            ],
            rows: rows || [],
          },
        });
      },
      error: (err: any) => {
        this.spinner.hide();
        console.log('Error fetching user details:', err);
        this.toastr.error('Failed to load users.');
      },
    });
}

/** Opens the "Make User ID" form; fid pre-selects the facility type (row button). */
MakeUserID(fid?: number){
    const ref = this.dialog.open(MasFacilityUserAddComponent, {
      width: '560px',
      maxWidth: '95vw',
      autoFocus: false,
      data: {
        fid,
        facilityTypes: this.dispatchData.map((r: any) => ({ FacilityTypeId: r.FacilityTypeId, FacilityTypeName: r.FacilityTypeName })),
      },
    });
    ref.afterClosed().subscribe((saved) => {
      if (saved) this.GetEquipmentIte();
    });
}

}