import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy, ChangeDetectorRef, ViewChild, HostListener } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { NgbCollapseModule } from '@ng-bootstrap/ng-bootstrap';
import { ApiService } from 'src/app/service/api.service';
import { CollapseModule } from 'src/app/collapse';
import { MatTableExporterModule } from 'mat-table-exporter';
import { MaterialModule } from 'src/app/material-module';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { ActivatedRoute, Router } from '@angular/router';
import { MatOptionModule } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import Swal from 'sweetalert2';

import { DateInputDirective } from '../../directives/date-input.directive';
@Component({
  selector: 'app-opening-balance',
  standalone: true,
  imports: [DateInputDirective, 
    NgSelectModule, CommonModule, FormsModule, CollapseModule, NgbCollapseModule,
    ReactiveFormsModule, MatTabsModule, MaterialModule, MatSortModule, 
    MatPaginatorModule, MatTableModule, MatDialogModule, MatSelectModule, 
    MatOptionModule, MatTableExporterModule,
  ],
  templateUrl: './opening-balance.component.html',
  styleUrl: './opening-balance.component.css',
})
export class OpeningBalanceComponent implements OnInit, OnDestroy {

  directorateList: any[] = [];
  instituteList: any[] = [];
  mappedFundsList: any[] = [];
  bankAccountsList: any[] = [];
  
  subHeadFormModel = { MHID: null, SHID: null, SubHead_Eng: '', SubHead_Hindi: '', IsActive: 'Active' };
  Mainfundhead: any[] = [];
  subheadfund: any[] = [];
  
  displayedColumns: string[] = ['sno', 'UserName', 'FacName', 'BudgetName', 'RecDate', 'Amount', 'Remarks', 'RecType', 'ActualAmountReceived','download'];//, , 'Action''actions'
  dataSource = new MatTableDataSource<any>([]);
  @ViewChild('paginator') paginator!: MatPaginator;
  @ViewChild('sort') sort!: MatSort;

  labelAmountCaption: string = 'Balance Amount/Fund Received Amount(In RS.)';
  labelDateCaption: string = 'Opening Balance Date/Fund Date';
  labelFileUploadCaption: string = 'Upload Letter/Receipt/Bank Statement (In PDF)';

  formModel: any = {
    directorateId: null, facilityId: null, budgetId: null, bankId: null,
    isOp: false, fundType: 'A', amount: null, receivedDate: '', remarks: '', fileBase64: '', utrNo: ''
  };

  /** Entry form is hidden until the top-right "Add" button is clicked. */
  showEntryForm = false;

  openEntryForm(): void {
    this.showEntryForm = true;
    document.body.classList.add('emis-modal-open');
  }

  closeEntryForm(): void {
    this.showEntryForm = false;
    document.body.classList.remove('emis-modal-open');
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.showEntryForm) this.closeEntryForm();
  }

  ngOnDestroy(): void {
    document.body.classList.remove('emis-modal-open');
  }

  isDateInputLocked: boolean = true;
minAllowedDate: string = '2026-04-01'; // Minimum Fixed Date
maxAllowedDate: string = '';
  // isDateInputLocked: boolean = false;


