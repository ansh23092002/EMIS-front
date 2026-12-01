import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ChangeDetectorRef, ViewChild ,ElementRef} from '@angular/core';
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
import { ApiService } from 'src/app/service/api.service';
import { CollapseModule } from 'src/app/collapse';
import { NgForm } from '@angular/forms';
import { HttpClient, HttpErrorResponse,HttpClientJsonpModule } from '@angular/common/http';
import { MatTableExporterModule } from 'mat-table-exporter';
import { MaterialModule } from 'src/app/material-module';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { ActivatedRoute, Router } from '@angular/router';
declare var bootstrap: any;
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MatOptionModule } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import Swal from 'sweetalert2'
import { firstValueFrom } from 'rxjs';
@Component({
  selector: 'app-main-fund-head-en',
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
    HttpClientJsonpModule
  ],
  templateUrl: './main-fund-head-en.component.html',
  styleUrl: './main-fund-head-en.component.css',
})
export class MainFundHeadEnComponent {
@ViewChild('closeModalBtn') closeModalBtn!: ElementRef;
@ViewChild('closeMainModalBtn') closeMainModalBtn!: ElementRef;
  // Selection dropdown matrices caches arrays
  directorateList: any[] = [];
  instituteList: any[] = [];
  mappedFundsList: any[] = [];
  bankAccountsList: any[] = [];


displayedColumns: string[] = ['expand', 'MHID', 'MainHead_Eng', 'CreatedDate', 'IsActive','editAction'];//'sno', 
displayedColumns1: string[] = ['expand', 'sno', 'MHID', 'MainHead_Eng', 'CreatedDate', 'IsActive','editAction'];
expandedElement: any | null = null;
 formModel:any = {
    MainHead_Eng: '',
    MainHead_Hindi: '',
    IsActive: 'Active' // Default Active
  };

  subHeadFormModel = {
    MHID: null, 
    SHID: null,           
    SubHead_Eng: '',
    SubHead_Hindi: '',
    IsActive: 'Active'
  };
id:any;
  dataSource = new MatTableDataSource<any>([]);
  @ViewChild('paginator') paginator!: MatPaginator;
  @ViewChild('sort') sort!: MatSort;



  isDateInputLocked: boolean = false;
constructor(
    private spinner: NgxSpinnerService,
    private api: ApiService,
    public toastr: ToastrService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private router: Router,private route: ActivatedRoute,private http: HttpClient
  ) {
    // this.dataSource = new MatTableDataSource<any>([]);
  }


  ngOnInit(): void {
    this.loadReceiptRecordsGrid(0); 
  }

  preventAction(event: any, actionName: string) {
    
    event.preventDefault(); 
    this.toastr.warning(`${actionName} is disabled for this field. Please type manually.`, 'Action Blocked');
}

toggleRow(element: any) {
  if (this.expandedElement === element) { 
    this.expandedElement = null;
    return;
  }


  this.expandedElement = element;


  if (!element.subHeads) {
    element.isLoadingSubHeads = true; 
    
   
    this.api.get(`GMFI/GetSubHeadById/${element.MHID}`).subscribe({ 
      next: (res: any) => {
       
        element.subHeads = (Array.isArray(res) ? res : [res]).sort((a: any, b: any) => Number(a.SHID) - Number(b.SHID));
        element.isLoadingSubHeads = false;
      },
      error: (err: any) => {
        console.error("SubHead fetch error", err);
        element.subHeads = []; // Error aane par empty array
        element.isLoadingSubHeads = false;
      }
    });     
  }
}

onSaveMainHead(form: any) {
    if (form.invalid) return;

    // Condition: Agar MHID hai matlab Update (PUT) karna hai, nahi toh Save (POST) karna hai
    if (this.formModel.MHID) {
      // --- UPDATE (PUT) API CALL ---
      this.api.put('GMFI/UpdateMainHead', this.formModel).subscribe({
        next: (res: any) => {
          this.toastr.success('Main Head Updated Successfully');
          console.log(res);
          this.resetForm(form); // Form reset aur MHID clear karne ke liye
          this.closeMainModalBtn?.nativeElement.click();
          this.loadReceiptRecordsGrid(0); // Grid reload
        },
        error: (err) => {
          console.error("Update error:", err);
          this.toastr.error(err.error?.message || 'Failed to update Main Head.');
        }
      });
    } else {
      // --- SAVE / INSERT (POST) API CALL ---
      this.api.post('GMFI/SaveMainHead', this.formModel).subscribe({
        next: (res: any) => {
          this.toastr.success('Main Head Saved Successfully');
          console.log(res);
          this.resetForm(form);
          this.closeMainModalBtn?.nativeElement.click();
          this.loadReceiptRecordsGrid(0); // Grid reload
        },
        
        error: (err) => {
          console.error("Save error:", err);
          this.toastr.error(err.error?.message || 'Failed to save Main Head.');
        }
      });
    }
  }

