// Browser tab title: "<translated page title> · TaskMate", updated when the language changes.
// Each route declares a translation key in its `title` (see app.routing.ts).

import { Injectable, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';

const APP_NAME = 'TaskMate';

@Injectable({ providedIn: 'root' })
export class PageTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly translate = inject(TranslateService);
  private titleKey?: string;

  constructor() {
    super();
    this.translate.onLangChange.subscribe(() => this.apply());
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.titleKey = this.buildTitle(snapshot);
    this.apply();
  }

  private apply(): void {
    const page = this.titleKey ? this.translate.instant(this.titleKey) : '';
    this.title.setTitle(page ? `${page} · ${APP_NAME}` : APP_NAME);
  }
}
