// Sayfanın saf mantığı: DOM'suz, test edilebilir.
export const GLYPHS = '!<>-_/[]{}=+*^?#01ABCDEFXZ';

// p (0..1) kadarını gerçek metinle, kalanını rastgele gliflerle göster
export function scramble(text, p, rand = Math.random) {
  const chars = [...text], n = Math.floor(p * chars.length);
  return chars.map((c, i) => i < n || c === ' ' ? c : GLYPHS[Math.floor(rand() * GLYPHS.length)]).join('');
}

// sayfanın yüzde kaçı kaydırıldı (0..100, tam sayı)
export function scrollPercent(y, docHeight, viewHeight) {
  const max = docHeight - viewHeight;
  if (max <= 0) return 0;
  return Math.round(Math.min(1, Math.max(0, y / max)) * 100);
}

// açılış sayacı: en az minMs sürer, 3D hazır olana kadar %90'da bekler
export function bootProgress(elapsedMs, minMs, ready) {
  const t = minMs <= 0 ? 1 : Math.min(1, elapsedMs / minMs);
  return ready ? t : Math.min(t, 0.9);
}