isEditMode: boolean = false;
editBgid: number | null = null;
existingFilePath: string = '';

  constructor(
    private spinner: NgxSpinnerService, private api: ApiService, public toastr: ToastrService,
    private fb: FormBuilder, private cdr: ChangeDetectorRef, private router: Router, private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  this.maxAllowedDate = `${yyyy}-${mm}-${dd}`;

    this.loadDirectoratesDropdown();
    this.loadBankAccountsDropdown();
    this.loadReceiptRecordsGrid(0,0);
    this.loadMainfund(0);
    this.onFundTypeChange(); // Page load par default condition
  }

  // **RADIO BUTTON CHANGE LOGIC**
  onFundTypeChange() {
    if (this.formModel.fundType === 'A') {
      this.formModel.receivedDate = '2026-04-01';
      // this.formModel.receivedDate = '2026-04-01';
      this.labelAmountCaption = 'Balance Amount/Fund Received Amount(In RS.)';
      this.labelDateCaption = 'Opening Balance Date/Fund Date';
      this.isDateInputLocked = true;
    } else {
      this.formModel.receivedDate = ''; 
      this.isDateInputLocked = false;
      this.labelAmountCaption = 'Received Amount (In RS.)';
      this.labelDateCaption = 'Received Date';
    }
  }

  // loadDirectoratesDropdown() {
  //   this.api.get('BME/GetFacilityList').subscribe({
  //     next: (res:any) => this.directorateList = res || [],
  //     error: (err) => console.error(err)
  //   });
  // }
  loadDirectoratesDropdown() {
  this.api.get('BME/GetFacilityList').subscribe({
    next: (res: any) => {
      let data = res || [];
      this.directorateList = data.filter((item: any) => item.FacilityAutName !== 'CGMSC');
    },
    error: (err) => console.error(err)
  });
}

  loadBankAccountsDropdown() {
    this.api.get('GMFI/GetCgmscBankAccounts').subscribe({
      next: (res:any) => this.bankAccountsList = res || [],
      error: (err) => console.error(err)
    });
  }

  onDirectorateSelectedChange() {
    this.instituteList = [];
    this.mappedFundsList = [];
    this.formModel.facilityId = null;
    this.formModel.budgetId = null;

    if (!this.formModel.directorateId) return;

    if (Number(this.formModel.directorateId) === 12) {
      this.api.get('GMFI/GetAuthorityUsersDropdown').subscribe({
        next: (res:any) => this.instituteList = res || [],
        error: (err) => console.error(err)
      });
    } else {
      // this.loadMappedFundsDropdown(this.formModel.directorateId, 0);
    }
    // this.loadReceiptRecordsGrid(this.formModel.directorateId,0);
  }

  onInstituteSelectedChange() {
    this.mappedFundsList = [];
    this.formModel.budgetId = null;
    if (this.formModel.facilityId) {
      this.loadMappedFundsDropdown(this.formModel.directorateId, this.formModel.facilityId);
    }
  }

  loadMappedFundsDropdown(dirId: number, facId: number) {
    this.api.get(`GMFI/GetFundsToMap/${dirId}`).subscribe({
      next: (res:any) => {
        this.mappedFundsList = (res || []).filter((x: any) => x.Cnt === 1);
      },
      error: (err) => console.error(err)
    });
  }

  onFundHeadSelectedChange() {
 
  }

  // **NEW LOGIC: MHID Change hone par call hoga**
  onMainFundHeadSelectedChange() {
    // debugger;
    this.subHeadFormModel.SHID = null; 
    this.subheadfund = []; 
    if (!this.subHeadFormModel.MHID) return; 

    this.api.get(`GMFI/GetSubHeadById/${this.subHeadFormModel.MHID}`).subscribe({
      next: (res: any) => {
        this.subheadfund = Array.isArray(res) ? res : (res ? [res] : []);
        
       
        // this.verifyOpeningBalance();
      },
      error: (err: any) => console.error("SubHead fetch error", err)
    });
    //  this.verifyOpeningBalance();
  }

  // **NEW LOGIC: SHID Change hone par call hoga**
  // onSubHeadSelectedChange() {
  //   this.verifyOpeningBalance();
  // }
onBankAccountSelectedChange() {
    this.verifyOpeningBalance();
  }
  verifyOpeningBalance() {
    // Agar Opening Fund nahi hai toh check mat karo
    if (this.formModel.fundType !== 'A') return; 
    
    // Directorate validation
    if (!this.formModel.directorateId) {
        this.toastr.warning('Please select Directorate first!', 'Warning');
        this.subHeadFormModel.MHID = null;
        return;
    }

   
    if (!this.formModel.bankId) {
        this.toastr.warning('Please select Bank Account!', 'Warning');
        return;
    }
    if (!this.subHeadFormModel.MHID) return;

    const facId = this.formModel.facilityId ? this.formModel.facilityId : 0;
    const shidParam = this.subHeadFormModel.SHID ? this.subHeadFormModel.SHID : '';

    const url = `GMFI/VerifyFirstTimeOpeningBalanceByHead/${this.formModel.directorateId}?mhid=${this.subHeadFormModel.MHID}&bankId=${this.formModel.bankId}&shid=${shidParam}&facilityId=${facId}`;

    this.api.get(url).subscribe({
      next: (res:any) => {
        if (res.isAlreadyInitialized) {
          // console.log('Already Initialized:', res);
          this.formModel.isOp = true;
          
          this.toastr.warning('Opening balance is already added for this Head and Bank!', 'Warning');
          
          // Data pehle se hai toh selections clear kar dein
          this.subHeadFormModel.MHID = null; 
          this.subHeadFormModel.SHID = null; 
          this.subheadfund = []; 
        
        } else {
          // Data nahi hai toh aage badhne dein
          this.formModel.isOp = false;
          this.formModel.fundType = 'A';
          // this.onFundTypeChange('A'); // Agar aapne onFundTypeChange banaya hai toh pass karein
        }
      },
      error: (err) => console.error("Verify API Error: ", err)
    });
  }
  handleFileInputEvent(event: any) {
    const file = event.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        Swal.fire('Format Mismatch', 'Please upload PDF files only!', 'error');
        event.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const rawString = reader.result as string;
        this.formModel.fileBase64 = rawString.split(',')[1];
      };
    }
  }

