// Picks the UI language and keeps <html lang> in sync.
// Order: the user's last choice, then the browser language, then English.

import { DOCUMENT, Injectable, computed, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { Observable } from 'rxjs';

export const LANGUAGES = ['en', 'fr'] as const;
export type Language = (typeof LANGUAGES)[number];

export const DEFAULT_LANGUAGE: Language = 'en';

// Shown in their own language, whatever the current UI language
export const LANGUAGE_NAMES: Record<Language, string> = { en: 'English', fr: 'Français' };

const STORAGE_KEY = 'lang';

const isLanguage = (value: string | null | undefined): value is Language =>
  LANGUAGES.includes(value as Language);

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly translate = inject(TranslateService);
  private readonly document = inject(DOCUMENT);
  private readonly meta = inject(Meta);

  constructor() {
    // Page description (search engines, link previews) follows the language
    this.translate.onLangChange.subscribe(() =>
      this.meta.updateTag({
        name: 'description',
        content: this.translate.instant('meta.description'),
      })
    );
  }

  readonly current = computed<Language>(() => {
    const lang = this.translate.currentLang();
    return isLanguage(lang) ? lang : DEFAULT_LANGUAGE;
  });

  // Called once at startup (see app.config.ts): the app is shown when the translations are loaded
  init(): Observable<unknown> {
    const saved = localStorage.getItem(STORAGE_KEY);
    const browser = this.translate.getBrowserLang();
    const lang = isLanguage(saved) ? saved : isLanguage(browser) ? browser : DEFAULT_LANGUAGE;
    return this.apply(lang);
  }

  // Explicit choice from the FR | EN switch: remembered for the next visits
  select(lang: Language): void {
    localStorage.setItem(STORAGE_KEY, lang);
    this.apply(lang);
  }

  private apply(lang: Language): Observable<unknown> {
    this.document.documentElement.lang = lang;
    return this.translate.use(lang);
  }
}