  // Reset form function (MHID ko null karne ke liye taaki dobara Save mode aa jaye)
  resetForm(form: any) {
    form.resetForm({ IsActive: 'Active' });
    this.formModel = {
      MHID: null,
      MainHead_Eng: '',
      MainHead_Hindi: '',
      IsActive: 'Active'
    };
  }
  // onSaveMainHead(form: any) {
  //   if (form.invalid) return;

  //   this.api.post('GMFI/SaveMainHead', this.formModel).subscribe({
  //     next: (res: any) => {
  //            this.toastr.success(`Main Head Saved Successfully`);

  //        console.log(res);
  //        form.resetForm({ IsActive: 'Active' }); 
  //          this.loadReceiptRecordsGrid(0); 
  //     },
  //     error: (err) => {
  //        console.error(err);
  //     }
  //   });
  // }


  onSaveSubHead1(form: any) {
    if (form.invalid) {
      return;
    }

    // API Call for Saving SubHead
    this.api.post('GMFI/SaveSubHead', this.subHeadFormModel).subscribe({
      next: (res: any) => {
        console.log("SubHead Saved Successfully:", res);

        // SweetAlert success message
        Swal.fire({
          title: 'Success!',
          text: 'Sub Head saved successfully.',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false
        });

        // Form reset karna aur IsActive ko default 'Active' set karna
        form.resetForm({ IsActive: 'Active' });
        this.loadReceiptRecordsGrid(0); 
        // Modal ko close karna
        this.closeModalBtn.nativeElement.click();

        // Optional: Yahan apna Grid dobara load karwa sakte hain jisme SubHeads dikhte hain
        // this.loadSubHeadGrid();
      },
      error: (err: any) => {
        console.error("Error saving SubHead:", err);
        Swal.fire({
          title: 'Error!',
          text: err.error?.message || 'Failed to save Sub Head. Please try again.',
          icon: 'error'
        });
      }
    });
  }

onEnglishChange(text: string) {
    if (!text || text.trim() === '') {
      this.formModel.MainHead_Hindi = '';
      return;
    }

    const words = text.split(' ');
    const acronymMap: { [key: string]: string } = {
      'a': 'ए', 'b': 'बी', 'c': 'सी', 'd': 'डी', 'e': 'ई', 'f': 'एफ', 'g': 'जी',
      'h': 'एच', 'i': 'आई', 'j': 'जे', 'k': 'के', 'l': 'एल', 'm': 'एम', 'n': 'एन',
      'o': 'ओ', 'p': 'पी', 'q': 'क्यू', 'r': 'आर', 's': 'एस', 't': 'टी', 'u': 'यू',
      'v': 'वी', 'w': 'डब्ल्यू', 'x': 'एक्स', 'y': 'वाई', 'z': 'ज़'
    };

  
    const processedWordsPromises = words.map(async (word) => {
      if (!word) return '';

     
      if (word === word.toUpperCase() && /^[A-Z0-9]+$/.test(word)) {
        let spelled = '';
        for (let char of word.toLowerCase()) {
          spelled += acronymMap[char] || char;
        }
        return spelled;
      }

     
      try {
        const res: any = await this.api.get(`GMFI/Transliterate?text=${encodeURIComponent(word)}`).toPromise();
        if (res && res[0] === 'SUCCESS' && res[1] && res[1][0] && res[1][0][1]) {
          return res[1][0][1][0]; 
        }
      } catch (err) {
        console.error('Transliteration error for word:', word, err);
      }

      return word; 
    });

    
    Promise.all(processedWordsPromises).then((translatedWords) => {
      this.formModel.MainHead_Hindi = translatedWords.join(' ');
    });
  }

