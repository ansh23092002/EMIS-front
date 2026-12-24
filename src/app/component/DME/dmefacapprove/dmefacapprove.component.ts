import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { ApiService } from 'src/app/service/api.service';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DateInputDirective } from '../../../directives/date-input.directive';
export interface IndentFacilityDetail {
  UserId: number | null;
  UserName: string | null;
  DirectorateId: number | null;
  Year: string | null;
  FinancialYearId: number | null;
  IndentNo: string | null;
  ConsolidatedDate: string | null;
  Status: string | null;
  BudgetName: string | null;
  DispatchNo: string | null;
  ASLetterNo: string | null;
  ASDate: string | null;
}
export interface EquipmentDropdownItem {
  ItemId: number;
  ItemName: string;
}
export interface SavedIndentItem {
  IndentItemId: number;
  LocationId: number;
  LocationName: string;
  CurrentStock: number;
  Pipeline: number;
  ItemId: number;
  ItemName: string;
  IndentQuantity: number;
  EstimatedCost: number;
  Value: number;
  ItemCodeAsPerTender: string;
  Remarks: string;
  RCStatus: string;
  FacilityId: number;
  FinalQty: number;
  FilePath: string | null;
}
@Component({
  selector: 'app-dmefacapprove',
  standalone: true,
  imports: [DateInputDirective, CommonModule,FormsModule,MatTableModule,MatSortModule,
    MatPaginatorModule,],
  templateUrl: './dmefacapprove.component.html',
  styleUrl: './dmefacapprove.component.css',
})
export class DMEFACAPPROVEComponent implements OnInit {
  icid: number | null = null;
  indentFacility: IndentFacilityDetail | null = null;
  indentNumberDisplay = '';
  indentDateDisplay = '';
  indentFromDisplay = '';
updationRequired: 'Y' | 'N' = 'N';

equipmentList: EquipmentDropdownItem[] = [
  { ItemId: 0, ItemName: 'Select All Indented Item' }
];
selectedEquipmentId = 0;
@ViewChild(MatSort) sort!: MatSort;
@ViewChild(MatPaginator) paginator!: MatPaginator;
  savedIndentDataSource = new MatTableDataSource<SavedIndentItem>([]);
savedIndentDisplayedColumns: string[] = [
  'sno',
  'LocationName',
  'ItemCodeAsPerTender',
  'ItemName',
  'CurrentStock',
  'Pipeline',
  'IndentQuantity',
  'FinalQty',
  'EstimatedCost',
  'Value',
  'RCStatus',
  'Remarks','Action'
  // 'FilePath',
];
isSendingOtp = false;
otpSent = false;
otpTimerSeconds = 0;
private otpTimerId: ReturnType<typeof setInterval> | null = null;
isFreezeModalOpen = false;

freezeForm = {
  mobileNo: '',
  email: 'cgdme@rediffmail.com',
  otp: '',
  dispatchNo: '',
  dispatchDate: '',
  letterFile: null as File | null,
  letterFileName: ''
};
sentOtpCode = '';
  constructor(
    private spinner: NgxSpinnerService,
    private api: ApiService,
    public toastr: ToastrService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private route: ActivatedRoute,private http: HttpClient
  ) {
  
  }

  ngOnInit(): void {
this.route.queryParamMap.subscribe((params) => {
    const idParam = params.get('ICID');
    this.icid = idParam ? Number(idParam) : null;
    console.log('Received ICID:', this.icid);

    if (this.icid) {
      this.loadIndentApproveDetails(this.icid);
      this.loadEquipmentDropdown(this.icid);
      this.loadtable();
    }
  });


  
  }
  ngAfterViewInit(): void {
  this.savedIndentDataSource.sort = this.sort;
  this.savedIndentDataSource.paginator = this.paginator;
}

loadtable(): void {
  if (!this.icid) {
    this.toastr.warning('Invalid Indent ID');
    return;
  }

  const equipId = Number(this.selectedEquipmentId || 0);
  const endpoint =
    equipId > 0
      ? `DMEIndent/GetSavedIndentItems/${this.icid}?itemId=${equipId}`
      : `DMEIndent/GetSavedIndentItems/${this.icid}`;

  this.spinner.show();
  this.api.get(endpoint).subscribe({
    next: (res: any) => {
      const rows: SavedIndentItem[] = Array.isArray(res) ? res : [];
      this.savedIndentDataSource.data = rows;

      if (this.paginator) {
        this.savedIndentDataSource.paginator = this.paginator;
        this.paginator.firstPage();
      }
      if (this.sort) {
        this.savedIndentDataSource.sort = this.sort;
      }

      this.cdr.detectChanges();
      this.spinner.hide();
    },
    error: (err: any) => {
      this.spinner.hide();
      console.error('Error loading saved indent items:', err);
      this.toastr.error('Failed to load indent items');
    },
  });
}

applySavedIndentFilter(event: Event): void {
  const filterValue = (event.target as HTMLInputElement).value ?? '';
  this.savedIndentDataSource.filter = filterValue.trim().toLowerCase();

  if (this.savedIndentDataSource.paginator) {
    this.savedIndentDataSource.paginator.firstPage();
  }
}

onViewSpecFile(row: SavedIndentItem): void {
  if (!row.FilePath) {
    return;
  }
  console.log('Specification file path:', row.FilePath);
}

