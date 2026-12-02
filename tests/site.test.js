import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { describe, it, expect } from 'vitest';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const doc = new JSDOM(html).window.document;
const css = [...doc.querySelectorAll('style')].map(s => s.textContent).join('\n');
const rule = sel => (css.match(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\{([^}]*)\\}')) || [])[1] || '';

describe('projeler bölümü', () => {
  it('menüde ve rayda "Projeler" yazar', () => {
    const labels = [...doc.querySelectorAll('nav a[href="#work"], .rail a[href="#work"] span')].map(a => a.textContent);
    expect(labels).toEqual(['Projeler', 'Projeler']);
  });

  it('sayfada "işler" adı kalmaz', () => {
    expect(doc.body.textContent).not.toMatch(/(İşler|Seçili işler)/);
  });
});

describe('açılış bilgileri', () => {
  it('üniversite adı yok, yalnız unvan kalır', () => {
    expect(html).not.toMatch(/Beykent|Üniversite|University/);
    expect([...doc.querySelectorAll('.hero-meta b')].map(b => b.textContent)).toContain('Bilgisayar mühendisi');
  });
});

describe('müsaitlik bilgisi', () => {
  it('"Yeni projelere açık / uzaktan çalışma" ögesi yok (TR ve EN)', async () => {
    const { DICT } = await import('../js/i18n.js');
    expect(doc.querySelector('.hero-meta').textContent).not.toMatch(/açık|uzaktan/i);
    expect(doc.querySelector('.hero-meta .dot')).toBeNull();
    expect(Object.values(DICT.en).join(' ')).not.toMatch(/Available for new projects|remote/i);
  });
});

describe('iletişim bölümü', () => {
  it('kanallar durur: e-posta, LinkedIn, GitHub', () => {
    const hrefs = [...doc.querySelectorAll('#contact .channels a')].map(a => a.getAttribute('href'));
    expect(hrefs).toEqual(['mailto:hbaranakgul@gmail.com', 'https://www.linkedin.com/in/hbaran-akgul', 'https://github.com/baranakgull']);
  });

  it('iş teklifi dili yok ("çalışalım", yanıt süresi vb.), TR ve EN', async () => {
    const { DICT } = await import('../js/i18n.js');
    const texts = [DICT.tr['contact.h'], DICT.tr['contact.lead'], DICT.en['contact.h'], DICT.en['contact.lead']].join(' ');
    expect(texts).not.toMatch(/çalışalım|work together|ihtiyaç|iş günü|business day|get in touch about/i);
  });
});

describe('alt bilgi', () => {
  it('"Three.js ile ..." yazısı yok', () => {
    expect(doc.querySelector('footer').textContent).not.toMatch(/Three\.js/);
  });
});

describe('teknoloji şeridi', () => {
  it('TypeScript içermez', () => {
    const items = [...doc.querySelectorAll('.marquee .track span')].map(s => s.textContent);
    expect(items.length).toBeGreaterThan(0);
    expect(items).not.toContain('TypeScript');
  });

  it('düz durur, eğik değildir', () => {
    expect(rule('.marquee')).not.toMatch(/rotate/);
  });

  it('hover ile durmaz, hep akar', () => {
    expect(css).not.toMatch(/\.marquee:hover \.track\{[^}]*paused/);
  });
});