// https://localhost:7036/api/GMFI/GetFundReceiptsGridSummary/5/2
loadReceiptRecordsGrid(dirId: number, id: number) {
  // debugger;

  this.api.get(`GMFI/GetFundReceiptsGridSummary/${dirId}/${id}`).subscribe({
    next: (res: any) => {
      this.dataSource.data = res || [];
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sort;
    },
    error: (err) => console.error(err)
  });
}
  // loadReceiptRecordsGrid(dirId: number) {
  //   debugger;
   
  //   this.api.get(`GMFI/GetFundReceiptsGridSummary/${dirId}`).subscribe({
  //     next: (res:any) => {
  //       this.dataSource.data = res || [];
  //       this.dataSource.paginator = this.paginator;
  //       this.dataSource.sort = this.sort;
  //     },
  //     error: (err) => console.error(err)
  //   });
  // }

    
  
  loadMainfund(id:any) {
    this.api.get(`GMFI/GetMainHeadById/${id}`).subscribe({
      next: (res: any) => this.Mainfundhead = res,
      error: (err) => console.error(err)
    });
  }

  // **SUBMIT LOGIC & VALIDATIONS**
  onSubmitFundReceipt(form: any) {
    // debugger
    // Received Fund ('Y') - Check > 01-04-2026
    if (this.formModel.fundType === 'Y') {
        if (form.invalid) {
            Swal.fire('Warning', 'Please fill all mandatory fields.', 'warning');
            return;
        }
        if (!this.formModel.receivedDate) {
            Swal.fire('Warning', 'Please select a fund date.', 'warning');
            return;
        }
        const parsedTargetDate = new Date(this.formModel.receivedDate);
        const baseDate = new Date('2026-04-01');
        
        if (parsedTargetDate <= baseDate) {
            Swal.fire('Warning', 'Received Fund date must be strictly greater than 01-04-2026.', 'warning');
            return;
        }
    } 
    // Opening Fund ('A') - Force Date Fix
    else if (this.formModel.fundType === 'A') {
        this.formModel.receivedDate = '2026-04-01'; 
    }

    this.spinner.show();
// API Payload
const payload: any = {
  Bgid: this.isEditMode ? this.editBgid : 0,

  BudgetId: this.formModel.budgetId
    ? Number(this.formModel.budgetId) : null,

  Amount: this.formModel.amount
    ? Number(this.formModel.amount) : null,

  ReceivedDate: this.formModel.receivedDate || null,

  DirectorateId: this.formModel.directorateId
    ? Number(this.formModel.directorateId) : null,

  FacilityId: this.formModel.facilityId
    ? Number(this.formModel.facilityId) : null,

  BankId: this.formModel.bankId
    ? Number(this.formModel.bankId) : null,

  Remarks: this.formModel.remarks || '',

  IsOp: this.formModel.fundType === 'A'
    ? 'Y'
    : (this.formModel.fundType === 'U' ? 'U' : 'N'),

  IsProvisional: null,
  FundType: this.formModel.fundType,
  FileBase64: this.formModel.fileBase64 || '',

  MHID: this.subHeadFormModel.MHID
    ? Number(this.subHeadFormModel.MHID) : null,

  SHID: this.subHeadFormModel.SHID
    ? Number(this.subHeadFormModel.SHID) : null,

  UTRNO: this.formModel.utrNo || ''
};

// Add या Update API
const apiUrl = this.isEditMode
  ? 'GMFI/UpdateOpeningBalanceRecord'
  : 'GMFI/SaveOpeningBalanceRecord';

this.api.post1(apiUrl, payload).subscribe({
  next: (res: any) => {
    this.spinner.hide();

    Swal.fire(
      this.isEditMode ? 'Updated!' : 'Saved!',
      res.message || (this.isEditMode
        ? 'Updated Successfully'
        : 'Saved Successfully'),
      'success'
    );

    this.isEditMode = false;
    this.editBgid = null;
    this.existingFilePath = '';

    this.onCancelClearForm(form);

    this.loadReceiptRecordsGrid(
      this.formModel.directorateId
        ? this.formModel.directorateId
        : 0,
      0
    );
  },
  error: (err: any) => {
    this.spinner.hide();

    Swal.fire(
      'Error',
      err.error?.message || 'Failed to save the record.',
      'error'
    );
  }
});
    // API Payload
    // const payload = {
    //   BudgetId: this.formModel.budgetId ? Number(this.formModel.budgetId) : null,
    //   Amount: this.formModel.amount ? Number(this.formModel.amount) : null,
    //   ReceivedDate: this.formModel.receivedDate || null,
    //   DirectorateId: this.formModel.directorateId ? Number(this.formModel.directorateId) : null,
    //   FacilityId: this.formModel.facilityId ? Number(this.formModel.facilityId) : null,
    //   BankId: this.formModel.bankId ? Number(this.formModel.bankId) : null, 
    //   Remarks: this.formModel.remarks || '',
    //   IsOp: this.formModel.fundType === 'A' ? 'Y' : (this.formModel.fundType === 'U' ? 'U' : 'N'),
    //   IsProvisional: null, 
    //   FundType: this.formModel.fundType, 
    //   FileBase64: this.formModel.fileBase64 || '',
    //   MHID: this.subHeadFormModel.MHID ? Number(this.subHeadFormModel.MHID) : null,
    //   SHID: this.subHeadFormModel.SHID ? Number(this.subHeadFormModel.SHID) : null,
    //   UTRNO: this.formModel.utrNo || '' 
    // };

    // this.api.post1('GMFI/SaveOpeningBalanceRecord', payload).subscribe({
    //   next: (res: any) => {
    //     this.spinner.hide();
    //     Swal.fire('Saved!', res.message || 'Saved Successfully', 'success');
    //     this.onCancelClearForm(form);
    //     this.loadReceiptRecordsGrid(this.formModel.directorateId ? this.formModel.directorateId : 0,0);
    //   },
    //   error: (err: any) => {
    //     this.spinner.hide();
    //     Swal.fire('Error', err.error?.message || 'Failed to save the record. Please try again.', 'error');
    //   }
    // });

    this.api.post1('GMFI/SaveOpeningBalanceRecord', payload).subscribe({
      next: (res: any) => {
        this.spinner.hide();
        Swal.fire('Saved!', res.message || 'Saved Successfully', 'success');
        this.onCancelClearForm(form);
        this.closeEntryForm();
        this.loadReceiptRecordsGrid(this.formModel.directorateId ? this.formModel.directorateId : 0, 0);
      },
      error: (err: any) => {
        this.spinner.hide();
        Swal.fire('Error', err.error?.message || 'Failed to save the record. Please try again.', 'error');
      }
    });
  }

  onExecuteActionLink(rowElement: any) {
    if (rowElement.Pentry === 'Provisional' && rowElement.ActualAmountReceived !== rowElement.Amount) {
      this.toastr.info(`Redirecting to dynamic allocations: BudgetDetailsProvisional for BGID: ${rowElement.Bgid}`);
      this.router.navigate(['/BudgetDetailsProvisional'], { queryParams: { BGID: rowElement.Bgid } });
    }
  }


  onCancelClearForm(form: any) {
    form.resetForm();
    this.formModel = { directorateId: null, facilityId: null, budgetId: null, bankId: null, isOp: false, fundType: 'A', amount: null, receivedDate: '', remarks: '', fileBase64: '', utrNo: '' };
    this.subHeadFormModel = { MHID: null, SHID: null, SubHead_Eng: '', SubHead_Hindi: '', IsActive: 'Active' };
    this.onFundTypeChange(); 
    this.isDateInputLocked = false;

     this.isEditMode = false;
  this.editBgid = null;
  this.existingFilePath = '';
  }

  applyTextFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }
  // onDownloadFileStream(bgid: number) {
  //   this.toastr.success(`Initiating document binary bundle stream download pipeline for identity ID: ${bgid}`);
  // }
