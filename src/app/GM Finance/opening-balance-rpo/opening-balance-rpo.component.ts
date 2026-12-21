import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/service/api.service';
import { MatTableExporterModule } from 'mat-table-exporter';
import { MaterialModule } from 'src/app/material-module';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';

@Component({
  selector: 'app-opening-balance-rpo',
  standalone: true,
  imports: [
    NgSelectModule,
    CommonModule,
    FormsModule,
    MaterialModule,
    MatSortModule,
    MatPaginatorModule,
    MatTableModule,
    MatTableExporterModule,
  ],
  templateUrl: './opening-balance-rpo.component.html',
  styleUrl: './opening-balance-rpo.component.css',
})
export class OpeningBalanceRpoComponent implements OnInit {
  directorateList: any[] = [];
  mainFundHeadList: any[] = [];
  bgidList: any[] = [];
roleName:any;
  filterModel: {
    directorateId: number | null;
    mhid: number | null;
    bgid: number | null;
  } = {
    directorateId: null,
    mhid: null,
    bgid: null,
  };

  displayedColumns: string[] = [
    'sno',
    'UserName',
    'FacName',
        'MainHeadEng',
    'SubHeadEng',
    // 'BudgetName',
    'RecDate',
    'Amount',
        'ActualAmountReceived',
    'Remarks',

    'RecType',

    'download',
  ];

  dataSource = new MatTableDataSource<any>([]);

  @ViewChild('paginator') paginator!: MatPaginator;
  @ViewChild('sort') sort!: MatSort;

  constructor(
    private api: ApiService,
    private toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.roleName = localStorage.getItem('roleName');
    // alert('Role Name: ' + this.roleName); // Debugging alert to check the role name
    this.loadDirectoratesDropdown();
    this.loadMainFundHeads(0);
    this.loadReceiptRecordsGrid(0, 0, 0);
  }

  loadDirectoratesDropdown(): void {
    this.api.get('BME/GetFacilityList').subscribe({
      next: (res: any) => {
        const data = Array.isArray(res) ? res : [];
        this.directorateList = data.filter((item: any) => item.FacilityAutName !== 'CGMSC');
      },
      error: (err) => console.error('Error loading directorates:', err),
    });
  }

  loadMainFundHeads(id: number = 0): void {
    this.api.get(`GMFI/GetMainHeadById/${id}`).subscribe({
      next: (res: any) => {
        this.mainFundHeadList = Array.isArray(res) ? res : res ? [res] : [];
      },
      error: (err) => console.error('Error loading main heads:', err),
    });
  }

  onShowReportClick(): void {
    const dirId = Number(this.filterModel.directorateId) || 0;
    const bgid = Number(this.filterModel.bgid) || 0;
    const mhid = Number(this.filterModel.mhid) || 0;
    this.loadReceiptRecordsGrid(dirId, bgid, mhid);
  }

 

  onResetFilterClick(): void {
    this.filterModel = {
      directorateId: null,
      mhid: null,
      bgid: null,
    };
    this.loadReceiptRecordsGrid(0, 0, 0);
  }

  loadReceiptRecordsGrid(dirId: number = 0, bgid: number = 0, mhid: number = 0): void {
    // debugger;
    // https://localhost:7036/api/GMFI/GetFundReceiptsGridSummary/12/1/0?mhid=0
    // userid
    const facilityid = Number(sessionStorage.getItem('facilityid1')) || 0;
    const cleanDirId = Number(dirId) || 0;
    const cleanBgid = Number(bgid) || 0;
    const cleanMhid = Number(mhid) || 0;

    this.api
      .get(`GMFI/GetFundReceiptsGridSummary/${cleanDirId}/${cleanBgid}/${facilityid}?mhid=${cleanMhid}`)
      .subscribe({
        next: (res: any) => {
          const rows = Array.isArray(res) ? res : [];
          this.dataSource.data = rows;
          if (this.paginator) {
            this.dataSource.paginator = this.paginator;
          }
          if (this.sort) {
            this.dataSource.sort = this.sort;
          }

          // BGID dropdown options ko current records se populate karein (agar BGID filter active nahi hai)
          // if (cleanBgid === 0) {
          //   const uniqueMap = new Map<number, any>();
          //   for (const row of rows) {
          //     const idVal = Number(row.Bgid ?? row.bgid);
          //     if (idVal > 0 && !uniqueMap.has(idVal)) {
          //       uniqueMap.set(idVal, {
          //         Bgid: idVal,
          //         Label: `${idVal} - ${row.BudgetName || row.RecType || 'Receipt'}`,
          //       });
          //     }
          //   }
          //   this.bgidList = Array.from(uniqueMap.values());
          //   console.log('BGID dropdown options updated:', this.bgidList);
          // }
        },
        error: (err) => console.error('Error loading receipt records:', err),
      });
  }

  applyTextFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  onDownloadFileStream(filePath: string): void {
    if (!filePath || filePath.trim() === '') {
      this.toastr.warning('Document not found for this record!', 'Warning');
      return;
    }

    this.api
      .get(`GMFI/GetFundReceiptFile?filePath=${encodeURIComponent(filePath)}`, { responseType: 'blob' })
      .subscribe({
        next: (res: any) => {
          const blob = res as Blob;
          if (!blob || blob.size === 0) {
            this.toastr.warning('Document not found for this record!', 'Warning');
            return;
          }
          const url = window.URL.createObjectURL(blob);
          window.open(url, '_blank');
          setTimeout(() => window.URL.revokeObjectURL(url), 60_000);
        },
        error: () => this.toastr.error('Could not open the document.', 'Error'),
      });
  }
}