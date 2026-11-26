import { TestBed } from '@angular/core/testing';
import { DOCUMENT } from '@angular/core';
import { TranslateService, provideTranslateService } from '@ngx-translate/core';
import { LanguageService } from './language.service';

describe('LanguageService', () => {
  let service: LanguageService;
  let translate: TranslateService;

  // Simulates the language of the visitor's browser
  const browserLanguage = (lang: string | undefined) =>
    vi.spyOn(translate, 'getBrowserLang').mockReturnValue(lang);

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    service = TestBed.inject(LanguageService);
    translate = TestBed.inject(TranslateService);
  });

  it("uses the browser language when it's supported", () => {
    browserLanguage('fr');
    service.init().subscribe();
    expect(service.current()).toBe('fr');
  });

  it('falls back to English for an unsupported browser language', () => {
    browserLanguage('de');
    service.init().subscribe();
    expect(service.current()).toBe('en');
  });

  it("prefers the user's last choice over the browser language", () => {
    localStorage.setItem('lang', 'en');
    browserLanguage('fr');
    service.init().subscribe();
    expect(service.current()).toBe('en');
  });

  it('remembers an explicit choice and updates <html lang>', () => {
    service.select('fr');

    expect(service.current()).toBe('fr');
    expect(localStorage.getItem('lang')).toBe('fr');
    expect(TestBed.inject(DOCUMENT).documentElement.lang).toBe('fr');
  });
});