onDownloadFileStream(filePath: string) {
    if (!filePath || filePath.trim() === '') {
      this.toastr.warning('Document not found for this record!', 'Warning');
      return;
    }

    // Fetched through the API (with the login token), so it works on any server — no hard-coded host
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


  amountInWords(value: number | string): string {
  if (value === null || value === undefined || value === '') {
    return '';
  }

  const amount = Number(value);

  if (!Number.isFinite(amount) || amount < 0) {
    return 'Please enter a valid amount';
  }

  if (amount > 999999999999) {
    return 'Amount is too large';
  }

  if (amount === 0) {
    return 'Zero Only';
  }

  const ones = [
    '', 'One', 'Two', 'Three', 'Four', 'Five',
    'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen',
    'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen',
    'Nineteen'
  ];

  const tens = [
    '', '', 'Twenty', 'Thirty', 'Forty',
    'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'
  ];

  const convert = (num: number): string => {
    if (num < 20) {
      return ones[num];
    }

    if (num < 100) {
      return tens[Math.floor(num / 10)] +
        (num % 10 ? ' ' + ones[num % 10] : '');
    }

    if (num < 1000) {
      return ones[Math.floor(num / 100)] + ' Hundred' +
        (num % 100 ? ' ' + convert(num % 100) : '');
    }

    return '';
  };

  const integerPart = Math.floor(amount);
  const paise = Math.round((amount - integerPart) * 100);

  const convertIndian = (num: number): string => {
    if (num === 0) return '';

    const parts: string[] = [];
    const groups = [
      { divisor: 10000000, name: 'Crore' },
      { divisor: 100000, name: 'Lakh' },
      { divisor: 1000, name: 'Thousand' }
    ];

    for (const group of groups) {
      const count = Math.floor(num / group.divisor);

      if (count > 0) {
        parts.push(convert(count) + ' ' + group.name);
        num %= group.divisor;
      }
    }

    if (num > 0) {
      parts.push(convert(num));
    }

    return parts.join(' ');
  };

  let result = convertIndian(integerPart) + ' Rupees';

  if (paise > 0) {
    result += ' and ' + convert(paise) + ' Paise';
  }

  return result + ' Only';
}


formatDateDDMMYYYY(dateValue: string | Date | null | undefined): string {
  if (!dateValue) {
    return '';
  }

  // Date-only string ko local date ke roop mein parse karein
  if (typeof dateValue === 'string') {
    const match = dateValue.match(/^(\d{4})-(\d{2})-(\d{2})$/);

    if (match) {
      return `${match[3]}-${match[2]}-${match[1]}`;
    }
  }

  const date = new Date(dateValue);

  if (isNaN(date.getTime())) {
    return '';
  }

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();

  return `${day}-${month}-${year}`;
}

editRecord(row: any) {
  debugger;

  this.isEditMode = true;
  this.editBgid = Number(row.Bgid);

  // RecType के अनुसार Fund Type
  let fundType = 'Y';

  if (row.RecType === 'Opening Balance') {
    fundType = 'A';
  }
  else if (row.RecType === 'Unidentified Fund') {
    fundType = 'U';
  }
  else if (row.RecType === 'Received from Directorate') {
    fundType = 'Y';
  }

  // Date DD-MM-YYYY से YYYY-MM-DD
  let receivedDate = '';

  if (row.RecDate) {
    const parts = row.RecDate.split('-');
    if (parts.length === 3) {
      receivedDate = `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
  }

  this.formModel = {
    ...this.formModel,
    fundType: fundType,
    budgetId: row.Budgetid || null,
    amount: row.Amount || null,
    receivedDate: receivedDate,
    remarks: row.Remarks || '',
    directorateId: row.DirectorateId || null,
    facilityId: row.FacilityId || null,
    bankId: row.BankId || null,
    utrNo: row.UTRNO || '',
    fileBase64: '',
    isOp: fundType === 'A'
  };

  this.subHeadFormModel = {
    MHID: row.MHID || null,     
    SHID: null,
    SubHead_Eng: '',
    SubHead_Hindi: '',
    IsActive: ''
  };

  this.existingFilePath = row.FilePath || '';

  // Main Head select होने के बाद Sub Head list load करें
  if (row.MHID) {
    this.onMainFundHeadSelectedChange();

    // यदि subheadfund API से asynchronously load होता है,
    // तो उसके response के बाद SHID set करें।
  }

  this.isDateInputLocked = fundType === 'A';

  // Form को ऊपर scroll करें
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

  // PDF Download Logic
  // onDownloadFileStream(filePath: string) {
  //   if (!filePath || filePath.trim() === '') {
  //     this.toastr.warning('Document not found for this record!', 'Warning');
  //     return;
  //   }

  //   // ध्यान दें: अगर आपकी C# API किसी दूसरे पोर्ट पर चल रही है (जैसे https://localhost:7036)
  //   // तो आपको यहाँ API का Base URL लगाना पड़ेगा। 
  //   // अगर FilePath में पहले से पूरा URL आ रहा है, तो सीधे window.open(filePath) कर सकते हैं।
    
  //   // उदाहरण (अपने API URL के हिसाब से बदलें):
  //   const apiBaseUrl = 'https://localhost:7036'; 
  //   const fullUrl = apiBaseUrl + filePath;

  //   // यह PDF को नए टैब में ओपन कर देगा
  //   window.open(fullUrl, '_blank');
  // }
}