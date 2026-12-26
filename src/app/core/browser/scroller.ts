import { afterNextRender, inject, Injector, Service } from '@angular/core';
import { prefersReducedMotion } from './motion';

/** 画面に出たばかりの要素へ案内する。相手は `data-anchor="名前"` で指す */
@Service()
export class Scroller {
  readonly injector = inject(Injector);

  /** 描画を待ってから、見える位置まで動かす */
  reveal(anchor: string, block: ScrollLogicalPosition = 'nearest'): void {
    this.afterRender(() => find(anchor)?.scrollIntoView({ behavior: behavior(), block }));
  }

  /** 次の問題へ切り替えたとき。先頭へ戻し、見出しを読み上げの起点にする */
  enter(heading: string): void {
    this.reveal('top', 'start');
    this.afterRender(() => rewind(find('story')));
    this.afterRender(() => find(heading)?.focus({ preventScroll: true }));
  }

  afterRender(action: () => void): void {
    afterNextRender(action, { injector: this.injector });
  }
}

function behavior(): ScrollBehavior {
  return prefersReducedMotion() ? 'instant' : 'smooth';
}

/** 貼り付く左の列は中で別にスクロールするので、ページとは別に戻す */
function rewind(column: HTMLElement | null): void {
  if (column) {
    column.scrollTop = 0;
  }
}

/** 裏に残っているページではなく、いま見えているページの中だけを探す */
function find(anchor: string): HTMLElement | null {
  return document.querySelector(
    `ion-router-outlet > .ion-page:not(.ion-page-hidden) [data-anchor="${anchor}"]`,
  );
}
