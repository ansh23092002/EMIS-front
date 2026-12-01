import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { environment } from '../../../../../environments/environment';
import { apiErrorMessage } from '../../shared/session.util';
import { MatPaginatorModule } from '@angular/material/paginator';
import { ListPager } from 'src/app/helper/list-pager';

export interface FundSubHead {
  SHID: number;
  SubHead: string;
}

export interface FundHead {
  MHID: number;
  MainHead: string;
  SubHeads: FundSubHead[];
}

/** One grid row: a main head with one of its sub heads (or none). */
interface FundHeadRow {
  MainHead: string;
  SubHead: string;
}

/** Maps DMEOrder/fund-heads (camelCase or PascalCase JSON). */
export function mapFundHeads(raw: unknown): FundHead[] {
  const arr = Array.isArray(raw) ? raw : [];
  return arr.map((h: Record<string, unknown>) => {
    const subs = (h['SubHeads'] ?? h['subHeads'] ?? []) as Record<string, unknown>[];
    return {
      MHID: Number(h['MHID'] ?? h['mhid'] ?? 0),
      MainHead: String(h['MainHead'] ?? h['mainHead'] ?? ''),
      SubHeads: (Array.isArray(subs) ? subs : []).map((s) => ({
        SHID: Number(s['SHID'] ?? s['shid'] ?? 0),
        SubHead: String(s['SubHead'] ?? s['subHead'] ?? ''),
      })),
    };
  });
}

/**
 * DME view of budget (fund) heads. Read-only: heads and sub heads are created by Finance
 * (Main Fund Head Entry) and DME only selects them on a New Annual Indent.
 */
@Component({
  selector: 'app-dme-fac-heads',
  standalone: true,
  imports: [MatPaginatorModule, CommonModule],
  templateUrl: './dme-fac-heads.component.html',
  styleUrls: ['./dme-fac-heads.component.css'],
})
export class DmeFacHeadsComponent implements OnInit {
  readonly pager = new ListPager();
  private readonly apiRoot = `${environment.apiUrl}/DMEOrder/`;

  rows: FundHeadRow[] = [];
  loading = false;

  constructor(
    private readonly http: HttpClient,
    private readonly toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.http.get<unknown>(`${this.apiRoot}fund-heads`).subscribe({
      next: (res) => {
        this.pager.reset();
        this.rows = mapFundHeads(res).flatMap((h) =>
          h.SubHeads.length
            ? h.SubHeads.map((s) => ({ MainHead: h.MainHead, SubHead: s.SubHead }))
            : [{ MainHead: h.MainHead, SubHead: '' }],
        );
        this.loading = false;
      },
      error: (e) => {
        this.loading = false;
        this.toastr.error(apiErrorMessage(e, 'Could not load budget heads.'));
      },
    });
  }
}