  onSubHeadEnglishChange(text: string) {
    if (!text || text.trim() === '') {
      this.subHeadFormModel.SubHead_Hindi = '';
      return;
    }

    const words = text.split(' ');
    const acronymMap: { [key: string]: string } = {
      'a': 'ए', 'b': 'बी', 'c': 'सी', 'd': 'डी', 'e': 'ई', 'f': 'एफ', 'g': 'जी',
      'h': 'एच', 'i': 'आई', 'j': 'जे', 'k': 'के', 'l': 'एल', 'm': 'एम', 'n': 'एन',
      'o': 'ओ', 'p': 'पी', 'q': 'क्यू', 'r': 'आर', 's': 'एस', 't': 'टी', 'u': 'यू',
      'v': 'वी', 'w': 'डब्ल्यू', 'x': 'एक्स', 'y': 'वाई', 'z': 'ज़'
    };

    const processedWordsPromises = words.map(async (word) => {
      if (!word) return '';

      // Agar pure uppercase acronym hai
      if (word === word.toUpperCase() && /^[A-Z0-9]+$/.test(word)) {
        let spelled = '';
        for (let char of word.toLowerCase()) {
          spelled += acronymMap[char] || char;
        }
        return spelled;
      }

      // Backend API call for normal words
      try {
        const res: any = await this.api.get(`GMFI/Transliterate?text=${encodeURIComponent(word)}`).toPromise();
        if (res && res[0] === 'SUCCESS' && res[1] && res[1][0] && res[1][0][1]) {
          return res[1][0][1][0]; 
        }
      } catch (err) {
        console.error('Transliteration error for word:', word, err);
      }

      return word; 
    });

    Promise.all(processedWordsPromises).then((translatedWords) => {
      this.subHeadFormModel.SubHead_Hindi = translatedWords.join(' ');
    });
  }
 


 
  // Captures and serializes File Upload Selection Object cleanly to Base64 String format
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
        this.formModel.fileBase64 = rawString.split(',')[1]; // Extracts core data string segment safely
      };
    }
  }

  // https://localhost:7036/api/GMFI/GetMainHeadById/2
  loadReceiptRecordsGridEdit(id:any) {
    this.api.get(`GMFI/GetMainHeadById/${id}`).subscribe({
      next: (res: any) => {
   
        this.dataSource.data = Array.isArray(res) ? res : (res ? [res] : []);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
      },
      error: (err) => {
        console.error("Error fetching records:", err);
        this.dataSource.data = [];
      }
    });
  }

  loadReceiptRecordsGrid(id:any) {
    this.api.get(`GMFI/GetMainHeadById/${id}`).subscribe({
      next: (res: any) => {
        const rows = Array.isArray(res) ? res : (res ? [res] : []);
        // Show heads in order 1, 2, 3… (oldest first)
        this.dataSource.data = [...rows].sort((a: any, b: any) => Number(a.MHID) - Number(b.MHID));
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
      },
      error: (err) => {
        console.error("Error fetching records:", err);
        this.dataSource.data = [];
      }
    });
  }
