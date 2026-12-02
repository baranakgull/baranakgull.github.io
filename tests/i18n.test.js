import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { describe, it, expect } from 'vitest';
import { DICT, pickLang, applyLang } from '../js/i18n.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const fresh = () => new JSDOM(html).window.document;
const doc = fresh();
const keys = [...doc.querySelectorAll('[data-i18n]')].map(el => el.dataset.i18n);

// çevrilmeyecek metinler: marka/özel adlar ve canlı değerler
const KEEP = new Set(['AI', 'LinkedIn', 'GitHub', 'Baran Akgül', '© 2026 Baran Akgül', 'TR', 'EN']);
const SKIP = '.marquee, .ch-val, #bootNum, #pct, #clock, script, style, svg';

describe('sözlük', () => {
  it('sayfadaki her anahtar TR ve EN sözlükte var', () => {
    expect(keys.length).toBeGreaterThan(30);
    for (const k of keys) {
      expect(DICT.tr[k], `tr: ${k}`).toBeTruthy();
      expect(DICT.en[k], `en: ${k}`).toBeTruthy();
    }
  });

  it('TR ve EN aynı anahtarlara sahip', () => {
    expect(Object.keys(DICT.en).sort()).toEqual(Object.keys(DICT.tr).sort());
  });

  it('HTML içindeki metin TR sözlükle aynı (açılışta dil titremesi olmaz)', () => {
    for (const el of doc.querySelectorAll('[data-i18n]')) expect(el.textContent, el.dataset.i18n).toBe(DICT.tr[el.dataset.i18n]);
  });

  it('görünen her metin çevriliyor (atlanan metin yok)', () => {
    const missing = [];
    const walker = doc.createTreeWalker(doc.body, 4 /* SHOW_TEXT */);
    for (let n; (n = walker.nextNode());) {
      const text = n.textContent.trim(), el = n.parentElement;
      if (!text || KEEP.has(text) || el.closest(SKIP) || el.closest('[data-i18n]')) continue;
      missing.push(text);
    }
    expect(missing).toEqual([]);
  });
});

describe('pickLang', () => {
  it('kayıtlı seçim önceliklidir', () => expect(pickLang('en', ['tr-TR'])).toBe('en'));
  it('kayıt yoksa Türkçe tarayıcıya TR', () => expect(pickLang(null, ['tr-TR', 'en'])).toBe('tr'));
  it('kayıt yoksa diğer dillere EN', () => expect(pickLang(null, ['de-DE'])).toBe('en'));
  it('geçersiz kayıt yok sayılır', () => expect(pickLang('xx', ['tr'])).toBe('tr'));
  it('prototip adları (toString) dil sayılmaz', () => expect(pickLang('toString', ['tr'])).toBe('tr'));
  it('hiç bilgi yoksa TR', () => expect(pickLang(null, [])).toBe('tr'));
});

describe('applyLang', () => {
  it('metinleri, html lang ve düğme durumunu değiştirir', () => {
    const d = fresh();
    applyLang(d, 'en');
    expect(d.documentElement.lang).toBe('en');
    expect(d.querySelector('#ai h2').textContent).toBe(DICT.en[d.querySelector('#ai h2').dataset.i18n]);
    expect(d.querySelector('nav a[href="#work"]').textContent).toBe('Projects');
    expect(d.querySelector('[data-lang="en"]').getAttribute('aria-pressed')).toBe('true');
    expect(d.querySelector('[data-lang="tr"]').getAttribute('aria-pressed')).toBe('false');
  });

  it('aria-label çevirilerini de uygular', () => {
    const d = fresh();
    applyLang(d, 'en');
    for (const el of d.querySelectorAll('[data-i18n-aria]')) expect(el.getAttribute('aria-label')).toBe(DICT.en[el.dataset.i18nAria]);
  });

  it('TR ye geri dönünce orijinal metin gelir', () => {
    const d = fresh();
    applyLang(d, 'en'); applyLang(d, 'tr');
    expect(d.body.innerHTML).toBe(fresh().body.innerHTML);
  });
});
