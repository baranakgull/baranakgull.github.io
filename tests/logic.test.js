import { describe, it, expect } from 'vitest';
import { scramble, scrollPercent, bootProgress } from '../js/logic.js';

describe('scramble (başlık şifre çözme)', () => {
  const rand = () => 0; // hep ilk glif

  it('başta tüm harfler gliftir, boşluklar korunur', () => {
    expect(scramble('ab c', 0, rand)).toBe('!! !');
  });

  it('ilerledikçe baştan gerçek metin açılır', () => {
    expect(scramble('abcd', 0.5, rand)).toBe('ab!!');
  });

  it('sonda metin aynen döner', () => {
    expect(scramble('Önce saldırgan', 1, Math.random)).toBe('Önce saldırgan');
  });
});

describe('scrollPercent (HUD sayacı)', () => {
  it('sayfa başında 0', () => expect(scrollPercent(0, 3000, 800)).toBe(0));
  it('sayfa sonunda 100', () => expect(scrollPercent(2200, 3000, 800)).toBe(100));
  it('ortada orantılı', () => expect(scrollPercent(1100, 3000, 800)).toBe(50));
  it('kaydırılamayan sayfada 0 böler hatası vermez', () => expect(scrollPercent(0, 800, 800)).toBe(0));
  it('aşırı kaydırmada 0-100 dışına çıkmaz', () => {
    expect(scrollPercent(-50, 3000, 800)).toBe(0);
    expect(scrollPercent(5000, 3000, 800)).toBe(100);
  });
});

describe('bootProgress (açılış sayacı)', () => {
  it('3D hazır değilken yüzde 90da bekler', () => expect(bootProgress(5000, 1600, false)).toBe(0.9));
  it('3D hazır ve süre dolunca 1', () => expect(bootProgress(1600, 1600, true)).toBe(1));
  it('süre dolmadan zamana orantılı', () => expect(bootProgress(800, 1600, true)).toBe(0.5));
  it('minimum süre 0 ise (azaltılmış hareket) hemen biter', () => expect(bootProgress(0, 0, true)).toBe(1));
});
