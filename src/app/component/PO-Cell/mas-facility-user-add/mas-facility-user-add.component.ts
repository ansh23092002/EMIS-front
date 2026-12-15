import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { NgSelectModule } from '@ng-select/ng-select';
import { ToastrService } from 'ngx-toastr';
import { DHSFacilityGridDto, DistrictDto } from 'src/app/Model/models';
import { MasterApiService } from 'src/app/service/master-api.service';

export interface FacilityUserAddData {
  /** Pre-selected facility type (from the grid row's "Make User ID"); empty when opened from "Add User". */
  fid?: number;
  /** Facility types shown on the Health Facility Users grid. */
  facilityTypes: { FacilityTypeId: number; FacilityTypeName: string }[];
}

/**
 * Popup form: create a Health Facility User (FU) login for a location.
 * Mirrors legacy MasFacilityUsers "Make User ID" → DHSAddFacility.aspx; reuses
 * Master/dhs-facility-grid (locations) and Master/dhs-add-facility-user (insert).
 */
@Component({
  selector: 'app-mas-facility-user-add',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, NgSelectModule],
  templateUrl: './mas-facility-user-add.component.html',
  styleUrls: ['./mas-facility-user-add.component.css'],
})
export class MasFacilityUserAddComponent implements OnInit {
  form: FormGroup;
  districts: DistrictDto[] = [];
  locations: DHSFacilityGridDto[] = [];
  /** Locations without a login yet (legacy only allowed "Add" for those). Stored, not a getter: ng-select must get a stable array. */
  freeLocations: DHSFacilityGridDto[] = [];
  loadingLocations = false;
  saving = false;

  constructor(
    private readonly fb: FormBuilder,
    private readonly api: MasterApiService,
    private readonly toastr: ToastrService,
    private readonly dialogRef: MatDialogRef<MasFacilityUserAddComponent>,
    @Inject(MAT_DIALOG_DATA) public data: FacilityUserAddData,
  ) {
    this.form = this.fb.group({
      facilityTypeId: [data.fid ?? null, Validators.required],
      districtId: [null, Validators.required],
      locationId: [null, Validators.required],
      emailId: ['', [Validators.required, Validators.email]],
    });
  }

  ngOnInit(): void {
    this.api.getDistricts().subscribe({
      next: (res) => (this.districts = res),
      error: () => this.toastr.error('Failed to load districts.'),
    });
    this.form.get('facilityTypeId')!.valueChanges.subscribe(() => this.loadLocations());
    this.form.get('districtId')!.valueChanges.subscribe(() => this.loadLocations());
  }

  loadLocations(): void {
    // Read the controls, not form.value: a child's valueChanges fires before the parent form value is updated.
    const facilityTypeId = this.form.get('facilityTypeId')!.value;
    const districtId = this.form.get('districtId')!.value;
    this.form.patchValue({ locationId: null }, { emitEvent: false });
    this.locations = [];
    this.freeLocations = [];
    if (!facilityTypeId || !districtId) return;

    this.loadingLocations = true;
    this.api.getDHSFacilityGrid(facilityTypeId, districtId).subscribe({
      next: (res) => {
        this.locations = res;
        this.freeLocations = res.filter((l) => !l.UserId);
        this.loadingLocations = false;
      },
      error: () => {
        this.loadingLocations = false;
        this.toastr.error('Failed to load locations.');
      },
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { locationId, emailId } = this.form.value;
    this.saving = true;
    this.api.addFacilityUser(locationId, emailId.trim()).subscribe({
      next: (res: any) => {
        this.toastr.success(res?.message || 'User ID created successfully.');
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.saving = false;
        const e = err?.error;
        this.toastr.error((typeof e === 'string' ? e : e?.message) || 'Failed to create user.');
      },
    });
  }

  close(): void {
    this.dialogRef.close(false);
  }

  invalid(name: string): boolean {
    const c = this.form.get(name)!;
    return c.invalid && c.touched;
  }
}
