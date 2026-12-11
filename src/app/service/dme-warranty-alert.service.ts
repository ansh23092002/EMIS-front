import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { NotificationService } from './notification.service';

interface WarrantyAlertItem {
  itemDetailId: number;
  itemName: string;
  locationName: string;
  makeNo: string;
  modelNo: string;
  warrantyTo: string;
  daysLeft: number;
  expiringSoon: boolean;
}

interface WarrantyAlertsResponse {
  days: number;
  underWarrantyCount: number;
  expiringSoonCount: number;
  items: WarrantyAlertItem[];
}

/** Header-bell notifications for DME facility equipment under warranty / warranty expiring soon. */
@Injectable({ providedIn: 'root' })
export class DmeWarrantyAlertService {
  /** Warranty ending within this many days counts as "expiring soon". */
  static readonly EXPIRING_DAYS = 30;
  /** Most single "expiring" notifications shown; the rest are in the summary count. */
  private static readonly MAX_ITEM_NOTIFICATIONS = 10;
  private static readonly PREFIX = 'dme-warranty-';
  private static readonly ROUTE = '/complain/facility-store';

  private loadedForUser = 0;

  constructor(
    private readonly http: HttpClient,
    private readonly notifications: NotificationService,
  ) {}

  /** Loads once per user per app session; pass force to reload. */
  refresh(userId: number, force = false): void {
    if (userId <= 0 || (!force && this.loadedForUser === userId)) {
      return;
    }
    this.loadedForUser = userId;
    const url = `${environment.apiUrl}/DMEComplain/warranty-alerts`;
    this.http
      .get<WarrantyAlertsResponse>(url, {
        params: { userId: String(userId), days: String(DmeWarrantyAlertService.EXPIRING_DAYS) },
      })
      .subscribe({
        next: (res) => this.publish(res),
        error: (err) => {
          this.loadedForUser = 0;
          console.error('[Warranty alerts]', err);
        },
      });
  }

  /** Drops warranty notifications (e.g. on logout or a non-DME login). */
  clear(): void {
    this.loadedForUser = 0;
    this.notifications.syncGroup(DmeWarrantyAlertService.PREFIX, []);
  }

  private publish(res: WarrantyAlertsResponse): void {
    const days = res?.days || DmeWarrantyAlertService.EXPIRING_DAYS;
    const items = Array.isArray(res?.items) ? res.items : [];
    const expiring = items.filter((i) => i.expiringSoon);
    const route = DmeWarrantyAlertService.ROUTE;
    const list: { key: string; title: string; message: string; route?: string }[] = [];

    if (expiring.length) {
      list.push({
        key: 'expiring-summary',
        title: 'Warranty expiring soon',
        message: `${expiring.length} equipment warranty will expire within ${days} days.`,
        route,
      });
      for (const i of expiring.slice(0, DmeWarrantyAlertService.MAX_ITEM_NOTIFICATIONS)) {
        const when = i.daysLeft === 0 ? 'today' : `in ${i.daysLeft} day${i.daysLeft === 1 ? '' : 's'}`;
        const make = [i.makeNo, i.modelNo].filter((v) => v && v.trim()).join(' / ');
        list.push({
          key: `item-${i.itemDetailId}-${i.warrantyTo}`,
          title: `Warranty expires ${when}`,
          message: `${i.itemName}${make ? ` (${make})` : ''} at ${i.locationName} — valid till ${i.warrantyTo}.`,
          route,
        });
      }
    }

    if (items.length) {
      list.push({
        key: 'under-warranty',
        title: 'Equipment under warranty',
        message: `${items.length} equipment at your facility ${items.length === 1 ? 'is' : 'are'} under warranty.`,
        route,
      });
    }

    this.notifications.syncGroup(DmeWarrantyAlertService.PREFIX, list);
  }
}