  loadEquipmentDropdown(indentId: number): void {
  if (!indentId) {
    return;
  }

  this.api.get(`DMEIndent/GetIndentedEquipments/${indentId}`).subscribe({
    next: (res: any) => {
      const items: EquipmentDropdownItem[] = Array.isArray(res) ? res : [];
      this.equipmentList = items.length > 0
        ? items
        : [{ ItemId: 0, ItemName: 'Select All Indented Item' }];
      this.selectedEquipmentId = 0;
      this.cdr.detectChanges();
    },
    error: (err: any) => {
      console.error('Error loading equipment dropdown:', err);
      this.toastr.error('Failed to load indented items');
    },
  });
}

onEquipmentChange(): void {
  console.log('Selected ItemId:', this.selectedEquipmentId);
  if (this.updationRequired === 'Y') {
    // this.loadtable();
  }
}

  loadIndentApproveDetails(icid: number): void {
    if (!icid) {
      this.toastr.warning('Invalid Indent ID');
      return;
    }

    this.spinner.show();
    this.api.get(`DMEIndent/GetIndentFacilityById/${icid}`).subscribe({
      next: (res: any) => {
        const data: IndentFacilityDetail | null = Array.isArray(res) ? (res[0] ?? null) : (res ?? null);
        this.indentFacility = data;
        this.indentNumberDisplay = data?.IndentNo || data?.DispatchNo || '';
        this.indentDateDisplay = data?.ConsolidatedDate || '';
        this.indentFromDisplay = data?.UserName || '';
        this.cdr.detectChanges();
        this.spinner.hide();
      },
      error: (err: any) => {
        this.spinner.hide();
        console.error('Error loading indent facility details:', err);
        this.toastr.error('Failed to load indent facility details');
      },
    });
  }

//   onUpdationChange(value: 'Y' | 'N'): void {
//   this.updationRequired = value;

//   if (value === 'Y') {
//     this.loadtable();
//   }
// }
onUpdationChange(value: 'Y' | 'N'): void {
  this.updationRequired = value;

  if (value === 'Y') {
    this.loadtable();
  }
}
goBack(): void {
  this.router.navigate(['/ConsolidatedIndentDMEApp']);
}

onSaveRowQty(row: SavedIndentItem): void {
  if (this.updationRequired !== 'Y' || !this.icid) {
    return;
  }

  const updatedQty = Number(row.FinalQty);
  if (Number.isNaN(updatedQty) || updatedQty <= 0) {
    this.toastr.warning('Indent QTY Should be Greater than One');
    return;
  }

  const payload = {
    IndentId: this.icid,
    IndentItemId: row.IndentItemId,
    DirApproveQty: updatedQty,
  };

  this.spinner.show();
  this.api.post('DMEIndent/UpdateDirApproveQty', payload).subscribe({
    next: (res: any) => {
      this.spinner.hide();
      this.toastr.success(res?.message || 'Saved Successfully for above Consinee');
      this.loadtable();
    },
    error: (err: any) => {
      this.spinner.hide();
      console.error('Error updating Dir Approve Qty:', err);
      this.toastr.error(err?.error?.message || 'Failed to save quantity');
    },
  });
}
// loadtable(): void {
//   console.log('loadtable() called for ICID:', this.icid);
//   // Yahan apna table data load karne ka API/logic likhein
// }
freezeAndSendToCGMSC(): void {
  if (!this.icid) {
    this.toastr.warning('Invalid Indent ID');
    return;
  }

  this.otpSent = false;
  this.freezeForm.otp = '';
  this.clearOtpTimer();
  this.isFreezeModalOpen = true;
  this.cdr.detectChanges();
}
closeFreezeModal(): void {
  this.isFreezeModalOpen = false;
  this.clearOtpTimer();
  this.cdr.detectChanges();
}

ngOnDestroy(): void {
  this.clearOtpTimer();
}
private startOtpCountdown(seconds = 60): void {
  this.clearOtpTimer();
  this.otpTimerSeconds = seconds;

  this.otpTimerId = setInterval(() => {
    if (this.otpTimerSeconds > 1) {
      this.otpTimerSeconds -= 1;
      this.cdr.detectChanges();
    } else {
      this.clearOtpTimer();
      this.cdr.detectChanges();
    }
  }, 1000);
}

private clearOtpTimer(): void {
  if (this.otpTimerId !== null) {
    clearInterval(this.otpTimerId);
    this.otpTimerId = null;
  }
  this.otpTimerSeconds = 0;
}


onSentOtp(): void {
  if (this.isSendingOtp || this.otpTimerSeconds > 0 || !this.icid) {
    return;
  }

  const mobile = this.freezeForm.mobileNo.trim();
  if (!mobile) {
    this.toastr.warning('Please enter Mobile No');
    return;
  }

  const generatedOtp = Math.floor(1000 + Math.random() * 9000).toString();
  this.sentOtpCode = generatedOtp;

  const smsUrl = 'https://dpdmis.in/SMSASP/api/SmsTest/Send';
  const payload = {
    mobileNo: mobile,
    message: `OTP for Login on EMIS is ${generatedOtp}`,
    templateId: '1407162263151118865',
    smsServiceType: 'otpmsg',
  };

  this.isSendingOtp = true;
  this.spinner.show();

  this.http.post(smsUrl, payload).subscribe({
    next: (res: any) => {
      this.isSendingOtp = false;
      this.spinner.hide();
      this.otpSent = true;
      this.toastr.success(res?.message || 'OTP sent successfully');
      this.startOtpCountdown(60);
      this.cdr.detectChanges();
    },
    error: (err: any) => {
      this.isSendingOtp = false;
      this.spinner.hide();
      this.sentOtpCode = '';
      console.error('Error sending OTP:', err);
      this.toastr.error(err?.error?.message || 'Failed to send OTP');
      this.cdr.detectChanges();
    },
  });
}
// onSentOtp(): void {
//   // debugger;
//   if (this.isSendingOtp || this.otpTimerSeconds > 0 || !this.icid) {
//     return;
//   }

//   const mobile = this.freezeForm.mobileNo.trim();
//   const email = this.freezeForm.email.trim();

//   if (!mobile && !email) {
//     this.toastr.warning('Please enter Mobile No or Email');
//     return;
//   }

//   const userId = this.indentFacility?.UserId ?? 0;
//   const payload = {
//     UserId: userId,
//     Mobile: mobile,
//     Email: email || 'string',
//   };

//   this.isSendingOtp = true;
//   this.spinner.show();

//   this.api.post(`DMEOrder/facility-indents/${this.icid}/send-otp`, payload).subscribe({
//     next: (res: any) => {
//       this.isSendingOtp = false;
//       this.spinner.hide();
//       this.otpSent = true;
//       this.toastr.success(res?.message || 'OTP sent successfully');
//       this.startOtpCountdown(60);
//       this.cdr.detectChanges();
//     },
//     error: (err: any) => {
//       this.isSendingOtp = false;
//       this.spinner.hide();
//       console.error('Error sending OTP:', err);
//       this.toastr.error(err?.error?.message || 'Failed to send OTP');
//       this.cdr.detectChanges();
//     },
//   });
// }
// freezeAndSendToCGMSC(): void {
//   if (!this.icid) {
//     this.toastr.warning('Invalid Indent ID');
//     return;
//   }

//   this.otpSent = false;
//   this.freezeForm.otp = '';
//   this.isFreezeModalOpen = true;
//   this.cdr.detectChanges();
// }



// onSentOtp(): void {
//   if (!this.freezeForm.mobileNo.trim() && !this.freezeForm.email.trim()) {
//     this.toastr.warning('Please enter Mobile No or Email');
//     return;
//   }

//   this.otpSent = true;
//   this.toastr.info('OTP sent successfully');
//   this.cdr.detectChanges();
// }

onLetterFileSelected(event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files && input.files.length > 0 ? input.files[0] : null;
  this.freezeForm.letterFile = file;
  this.freezeForm.letterFileName = file ? file.name : '';
}
onForwardToCGMSC(): void {
  if (!this.icid) {
    this.toastr.warning('Invalid Indent ID');
    return;
  }

  if (!this.freezeForm.mobileNo.trim()) {
    this.toastr.warning('Please enter Mobile No');
    return;
  }

  if (!this.freezeForm.dispatchNo.trim()) {
    this.toastr.warning('Please enter Dispatch No');
    return;
  }

  if (!this.freezeForm.dispatchDate) {
    this.toastr.warning('Please select Dispatch Date');
    return;
  }

  if (!this.freezeForm.letterFile) {
    this.toastr.warning('Please Select Document to Upload.');
    return;
  }

  const formData = new FormData();
  formData.append('IndentId', String(this.icid));
  formData.append('Otp', this.freezeForm.otp.trim());
  formData.append('DispatchNo', this.freezeForm.dispatchNo.trim());
  formData.append('DispatchDate', this.freezeForm.dispatchDate);
  formData.append('ApprovedBy', String(this.indentFacility?.UserId ?? 0));
  formData.append('LetterFile', this.freezeForm.letterFile, this.freezeForm.letterFileName);

  this.spinner.show();
  this.api.post('DMEIndent/FreezeAndSendToCGMSC', formData).subscribe({
    next: (res: any) => {
      this.spinner.hide();
      this.toastr.success(res?.message || 'Uploaded Successfully.');
      this.closeFreezeModal();

      if (res?.directorateId === 12) {
        this.router.navigate(['/ConsolidatedIndentDMEApp']);
      } else if (res?.directorateId === 11) {
        this.router.navigate(['/ConsolidatedIndentAyushApp']);
      }
    },
    error: (err: any) => {
      this.spinner.hide();
      console.error('Error freezing and sending indent to CGMSC:', err);
      this.toastr.error(err?.error?.message || 'Somthing Wrong in Uploading');
    },
  });
}
// onForwardToCGMSC(): void {
//   // debugger;
//   if (!this.icid) {
//     this.toastr.warning('Invalid Indent ID');
//     return;
//   }

//   if (!this.freezeForm.mobileNo.trim()) {
//     this.toastr.warning('Please enter Mobile No');
//     return;
//   }

//   if (!this.otpSent) {
//     this.toastr.warning('Please click to send OTP first');
//     return;
//   }


//   if (!this.freezeForm.otp.trim()) {
//     this.toastr.warning('Please Submit 4 digit OTP sent on your mobile/email ');
//     return;
//   }
//   if (!this.sentOtpCode || this.freezeForm.otp.trim() !== this.sentOtpCode) {
//   this.toastr.warning('The OTP Entered is incorrect.');
//   return;
// }
//   if (!this.freezeForm.dispatchNo.trim()) {
//     this.toastr.warning('Please enter Dispatch No');
//     return;
//   }

//   if (!this.freezeForm.dispatchDate) {
//     this.toastr.warning('Please select Dispatch Date');
//     return;
//   }

//   if (!this.freezeForm.letterFile) {
//     this.toastr.warning('Please Select Document to Upload.');
//     return;
//   }

//   const formData = new FormData();
//   formData.append('IndentId', String(this.icid));
//   formData.append('Otp', this.freezeForm.otp.trim());
//   formData.append('DispatchNo', this.freezeForm.dispatchNo.trim());
//   formData.append('DispatchDate', this.freezeForm.dispatchDate);
//   formData.append('ApprovedBy', String(this.indentFacility?.UserId ?? 0));
//   formData.append('LetterFile', this.freezeForm.letterFile, this.freezeForm.letterFileName);

//   this.spinner.show();
//   this.api.post('DMEIndent/FreezeAndSendToCGMSC', formData).subscribe({
//     next: (res: any) => {
//       this.spinner.hide();
//       this.toastr.success(res?.message || 'Uploaded Successfully.');
//       this.closeFreezeModal();

//       if (res?.directorateId === 12) {
//         this.router.navigate(['/ConsolidatedIndentDMEApp']);
//       } else if (res?.directorateId === 11) {
//         this.router.navigate(['/ConsolidatedIndentAyushApp']);
//       }
//     },
//     error: (err: any) => {
//       this.spinner.hide();
//       console.error('Error freezing and sending indent to CGMSC:', err);
//       this.toastr.error(err?.error?.message || 'Somthing Wrong in Uploading');
//     },
//   });
// }

}