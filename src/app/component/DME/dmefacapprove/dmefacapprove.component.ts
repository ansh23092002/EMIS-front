import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { ApiService } from 'src/app/service/api.service';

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

@Component({
  selector: 'app-dmefacapprove',
  standalone: true,
  imports: [CommonModule],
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
    this.route.queryParamMap.subscribe((params) => {
      const idParam = params.get('ICID');
      this.icid = idParam ? Number(idParam) : null;
      console.log('Received ICID:', this.icid);

      if (this.icid) {
        this.loadIndentApproveDetails(this.icid);
      }
    });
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

  onUpdationChange(value: 'Y' | 'N'): void {
  this.updationRequired = value;

  if (value === 'Y') {
    this.loadtable();
  }
}

loadtable(): void {
  console.log('loadtable() called for ICID:', this.icid);
  // Yahan apna table data load karne ka API/logic likhein
}

freezeAndSendToCGMSC(): void {
  console.log('Freez Indent & Send to CGMSC clicked', {
    icid: this.icid,
    updationRequired: this.updationRequired,
  });
}

}