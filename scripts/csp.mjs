// Her sayfaya, satır içi <script>/<style> içeriklerinin SHA-256 hash'leriyle CSP meta etiketi yazar.
// Satır içi bir betik veya stil değişince yeniden çalıştır: npm run csp  (tests/security.test.js denetler)
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const PAGES = ['index.html', 'legal.html'];
const root = new URL('..', import.meta.url);
// tarayıcı HTML'i ayrıştırırken satır sonlarını LF yapar; hash buna göre
const sha = t => `'sha256-${createHash('sha256').update(t.replace(/\r\n?/g, '\n'), 'utf8').digest('base64')}'`;

for (const page of PAGES) {
  const file = new URL(page, root);
  let html = readFileSync(file, 'utf8').replace(/\n?<meta http-equiv="Content-Security-Policy"[^>]*>/, '');
  const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => sha(m[1]));
  const styles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => sha(m[1]));
  const policy = [
    "default-src 'self'",
    `script-src 'self' ${scripts.join(' ')}`,
    `style-src 'self' ${styles.join(' ')}`,
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');
  html = html.replace(/(<meta name="viewport"[^>]*>)/, `$1\n<meta http-equiv="Content-Security-Policy" content="${policy}">`);
  writeFileSync(file, html);
  console.log(`${page}: ${scripts.length} betik, ${styles.length} stil hash'i`);
}
