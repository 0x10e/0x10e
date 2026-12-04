# Değişiklik Günlüğü

## 2026-12-04

- Örnek portföy Efes’e uyarlandı. GitHub Pages sitesine kişisel bağlantılar, Discord kartı ve özel GIF arka planı eklendi.
- Müzik oynatıcısı her yenilemede 13 Killoki’nin ANARKYEVENHIGHER albümünden farklı bir parça seçiyor.
- Profil README’si kişisel siteye ve sosyal hesaplara açılan kısa bir görünüme indirildi.

## 2026-11-28

### Eklendi
- Apple tarzında açılış bölümü: renk geçişli "Efes." başlığı ve arkasında yavaşça hareket eden ışıklar.
- Dil dağılımını gösteren, saat uygulamalarındaki gibi iç içe üç halka.

### Değiştirildi
- İstatistikler "bento" düzeninde yuvarlak köşeli kutulara ayrıldı; açık ve koyu tema renkleri yenilendi.
- Profil küçültüldü: görseller daha dar gösteriliyor, bölümler yaklaşık yarı yükseklikte.
- `scripts/generate.mjs` artık tek kart yerine iki görsel (açılış, istatistikler) üretiyor ve sayılar güncellendi.

### Kaldırıldı
- Eski `card-dark.svg` ve `card-light.svg` kartları.
- Gün içinde eklenen `claude-context-handoff` proje kartı ve alttaki imza satırı.

## 2026-11-16

### Değiştirildi
- Profil kartı baştan tasarlandı: isim ve kullanıcı adı artık kartın içinde, dört istatistik kutusu, son 52 haftanın commit grafiği ve altın tonlarında dil dağılımı çubuğu var.
- Karttaki sayılar güncellendi; eski kart 14 depo / 133 commit gösteriyordu, gerçek değerler GitHub'dan çekilerek yazıldı.
- Kart artık GitHub'ın açık ve koyu temasına göre otomatik olarak uygun sürümü gösteriyor.

### Eklendi
- `scripts/generate.mjs`: kartı güncel GitHub verileriyle yeniden üretir (`node scripts/generate.mjs`).

### Kaldırıldı
- Eski `stats.svg` kartı ve README'deki ayrı "Efes" başlığı (isim karta taşındı).
