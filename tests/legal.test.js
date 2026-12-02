import { readFileSync, existsSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { describe, it, expect } from 'vitest';
import { showLangBlocks } from '../js/i18n.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const site = read('index.html');
const siteDoc = new JSDOM(site).window.document;
const legalPath = new URL('../legal.html', import.meta.url);
const legal = existsSync(legalPath) ? readFileSync(legalPath, 'utf8') : '';
const legalDoc = () => new JSDOM(legal).window.document;
const text = (id, lang) => legalDoc().querySelector(`#${id} [lang="${lang}"]`)?.textContent ?? '';

describe('yasal sayfa', () => {
  it('KVKK ve çerez bölümleri TR ve EN olarak var', () => {
    for (const id of ['kvkk', 'cerez']) for (const lang of ['tr', 'en'])
      expect(text(id, lang).length, `${id}/${lang}`).toBeGreaterThan(300);
  });

  it('KVKK metni aydınlatma yükümlülüğünün başlıklarını içerir', () => {
    const t = text('kvkk', 'tr');
    for (const k of ['Veri sorumlusu', 'İşlenen kişisel veriler', 'amaç', 'Hukuki sebep', 'yurt dışı', '11. madde', 'Başvuru'])
      expect(t, k).toContain(k);
  });

  it('barındırıcı (GitHub Pages, ABD) ve yurt dışı aktarım açıkça yazılır', () => {
    expect(text('kvkk', 'tr')).toMatch(/GitHub Pages[\s\S]*ABD[\s\S]*yurt dışına aktarım/);
    expect(text('kvkk', 'en')).toMatch(/GitHub Pages[\s\S]*United States[\s\S]*transfer abroad/);
  });

  it('ana sayfanın altında iki metne bağlantı var', () => {
    const hrefs = [...siteDoc.querySelectorAll('footer a')].map(a => a.getAttribute('href'));
    expect(hrefs).toEqual(expect.arrayContaining(['legal.html#kvkk', 'legal.html#cerez']));
  });
});

// metin, kodun gerçekte yaptığıyla uyuşmalı: kod değişirse bu testler kırmızıya döner
describe('metin kodla tutarlı', () => {
  const scripts = [site, read('js/i18n.js'), read('js/logic.js'), legal].join('\n');

  it('site çerez yazmaz (politika "çerez kullanmıyoruz" diyor)', () => {
    expect(scripts).not.toMatch(/document\.cookie/);
  });

  it('localStorage yalnız politikada anılan "lang" anahtarını kullanır', () => {
    const keys = [...scripts.matchAll(/localStorage\.setItem\(\s*['"]([^'"]+)/g)].map(m => m[1]);
    expect(new Set(keys)).toEqual(new Set(['lang']));
    expect(text('cerez', 'tr')).toContain('lang');
  });

  // dış sunucu adresi: <a> bağlantıları (ziyaretçi tıklarsa gider) hariç her yükleme
  const externalLoads = html => {
    const d = new JSDOM(html).window.document;
    d.querySelectorAll('a').forEach(a => a.remove());
    return [...d.documentElement.outerHTML.matchAll(/(?:https?:)?\/\/([a-z0-9.-]+\.[a-z]{2,})/gi)].map(m => m[1])
      .filter(h => h !== 'www.w3.org'); // SVG xmlns: ad alanı, ağ isteği değil
  };

  it('ana sayfa hiçbir dış sunucudan dosya yüklemez (metin "aktarım yok" diyor)', () => {
    expect(externalLoads(site)).toEqual([]);
  });

  it('yasal sayfa hiçbir dış sunucudan dosya yüklemez', () => {
    expect(externalLoads(legal)).toEqual([]);
  });

  it('metinler artık üçüncü taraf sunucu ya da yurt dışı aktarım anmaz', () => {
    for (const id of ['kvkk', 'cerez']) for (const lang of ['tr', 'en'])
      expect(text(id, lang), `${id}/${lang}`).not.toMatch(/googleapis|gstatic|unpkg|Google Fonts/);
  });

  it('sayfanın yerel olarak yüklediği her dosya diskte var', () => {
    const imports = JSON.parse(site.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
    const paths = [
      imports.three,
      ...[...site.matchAll(/from '(three\/addons\/[^']+)'/g)].map(m => m[1].replace('three/addons/', imports['three/addons/'])),
      ...[...site.matchAll(/<link[^>]+href="(\.\/[^"]+)"/g)].map(m => m[1]),
    ];
    expect(paths.length).toBeGreaterThan(5);
    for (const p of paths) expect(existsSync(new URL(`../${p}`, import.meta.url)), p).toBe(true);
  });

  it('font dosyaları Türkçe karakterleri kapsar (latin-ext)', () => {
    const css = readFileSync(new URL('../vendor/fonts/fonts.css', import.meta.url), 'utf8');
    for (const fam of ['Bricolage Grotesque', 'Instrument Sans']) expect(css).toContain(`font-family: '${fam}'`);
    expect(css).toMatch(/latin-ext/);
    for (const m of css.matchAll(/url\(\.\/([^)]+)\)/g)) expect(existsSync(new URL(`../vendor/fonts/${m[1]}`, import.meta.url)), m[1]).toBe(true);
  });
});

describe('showLangBlocks', () => {
  it('seçili dili gösterir, diğerini gizler', () => {
    const d = legalDoc();
    showLangBlocks(d, 'en');
    expect(d.querySelector('#kvkk [lang="en"]').hidden).toBe(false);
    expect(d.querySelector('#kvkk [lang="tr"]').hidden).toBe(true);
    expect(d.documentElement.lang).toBe('en');
  });
});
