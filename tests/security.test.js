import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { JSDOM } from 'jsdom';
import { describe, it, expect } from 'vitest';
import { readSavedLang, saveLang } from '../js/i18n.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const PAGES = ['index.html', 'legal.html'];
const sha = t => `'sha256-${createHash('sha256').update(t, 'utf8').digest('base64')}'`;

function csp(page) {
  const doc = new JSDOM(read(page)).window.document;
  const meta = doc.querySelector('meta[http-equiv="Content-Security-Policy"]');
  const policy = Object.fromEntries((meta?.content ?? '').split(';').map(d => d.trim().split(/\s+/)).filter(d => d[0]).map(([k, ...v]) => [k, v]));
  return { doc, meta, policy };
}

describe.each(PAGES)('İçerik Güvenlik Politikası: %s', page => {
  const { doc, meta, policy } = csp(page);

  it('CSP meta etiketi, betiklerden önce <head> içinde', () => {
    expect(meta).toBeTruthy();
    const first = doc.head.querySelector('script, style, link[rel="stylesheet"]');
    expect(meta.compareDocumentPosition(first) & 4, 'CSP en başta olmalı').toBeTruthy();
  });

  it('varsayılan yalnız kendi alan adı; eklenti, base ve form kapalı', () => {
    expect(policy['default-src']).toEqual(["'self'"]);
    expect(policy['object-src']).toEqual(["'none'"]);
    expect(policy['base-uri']).toEqual(["'none'"]);
    expect(policy['form-action']).toEqual(["'none'"]);
  });

  it('unsafe-inline ve unsafe-eval yok', () => {
    expect(meta.content).not.toMatch(/unsafe-inline|unsafe-eval|\*/);
  });

  it('her satır içi <script> ve <style> hash ile izinli', () => {
    for (const el of doc.querySelectorAll('script:not([src])')) expect(policy['script-src'], el.textContent.slice(0, 40)).toContain(sha(el.textContent));
    for (const el of doc.querySelectorAll('style')) expect(policy['style-src'], 'style').toContain(sha(el.textContent));
  });

  it('HTML içinde satır içi olay işleyici (onclick vb.) ve style="" yok', () => {
    const bad = [...doc.querySelectorAll('*')].filter(el => [...el.attributes].some(a => /^on/i.test(a.name) || a.name === 'style'));
    expect(bad.map(el => el.outerHTML.slice(0, 60))).toEqual([]);
  });

  it('yeni sekmede açılan her bağlantı noopener kullanır', () => {
    for (const a of doc.querySelectorAll('a[target="_blank"]')) expect(a.rel, a.href).toMatch(/noopener/);
  });

  it('bağlantılar yalnız https, mailto ya da site içi', () => {
    for (const a of doc.querySelectorAll('a[href]')) expect(a.getAttribute('href'), a.outerHTML.slice(0, 60)).toMatch(/^(https:\/\/|mailto:|#|[\w-]+\.html(#[\w-]+)?$)/);
  });
});

describe('tehlikeli API yok', () => {
  const code = [...PAGES, 'js/i18n.js', 'js/logic.js'].map(read).join('\n');
  it.each([['innerHTML', /\.innerHTML/], ['outerHTML ataması', /\.outerHTML\s*=/], ['eval', /\beval\(/], ['new Function', /new Function\(/],
    ['document.write', /document\.write/], ['insertAdjacentHTML', /insertAdjacentHTML/], ['metinle setTimeout', /setTimeout\(\s*['"`]/]])(
    '%s kullanılmaz', (_, re) => expect(code).not.toMatch(re));
});

describe('readSavedLang', () => {
  it('kayıtlı dili okur', () => expect(readSavedLang({ getItem: () => 'en' })).toBe('en'));
  it('depolama engelliyse (gizli mod) hata atmaz, null döner', () => {
    expect(readSavedLang({ getItem: () => { throw new Error('SecurityError'); } })).toBe(null);
  });
  it('depolama yoksa null döner', () => expect(readSavedLang(undefined)).toBe(null));
});

describe('saveLang', () => {
  it('dili kaydeder', () => {
    const store = {}; saveLang({ setItem: (k, v) => { store[k] = v; } }, 'en');
    expect(store).toEqual({ lang: 'en' });
  });
  it('depolama engelliyse hata atmaz (dil yine de değişir)', () => {
    expect(() => saveLang({ setItem: () => { throw new Error('QuotaExceededError'); } }, 'en')).not.toThrow();
  });
});
