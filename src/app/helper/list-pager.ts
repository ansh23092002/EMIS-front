import { PageEvent } from '@angular/material/paginator';

/** Client-side paging state for plain `*ngFor` tables paired with `<mat-paginator>`. */
export class ListPager {
  index = 0;
  size = 25;
  readonly sizes = [25, 50, 100, 150];

  get start(): number {
    return this.index * this.size;
  }

  get end(): number {
    return this.start + this.size;
  }

  /** Call whenever the list is reloaded or filtered. */
  reset(): void {
    this.index = 0;
  }

  /**
   * Put back a saved page/size (e.g. returning from a detail page).
   * Pass `total` for client-side lists so the index is clamped to the last page.
   */
  restore(index: number | undefined, size: number | undefined, total?: number): void {
    if (size && this.sizes.includes(size)) {
      this.size = size;
    }
    let next = Math.max(0, Number(index) || 0);
    if (total != null) {
      next = Math.min(next, Math.max(0, Math.ceil(total / this.size) - 1));
    }
    this.index = next;
  }

  onPage(e: PageEvent): void {
    this.index = e.pageIndex;
    this.size = e.pageSize;
  }
}