// loadReceiptRecordsGrid() {
//   this.api.get(`GMFI/GetMainHeads`).subscribe({
//     next: (res: any) => {
//       this.dataSource.data = res || [];
//       this.dataSource.paginator = this.paginator;
//       this.dataSource.sort = this.sort;
//     },
//     error: (err) => console.error(err)
//   });
// }



  onDownloadFileStream(bgid: number) {
    this.toastr.success(`Initiating document binary bundle stream download pipeline for identity ID: ${bgid}`);
  }


  applyTextFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  editRecord(element: any) {
    // API se direct data fetch karke form model me bind karna
    this.api.get(`GMFI/GetMainHeadById/${element.MHID}`).subscribe({
      next: (res: any) => {
        if (res) {
          this.formModel = {
            MHID: res.MHID,
            MainHead_Eng: res.MainHead_Eng,
            MainHead_Hindi: res.MainHead_Hindi,
            IsActive: res.IsActive
          };
          const modalElement = document.getElementById('mainHeadModal');
          if (modalElement) {
            bootstrap.Modal.getOrCreateInstance(modalElement).show();
          }
        }
      },
      error: (err) => {
        console.error("Error fetching record for edit:", err);
      }
    });
  }


// 1. Edit Button Click par API call karke data form me fill karna aur modal open karna
  editSubHeadRecord(sub: any) {
    this.api.get(`GMFI/GetSubHeadByIdShid/${sub.SHID}`).subscribe({
      next: (res: any) => {
        if (res) {
          // SubHeadFormModel mein data assign karna
          this.subHeadFormModel = {
            SHID: res.SHID, // Make sure subHeadFormModel mein SHID property ho
            MHID: res.MHID,
            SubHead_Eng: res.SubHead_Eng,
            SubHead_Hindi: res.SubHead_Hindi,
            IsActive: res.IsActive
          };

          // Bootstrap Modal ko programmatically open karna
          const modalElement = document.getElementById('subHeadModal');
          if (modalElement) {
            const modal = new bootstrap.Modal(modalElement);
            modal.show();
          }
        }
      },
      error: (err) => {
        console.error("Error fetching SubHead for edit:", err);
        this.toastr.error('Failed to fetch Sub Head details.');
      }
    });
  }

  // 2. Save / Update SubHead Function (POST vs PUT check)
  onSaveSubHead(form: any) {
    // debugger;
    if (form.invalid) return;

    // Agar SHID maujood hai toh PUT (Update) chalega, nahi toh POST (Save) chalega
    if (this.subHeadFormModel.SHID) {
      // --- UPDATE (PUT) API CALL ---
      this.api.put(`GMFI/UpdateSubHead/${this.subHeadFormModel.SHID}`, this.subHeadFormModel).subscribe({
        next: (res: any) => {
          this.toastr.success('Sub Head Updated Successfully');
          console.log(res);
          form.resetForm({ IsActive: 'Active' });
          this.loadReceiptRecordsGrid(0); // Grid reload
          
          // Modal close karna
          if (this.closeModalBtn && this.closeModalBtn.nativeElement) {
            this.closeModalBtn.nativeElement.click();
          }
        },
        error: (err) => {
          console.error("Update SubHead error:", err);
          this.toastr.error(err.error?.message || 'Failed to update Sub Head.');
        }
      });
    } else {
      // --- SAVE / INSERT (POST) API CALL ---
      this.api.post('GMFI/SaveSubHead', this.subHeadFormModel).subscribe({
        next: (res: any) => {
          this.toastr.success('Sub Head Saved Successfully');
          console.log(res);
          form.resetForm({ IsActive: 'Active' });
          this.loadReceiptRecordsGrid(0); // Grid reload
          
          if (this.closeModalBtn && this.closeModalBtn.nativeElement) {
            this.closeModalBtn.nativeElement.click();
          }
        },
        error: (err) => {
          console.error("Save SubHead error:", err);
          this.toastr.error(err.error?.message || 'Failed to save Sub Head.');
        }
      });
    }
  }

  resetSubHeadForm(form: any) {
    form.resetForm({ IsActive: 'Active' });
    this.subHeadFormModel = {
      SHID: null,
      MHID: null,
      SubHead_Eng: '',
      SubHead_Hindi: '',
      IsActive: 'Active'
    };
  }

}