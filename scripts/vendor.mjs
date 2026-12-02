// node_modules'tan sitenin ihtiyaç duyduğu dosyaları vendor/ altına kopyalar.
// Böylece sayfa hiçbir dış sunucuya (CDN, Google Fonts) istek atmaz. Çalıştır: npm run vendor
import { mkdirSync, copyFileSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const nm = join(root, 'node_modules'), out = join(root, 'vendor');
const copy = (from, to) => { mkdirSync(dirname(to), { recursive: true }); copyFileSync(from, to); };
rmSync(out, { recursive: true, force: true });

// Three.js: çekirdek + index.html'in import ettiği eklentiler ve onların göreli importları
const three = join(nm, 'three');
copy(join(three, 'build/three.module.js'), join(out, 'three/build/three.module.js'));
copy(join(three, 'LICENSE'), join(out, 'three/LICENSE'));
const html = readFileSync(join(root, 'index.html'), 'utf8');
const queue = [...html.matchAll(/from 'three\/addons\/([^']+)'/g)].map(m => join(three, 'examples/jsm', m[1]));
const seen = new Set();
while (queue.length) {
  const f = queue.pop();
  if (seen.has(f)) continue;
  seen.add(f);
  copy(f, join(out, 'three', relative(three, f)));
  for (const m of readFileSync(f, 'utf8').matchAll(/from\s+'(\.{1,2}\/[^']+)'/g)) queue.push(join(dirname(f), m[1]));
}

// Fontlar: yalnız latin + latin-ext (Türkçe), aile adları sitedeki gibi
const fonts = [
  ['bricolage-grotesque', 'opsz.css', 'Bricolage Grotesque'],
  ['instrument-sans', 'wght.css', 'Instrument Sans'],
];
let css = '/* npm run vendor ile üretildi; elle düzenleme. Lisans: SIL OFL 1.1 (LICENSE-*) */\n';
for (const [pkg, file, family] of fonts) {
  const dir = join(nm, '@fontsource-variable', pkg);
  copy(join(dir, 'LICENSE'), join(out, `fonts/LICENSE-${pkg}`));
  for (const block of readFileSync(join(dir, file), 'utf8').split(/(?=\/\* )/)) {
    if (!/-latin(-ext)?-/.test(block)) continue;
    const src = block.match(/url\(\.\/files\/([^)]+)\)/)[1];
    copy(join(dir, 'files', src), join(out, 'fonts', src));
    css += block.replace(/font-family: '[^']+'/, `font-family: '${family}'`).replace('./files/', './');
  }
}
writeFileSync(join(out, 'fonts/fonts.css'), css);
console.log(`vendor: ${seen.size + 1} three.js dosyası, ${fonts.length} font ailesi`);
