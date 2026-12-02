# Baran Akgül — portfolyo

AI, otomasyon ve siber güvenlik portfolyosu. Canlı: https://baranakgull.github.io/

Tek sayfa, build adımı yok. Three.js ve fontlar `vendor/` içinde gömülü; site hiçbir dış sunucuya istek atmaz.

```
npm ci
npm test          # Vitest
npm run vendor    # three.js ve fontları node_modules'tan vendor/ altına yeniden kopyalar
```
