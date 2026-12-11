import { DestroyRef, ElementRef, Injectable, afterNextRender, inject, Injector } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
  UrlTree,
} from '@angular/router';
import { filter } from 'rxjs';

/**
 * "Page memory" for DME list pages.
 *
 * Flow: List page → child page (edit / report / entry) → back to list.
 * When the user comes back to the list **directly from the page it opened**
 * (Back button, Save-then-redirect, or browser Back), the list re-opens with
 * the same filters, paginator page/size, search text and scroll position.
 * Data itself is always re-fetched, so changes saved on the child page show up.
 *
 * Opening the list from the menu (or from any other page) starts fresh.
 */

interface ScrollMark {
  /** Child-index path from the component host element down to the scrolled element. */
  path: number[];
  top: number;
  left: number;
}

interface StoredEntry<T = unknown> {
  state: T;
  scroll: ScrollMark[];
  /** URL path (no query/fragment) the list navigated to when it was left. */
  leftTo: string;
}

interface PendingEntry {
  key: string;
  entry: StoredEntry;
}

const STORAGE_PREFIX = 'emis.dme.pageMemory.';

@Injectable({ providedIn: 'root' })
export class PageMemoryService {
  private readonly router = inject(Router);
  /** Snapshot taken at NavigationStart; committed only if that navigation succeeds. */
  private pending: PendingEntry | null = null;

  constructor() {
    // Root service lives for the whole app, so this subscription is never torn down.
    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd || e instanceof NavigationCancel || e instanceof NavigationError))
      .subscribe((e) => {
        const pending = this.pending;
        this.pending = null;
        if (!pending || !(e instanceof NavigationEnd)) return;
        pending.entry.leftTo = pathOnly(e.urlAfterRedirects);
        this.write(pending.key, pending.entry);
      });
  }

  /** Called by a tracked page at NavigationStart (DOM is still intact here). */
  capture(key: string, state: unknown, scroll: ScrollMark[]): void {
    this.pending = { key, entry: { state, scroll, leftTo: '' } };
  }

  /**
   * Returns the saved entry only if the navigation that is opening the page came
   * from the exact page the list went to last time. Entry is one-shot (removed).
   */
  take<T>(key: string): StoredEntry<T> | null {
    const entry = this.read<T>(key);
    this.remove(key);
    if (!entry) return null;

    const nav = this.router.currentNavigation();
    const prev = nav?.previousNavigation ?? this.router.lastSuccessfulNavigation;
    const prevUrl = prev ? this.urlPath(prev.finalUrl ?? prev.extractedUrl) : '';
    return prevUrl && prevUrl === entry.leftTo ? entry : null;
  }

  private urlPath(tree: UrlTree | undefined): string {
    return tree ? pathOnly(this.router.serializeUrl(tree)) : '';
  }

  private read<T>(key: string): StoredEntry<T> | null {
    try {
      const raw = sessionStorage.getItem(STORAGE_PREFIX + key);
      return raw ? (JSON.parse(raw) as StoredEntry<T>) : null;
    } catch {
      return null;
    }
  }

  private write(key: string, entry: StoredEntry): void {
    try {
      sessionStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(entry));
    } catch {
      /* storage full / disabled: page simply opens fresh next time */
    }
  }

  private remove(key: string): void {
    try {
      sessionStorage.removeItem(STORAGE_PREFIX + key);
    } catch {
      /* ignore */
    }
  }
}

export interface PageMemory<T> {
  /** State saved when the user left this page, or null when the page should open fresh. */
  readonly restored: T | null;
  /** Call once the restored data is on screen; puts table/page scroll back where it was. */
  restoreScroll(): void;
}

/**
 * Use as a **field initializer** in a list component (needs injection context):
 *
 * ```ts
 * private readonly memory = pageMemory('dme.complaint-status', () => ({ status: this.status }));
 * ngOnInit() { const s = this.memory.restored; if (s) this.status = s.status; ... }
 * ```
 *
 * `snapshot` is called when the user navigates away, so it always sees the latest values.
 */
export function pageMemory<T>(key: string, snapshot: () => T): PageMemory<T> {
  const service = inject(PageMemoryService);
  const router = inject(Router);
  const host = inject(ElementRef<HTMLElement>);
  const injector = inject(Injector);

  const entry = service.take<T>(key);

  router.events
    .pipe(
      filter((e): e is NavigationStart => e instanceof NavigationStart),
      takeUntilDestroyed(inject(DestroyRef)),
    )
    .subscribe(() => {
      let state: T;
      try {
        state = snapshot();
      } catch {
        return;
      }
      service.capture(key, state, collectScroll(host.nativeElement));
    });

  return {
    restored: entry?.state ?? null,
    restoreScroll(): void {
      const marks = entry?.scroll ?? [];
      if (!marks.length) return;
      // Wait for the rows to render, then apply (twice: Material tables can render a tick later).
      afterNextRender(() => applyScroll(host.nativeElement, marks), { injector });
      setTimeout(() => applyScroll(host.nativeElement, marks), 150);
    },
  };
}

function pathOnly(url: string): string {
  return url.split(/[?#]/)[0];
}

/** Records every scrolled element under the host (table wrappers, page container, etc.). */
function collectScroll(root: HTMLElement): ScrollMark[] {
  const marks: ScrollMark[] = [];
  const walk = (el: Element, path: number[]): void => {
    if (el.scrollTop > 0 || el.scrollLeft > 0) {
      marks.push({ path, top: el.scrollTop, left: el.scrollLeft });
    }
    Array.from(el.children).forEach((child, i) => walk(child, [...path, i]));
  };
  walk(root, []);

  // Shell containers above the page (outlet wrapper / window) can also be the scroller.
  let parent = root.parentElement;
  let depth = -1;
  while (parent && parent !== document.body) {
    if (parent.scrollTop > 0) marks.push({ path: [depth], top: parent.scrollTop, left: parent.scrollLeft });
    parent = parent.parentElement;
    depth -= 1;
  }
  return marks;
}

function applyScroll(root: HTMLElement, marks: ScrollMark[]): void {
  for (const mark of marks) {
    let el: Element | null = root;
    if (mark.path.length === 1 && mark.path[0] < 0) {
      for (let up = mark.path[0]; up < 0 && el; up += 1) el = el.parentElement;
    } else {
      for (const i of mark.path) {
        el = el?.children.item(i) ?? null;
        if (!el) break;
      }
    }
    if (el) {
      el.scrollTop = mark.top;
      el.scrollLeft = mark.left;
    }
  }
}
