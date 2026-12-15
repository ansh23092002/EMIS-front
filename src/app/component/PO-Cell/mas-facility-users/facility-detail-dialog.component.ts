import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';

export interface FacilityDetailColumn {
  key: string;
  label: string;
}

export interface FacilityDetailDialogData {
  title: string;
  subtitle?: string;
  columns: FacilityDetailColumn[];
  rows: any[];
}

/** Read-only popup that lists the rows behind a "No Of Consignee" / "No Of User" count. */
@Component({
  selector: 'app-facility-detail-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule],
  template: `
    <div class="fd-dialog">
      <div class="fd-head">
        <div class="fd-title">
          <h2>{{ data.title }}</h2>
          <span class="fd-sub" *ngIf="data.subtitle">{{ data.subtitle }}</span>
        </div>
        <span class="fd-count">{{ data.rows.length }}</span>
        <button type="button" class="btn-close" aria-label="Close" (click)="close()"></button>
      </div>

      <div class="fd-body">
        <table class="fd-table" *ngIf="data.rows.length; else empty">
          <thead>
            <tr>
              <th class="fd-sno">#</th>
              <th *ngFor="let c of data.columns">{{ c.label }}</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let row of data.rows; let i = index">
              <td class="fd-sno">{{ i + 1 }}</td>
              <td *ngFor="let c of data.columns">{{ row[c.key] || '—' }}</td>
            </tr>
          </tbody>
        </table>

        <ng-template #empty>
          <div class="fd-empty">
            <i class="bi bi-inbox"></i>
            <p>No records found.</p>
          </div>
        </ng-template>
      </div>

      <div class="fd-actions">
        <button type="button" class="btn btn-light border" (click)="close()">Close</button>
      </div>
    </div>
  `,
  styles: [
    `
      .fd-dialog { display: flex; flex-direction: column; max-height: 86vh; }

      .fd-head {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 18px 20px;
        border-bottom: 1px solid #e9edf2;
      }
      .fd-title { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
      .fd-title h2 {
        margin: 0;
        font-size: 1.05rem;
        font-weight: 600;
        color: #1f2a37;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .fd-sub { font-size: 0.78rem; color: #6c757d; }
      .fd-count {
        margin-left: auto;
        background: #2563eb;
        color: #fff;
        font-size: 0.8rem;
        font-weight: 600;
        min-width: 26px;
        height: 24px;
        padding: 0 9px;
        border-radius: 999px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .fd-head .btn-close { flex: 0 0 auto; }

      .fd-body { overflow: auto; padding: 0; }

      .fd-table { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
      .fd-table thead th {
        position: sticky;
        top: 0;
        background: #f5f7fa;
        color: #475569;
        font-weight: 600;
        text-align: left;
        padding: 10px 14px;
        border-bottom: 1px solid #e3e8ef;
        white-space: nowrap;
        z-index: 1;
      }
      .fd-table tbody td {
        padding: 9px 14px;
        border-bottom: 1px solid #eef1f5;
        color: #334155;
      }
      .fd-table tbody tr:hover td { background: #f8fafc; }
      .fd-sno { width: 48px; text-align: center; color: #94a3b8; }

      .fd-empty { text-align: center; color: #94a3b8; padding: 42px 0; }
      .fd-empty i { font-size: 2rem; display: block; margin-bottom: 8px; opacity: 0.6; }
      .fd-empty p { margin: 0; }

      .fd-actions {
        display: flex;
        justify-content: flex-end;
        padding: 14px 20px;
        border-top: 1px solid #e9edf2;
      }

      /* Dark theme */
      :host-context(html[data-theme='dark']) .fd-head,
      :host-context(html[data-theme='dark']) .fd-actions { border-color: #262b36; }
      :host-context(html[data-theme='dark']) .fd-title h2 { color: #e2e8f0; }
      :host-context(html[data-theme='dark']) .fd-table thead th {
        background: #11151c; color: #94a3b8; border-color: #262b36;
      }
      :host-context(html[data-theme='dark']) .fd-table tbody td { color: #cbd5e1; border-color: #1b2029; }
      :host-context(html[data-theme='dark']) .fd-table tbody tr:hover td { background: #161b22; }
    `,
  ],
})
export class FacilityDetailDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<FacilityDetailDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: FacilityDetailDialogData,
  ) {}

  close(): void {
    this.dialogRef.close();
  }
}
