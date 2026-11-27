import { DOCUMENT, Injectable, computed, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { Observable } from 'rxjs';

export const LANGUAGES = ['en', 'fr'] as const;
export type Language = (typeof LANGUAGES)[number];

export const DEFAULT_LANGUAGE: Language = 'en';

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

  init(): Observable<unknown> {
    const saved = localStorage.getItem(STORAGE_KEY);
    const browser = this.translate.getBrowserLang();
    const lang = isLanguage(saved) ? saved : isLanguage(browser) ? browser : DEFAULT_LANGUAGE;
    return this.apply(lang);
  }

  select(lang: Language): void {
    localStorage.setItem(STORAGE_KEY, lang);
    this.apply(lang);
  }

  private apply(lang: Language): Observable<unknown> {
    this.document.documentElement.lang = lang;
    return this.translate.use(lang);
  }
}
