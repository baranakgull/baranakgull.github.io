# Baran Akgül — portfolyo

[![CI](https://github.com/baranakgull/baranakgull.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/baranakgull/baranakgull.github.io/actions/workflows/ci.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/baranakgull/baranakgull.github.io/badge)](https://scorecard.dev/viewer/?uri=github.com/baranakgull/baranakgull.github.io)

AI engineer portfolyosu: yapay zekâ ajanları, iş akışı otomasyonu ve siber güvenlik.
Kaydırdıkça dönüşen tek bir 3D sahne üzerine kurulu, Türkçe ve İngilizce.

**Canlı site:** https://baranakgull.github.io/

---

## İçindekiler

- [Öne çıkanlar](#öne-çıkanlar)
- [Sahne: kaydırdıkça ne oluyor](#sahne-kaydırdıkça-ne-oluyor)
- [Teknoloji](#teknoloji)
- [Klasör yapısı](#klasör-yapısı)
- [Yerelde çalıştırma](#yerelde-çalıştırma)
- [Testler](#testler)
- [Metin ve çeviri düzenleme](#metin-ve-çeviri-düzenleme)
- [Gizlilik tasarımı](#gizlilik-tasarımı)
- [Erişilebilirlik](#erişilebilirlik)
- [Yayın ve CI](#yayın-ve-ci)
- [Lisanslar](#lisanslar)

---

## Öne çıkanlar

- **Tek 3D sahne, beş bölüm.** Three.js ile çizilen bir "çekirdek" kaydırmaya bağlı kamera hareketiyle AI, otomasyon ve güvenlik bölümlerinde biçim değiştirir.
- **Sinematik açılış.** Sistem başlatma ekranı (`000` → `100`), ardından ayrılan siyah letterbox bantları.
- **Ayrıntılar.** Başlıklarda şifre çözme efekti, kaydırma hızına göre RGB kayması ve kamera FOV darbesi, çift yönlü teknoloji şeridi, vizör köşeleri, canlı İstanbul saati, ilerleme çubuğu, mıknatıslı menü linkleri, özel imleç.
- **TR / EN.** Sağ üstteki düğmeyle dil değişir. Seçim tarayıcıda saklanır; ilk ziyarette tarayıcı Türkçe ise TR, değilse EN açılır.
- **Hiçbir dış sunucuya istek yok.** Fontlar ve Three.js siteyle birlikte sunulur. Analitik, çerez ve takip yok.
- **KVKK aydınlatma metni ve çerez politikası.** Sitenin gerçekte yaptığıyla uyumlu; testler bu uyumu korur.
- **Build adımı yok.** Düz HTML, CSS ve ES modülleri. Dosyayı sunan her statik sunucuda çalışır.

## Sahne: kaydırdıkça ne oluyor

| Bölüm | 3D sahne | Kamera |
| --- | --- | --- |
| Açılış | Kristal sinir ağı: düğümler, kenarlar, turuncu çekirdek | Uzak, nesne sağda |
| Yapay zekâ | Düğümler arasında kırmızı sinyal darbeleri akar | Yakın plan |
| Otomasyon | Dört yörünge halkası ve üzerlerinde dönen veri paketleri belirir | Üstten |
| Siber güvenlik | Altıgen kalkan aşağıdan yukarı kapanır, kapanan kenarda tarama çizgisi | Geri çekilir |
| Projeler / İletişim | Tüm katmanlar birlikte, sahne uzaklaşır | Çok uzak |

Mobilde çekirdek küçülür ve ekranın üstüne taşınır, böylece metnin üzerine binmez.

## Teknoloji

| Alan | Kullanılan |
| --- | --- |
| 3D | [Three.js](https://threejs.org/) r170, `EffectComposer` ile bloom ve RGB kayması |
| Yazı tipleri | Bricolage Grotesque (opsz ekseni), Instrument Sans; yalnız Latin ve Türkçe karakterler |
| Kod | Düz HTML, CSS ve JavaScript (ES modülleri, import map) |
| Test | [Vitest](https://vitest.dev/) ve [jsdom](https://github.com/jsdom/jsdom) |
| Yayın | GitHub Pages |

## Klasör yapısı

```
.
├── index.html          Ana sayfa: stiller, 3D sahne ve arayüz betikleri
├── legal.html          KVKK aydınlatma metni ve çerez politikası (TR/EN)
├── js/
│   ├── i18n.js         TR/EN sözlüğü, dil seçimi (pickLang), uygulama (applyLang, showLangBlocks)
│   └── logic.js        DOM'dan bağımsız hesaplar: şifre çözme, kaydırma yüzdesi, açılış sayacı
├── tests/              Vitest testleri (aşağıda)
├── scripts/vendor.mjs  Three.js ve fontları node_modules'tan vendor/ altına kopyalar
├── scripts/csp.mjs     Satır içi betik ve stillerin hash'leriyle CSP meta etiketini yazar
├── vendor/             Siteyle birlikte sunulan Three.js ve font dosyaları (üretilir, elle düzenlenmez)
├── .github/            CI ve Dependabot ayarları
└── .nojekyll           GitHub Pages'in dosyaları Jekyll ile işlemesini kapatır
```

Mantık kasıtlı olarak `js/` altındaki modüllerde tutulur. `index.html` yalnız bu fonksiyonları DOM'a bağlar; böylece hesaplar tarayıcı açmadan test edilebilir.

## Yerelde çalıştırma

Gerekenler: Node.js 22 ve Python 3 (yalnız basit sunucu için; başka bir statik sunucu da olur).

```bash
npm ci                                   # test araçlarını ve vendor kaynaklarını kurar
python -m http.server 5173 --bind 127.0.0.1
```

Ardından tarayıcıda http://127.0.0.1:5173/ adresini aç.

> Sayfa ES modülleri kullandığı için dosyayı çift tıklayıp `file://` ile açmak çalışmaz; bir sunucu gerekir.

### Three.js veya fontları güncellemek

```bash
npm i -D three@<sürüm>      # ya da @fontsource-variable/... paketleri
npm run vendor              # vendor/ klasörünü baştan üretir
npm test
```

`scripts/vendor.mjs`, `index.html` içindeki `three/addons/...` importlarını okuyup yalnız kullanılan dosyaları ve onların bağımlılıklarını kopyalar. Yeni bir Three.js eklentisi import edersen `npm run vendor` komutunu tekrar çalıştır.

## Testler

```bash
npm test
```

Proje test önce (TDD) geliştirildi. Testler yalnız fonksiyonları değil, sitenin verdiği sözleri de korur:

| Dosya | Neyi garanti eder |
| --- | --- |
| `tests/logic.test.js` | Şifre çözme efekti, HUD yüzde sayacı (sıfıra bölme ve sınır dışı değerler dahil), açılış sayacı |
| `tests/i18n.test.js` | Sayfadaki her metnin TR ve EN karşılığı var; HTML'deki Türkçe metin sözlükle birebir aynı; dil seçimi kuralları; EN'den TR'ye dönünce sayfa birebir eski hâline gelir |
| `tests/site.test.js` | Teknoloji şeridi düz ve hep akar; "Projeler" adı; açılış bilgilerinde üniversite adı yok |
| `tests/security.test.js` | Her sayfada CSP var, `unsafe-inline`/`unsafe-eval` yok, her satır içi betik ve stil hash ile izinli; `innerHTML`, `eval`, `document.write` kullanılmaz; yeni sekme bağlantıları `noopener`; `localStorage` engelliyse (gizli mod) site çökmez |
| `tests/legal.test.js` | KVKK metninin zorunlu başlıkları; site çerez yazmaz; `localStorage` yalnız `lang` anahtarını kullanır; ana sayfa ve yasal sayfa hiçbir dış sunucudan dosya yüklemez; yüklenen her yerel dosya diskte var; fontlar Türkçe karakterleri kapsar |

Son gruptaki testler bilinçli olarak katıdır. Siteye çerez, yeni bir `localStorage` anahtarı ya da bir CDN/analitik betiği eklenirse test kırmızıya döner. Böyle bir değişiklikte önce `legal.html` metnini güncelle, sonra testi.

## Metin ve çeviri düzenleme

Çevrilen her metnin HTML'de bir anahtarı vardır:

```html
<h2 data-i18n="ai.h">Bağlamı okuyan ajanlar</h2>
<nav aria-label="Ana menü" data-i18n-aria="nav.aria">
```

Bir metni değiştirmek için:

1. `js/i18n.js` içinde anahtarın `tr` ve `en` değerlerini değiştir.
2. `index.html` içindeki Türkçe metni `tr` değeriyle aynı yap. Sayfa önce Türkçe açılır; ikisi farklıysa test uyarır.
3. `npm test`

Yeni bir metin eklerken HTML öğesine `data-i18n="yeni.anahtar"` ver ve anahtarı iki dile de ekle. Çevrilmemiş bir metin kalırsa `tests/i18n.test.js` hangisi olduğunu yazar.

`legal.html` gibi uzun metinlerde sözlük yerine `lang="tr"` ve `lang="en"` blokları kullanılır; seçili dil dışındaki blok gizlenir.

## Gizlilik tasarımı

- **Dış istek yok.** Yazı tipleri ve Three.js `vendor/` klasöründen gelir. Ziyaretçinin IP adresi yalnız barındırıcıya (GitHub Pages) ulaşır.
- **Çerez yok.** Tarayıcıda saklanan tek şey dil tercihidir: `localStorage` içinde `lang` (`tr` veya `en`). Sunucuya gönderilmez.
- **İçerik Güvenlik Politikası (CSP).** Her sayfada yalnız kendi alan adından ve hash'i bilinen satır içi betiklerden kod çalışır; enjekte edilen bir betik tarayıcıda engellenir. Satır içi bir `<script>` veya `<style>` değiştirince `npm run csp` çalıştır.
- **Analitik ve takip yok.** Bu yüzden çerez onay penceresine gerek yoktur.
- Ayrıntılar: [KVKK aydınlatma metni](https://baranakgull.github.io/legal.html#kvkk) ve [çerez politikası](https://baranakgull.github.io/legal.html#cerez).

## Erişilebilirlik

- İşletim sisteminde "hareketi azalt" açıksa animasyonlar, şerit, açılış sayacı, şifre çözme ve kamera hareketleri durur.
- Tüm bağlantılar ve dil düğmesi klavyeyle kullanılabilir, odak çerçevesi görünür.
- Şifre çözme sırasında başlığın gerçek metni `aria-label` ile ekran okuyuculara verilir.
- Dekoratif katmanlar (3D tuval, HUD, imleç) `aria-hidden` ile ekran okuyuculardan gizlenir.
- Özel imleç yalnız fareli cihazlarda görünür.

## Yayın ve CI

- **Yayın:** `main` dalı GitHub Pages ile doğrudan https://baranakgull.github.io/ adresinde yayınlanır. Build adımı yoktur.
- **CI:** Her PR'da ortak [`baranakgull/.github`](https://github.com/baranakgull/.github) akışı çalışır: `ci / Tests` (`npm test`) ve `ci / Security` (Gitleaks, `npm audit`).
- **Dependabot:** npm paketleri ve GitHub Actions için haftalık güncelleme önerir.
- **Dal kuralı:** `main` dalına değişiklikler PR ile gelir; dal silinemez ve zorla push yapılamaz.

## Lisanslar

- Sitenin kendi kodu ve metinleri: © 2026 Baran Akgül. Tüm hakları saklıdır.
- Three.js: MIT lisansı, `vendor/three/LICENSE`.
- Bricolage Grotesque ve Instrument Sans: SIL Open Font License 1.1, `vendor/fonts/LICENSE-*`.
