import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { MatPaginatorModule } from '@angular/material/paginator';
import { ToastrService } from 'ngx-toastr';
import { ListPager } from 'src/app/helper/list-pager';
import { ItemMasterGridDto, ItemMasterOptionDto } from 'src/app/Model/models';
import { MasterApiService } from 'src/app/service/master-api.service';

/** Same limit as the API's item-spec-upload (2 MB PDF). */
const MAX_SPEC_BYTES = 2_000_000;

/**
 * Directorate of Medical Education → Masters → Item Master: its own items (masitems.DME_ITEM = 'Y'), kept apart
 * from EEL and other items. "+ Add Item" popup uses the legacy ItemsBME.aspx equipment form plus an optional
 * specification PDF (saved through item-spec-upload → masitems_upload).
 */
@Component({
  selector: 'app-item-master',
  standalone: true,
  imports: [CommonModule, FormsModule, MatPaginatorModule],
  templateUrl: './item-master.component.html',
  styleUrls: ['../../../Suppliers/supplier-po-pages.shared.css'],
})
export class ItemMasterComponent implements OnInit {
  readonly pager = new ListPager();

  itemTypes: ItemMasterOptionDto[] = [];
  items: ItemMasterGridDto[] = [];

  itemTypeFilter = 0;
  search = '';
  loading = false;

  showForm = false;
  saving = false;
  specFile: File | null = null;
  form = this.emptyForm();

  readonly flagOptions: { key: 'Warranty' | 'AMC' | 'PrevMaint' | 'Installation'; label: string }[] = [
    { key: 'Warranty', label: 'Warranty' },
    { key: 'AMC', label: 'AMC' },
    { key: 'PrevMaint', label: 'Prev. Maintenance' },
    { key: 'Installation', label: 'Installation' },
  ];

  constructor(
    private readonly api: MasterApiService,
    private readonly toastr: ToastrService,
  ) {}

  /** Same fields as legacy ItemsBME.aspx equipment form; Yes/No radios use 't' / 'f'. */
  private emptyForm() {
    return {
      ItemCode: '',
      ItemName: '',
      CategoryId: 0,
      Price: null as number | null,
      PreventivePeriod: null as number | null,
      Warranty: 'f',
      AMC: 'f',
      PrevMaint: 'f',
      Installation: 'f',
    };
  }

  ngOnInit(): void {
    this.api.getItemMasterTypes().subscribe({
      next: (res) => (this.itemTypes = res || []),
      error: () => this.toastr.error('Could not load Item Types.'),
    });
    this.load();
  }

  load(): void {
    this.loading = true;
    this.api.getItemMasterGrid(this.itemTypeFilter, this.search).subscribe({
      next: (res) => {
        this.items = res || [];
        this.pager.reset();
        this.loading = false;
      },
      error: () => {
        this.items = [];
        this.loading = false;
        this.toastr.error('Could not load items.');
      },
    });
  }

  clear(): void {
    this.itemTypeFilter = 0;
    this.search = '';
    this.load();
  }

  openForm(): void {
    this.form = { ...this.emptyForm(), CategoryId: this.itemTypeFilter || 0 };
    this.specFile = null;
    this.showForm = true;
  }

  closeForm(): void {
    if (!this.saving) this.showForm = false;
  }

  onSpecFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    if (file && (!file.name.toLowerCase().endsWith('.pdf') || file.size > MAX_SPEC_BYTES)) {
      this.toastr.warning('Specification must be a PDF up to 2 MB.');
      input.value = '';
      this.specFile = null;
      return;
    }
    this.specFile = file;
  }

  save(f: NgForm): void {
    if (f.invalid || !this.form.CategoryId) {
      f.control.markAllAsTouched();
      this.toastr.warning('Please fill all required fields.');
      return;
    }
    this.saving = true;
    this.api.addItemMasterItem({ ...this.form, CategoryId: Number(this.form.CategoryId) }).subscribe({
      next: (res) => {
        if (!this.specFile) {
          this.finishSave(res?.message || 'Item added.');
          return;
        }
        // Item is saved first; the PDF needs its new item_id (Specification/<itemId>.pdf + masitems_upload row).
        this.api.uploadItemSpec(res.itemId, this.specFile).subscribe({
          next: () => this.finishSave(`${res.message} Specification uploaded.`),
          error: (err) => {
            this.finishSave(res?.message || 'Item added.');
            this.toastr.error(err?.error?.message || 'Specification upload failed.', 'Item saved, PDF not uploaded');
          },
        });
      },
      error: (err) => {
        this.saving = false;
        this.toastr.error(err?.error?.message || 'Could not save item.');
      },
    });
  }

  private finishSave(message: string): void {
    this.saving = false;
    this.showForm = false;
    this.toastr.success(message);
    this.load();
  }
}
