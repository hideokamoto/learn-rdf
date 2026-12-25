import { LocationChangeListener, LocationStrategy, PlatformLocation } from '@angular/common';
import { inject, Service } from '@angular/core';

/**
 * ルートを `#stage1` の形でURLに出す。
 * アーティファクトのアドレス欄と行き来できるのは `#名前` だけで、
 * Angular 標準の `#/stage1`（HashLocationStrategy）は通らない
 */
@Service()
export class FragmentLocation implements LocationStrategy {
  readonly platform = inject(PlatformLocation);

  path(): string {
    return this.platform.hash.replace(/^#\/?/, '/');
  }

  prepareExternalUrl(internal: string): string {
    return internal.replace(/^\/?/, '#');
  }

  getState(): unknown {
    return this.platform.getState();
  }

  pushState(state: unknown, title: string, url: string): void {
    this.platform.pushState(state, title, this.prepareExternalUrl(url));
  }

  replaceState(state: unknown, title: string, url: string): void {
    this.platform.replaceState(state, title, this.prepareExternalUrl(url));
  }

  forward(): void {
    this.platform.forward();
  }

  back(): void {
    this.platform.back();
  }

  historyGo(relativePosition = 0): void {
    this.platform.historyGo?.(relativePosition);
  }

  onPopState(listener: LocationChangeListener): void {
    this.platform.onPopState(listener);
    this.platform.onHashChange(listener);
  }

  getBaseHref(): string {
    return '';
  }
}
