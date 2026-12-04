# Değişiklik Günlüğü

## 2026-12-04

### Eklendi
- Profil kartına commit sayısı, son 30 gün, depo ve dil sayısı, 52 haftalık commit grafiği ve dil dağılımı geri geldi. Arka planda hareketli yıldız görseli, sis ve ağ animasyonu var.
- Müzik oynatıcısına kapak, önceki ve sonraki düğmeleri, parça listesi ve parça bitince sıradakine geçme eklendi.

### Değiştirildi
- Discord bannerı kartın üstüne tam oturtuldu, profil resmi bannerın alt kenarına bindirildi.
- `scripts/generate.mjs` artık `assets/profile-card.svg` dosyasını üretiyor.

### Düzeltildi
- Sitedeki sis neredeyse görünmüyordu; akan iki duman katmanıyla değiştirildi.
- Discord durumu ilk istek başarısız olsa da canlı bağlantıdan alınıyor; özel durum ile etkinlik birlikte gösteriliyor.
- Yayından sonra tarayıcıda eski CSS ve JavaScript kalmaması için dosya adreslerine sürüm eklendi.

### Önceki değişiklikler

- GitHub profil kartı sitenin koyu ve sisli temasına uyarlandı. Sitedeki görünür yapımcı yazısı kaldırıldı.
- Sis hareketi görünür hâle getirildi. Discord bannerı yukarı alındı, bilgi kutuları eşitlendi ve özel durum emojisi eklendi. Rozet yazısı ve ana kartın eğilmesi kaldırıldı.
- Terminal ve müzik oynatıcısı aynı eksende, aralarında boşluk kalacak şekilde hizalandı.
- Açılır Discord profili ve arka plan etiketleri kaldırıldı. Ana karta canlı Discord bilgileriyle birlikte hafif hareketli sis eklendi.
- GitHub Actions, Discord profilini ve erişilebilen görselleri altı saatte bir indirip Pages üzerinden yayımlıyor.
- Sitenin yapımcı bilgisi 0x10e olarak görünür hâle getirildi.
- Arka plan etiketleri GitHub depolarında kullanılan C#, JavaScript, Python ve HTML ile değiştirildi ve okunaklı düğmeler olarak düzenlendi.
- Müzik oynatıcısı sitenin tasarımına uyarlandı. Discord kartı gerçek durumu, etkinliği, doğrulanabilen rozetleri ve verilen bannerı gösteriyor.
- Steam profili sabit SteamID64 bağlantısıyla sosyal bağlantılara eklendi.
- Kaynak tasarımdan gelen Space Grotesk yazı tipi ve geçiş eğrileri için CSS denetimine dosyaya özel istisnalar eklendi.
- Discord adı ve profil resmi siteyle eşitlendi. Discord bannerı sağlandığında ana kartta ve profil penceresinde gösteriliyor.
- Arka plan animasyonu daha küçük, bulanıklığı önceden işlenmiş bir videoya dönüştürüldü. Sekme gizlendiğinde arka plan videosu duruyor.
- CAL & PAR ve DALE yerel oynatıcıya eklendi. Profil kartı bağlantılı Discord hesabının görünen adını kullanıyor.
- Depo, kişisel site ve profil görselleri 0x10e adına taşındı. GitHub ve Pages bağlantıları güncellendi.
- GitHub kullanıcı adı 0x10e olarak değiştiği için profil, site bağlantıları ve GitHub API adresleri güncellendi.
- Discord kartı canlı durum yokken doğrulanmış profile bağlantı veriyor. GIF arka planı bulanıklaştırıldı, Anılar ve GitHub Projeleri panelleri kaldırıldı.
- YouTube oynatıcısı kaldırıldı. Dosya listesi doldurulduğunda yerel müzik siteye girişte çalıyor.
- Giriş ipucu ve albüm yazısı büyütüldü. Kapak yüklenemediğinde 0x10e simgesi, Discord resmi alınamadığında profil etiketi gösteriliyor.
- Örnek portföy 0x10e’e uyarlandı. GitHub Pages sitesine kişisel bağlantılar, Discord kartı ve özel GIF arka planı eklendi.
- Müzik oynatıcısı her yenilemede 13 Killoki’nin ANARKYEVENHIGHER albümünden farklı bir parça seçiyor.
- Profil README’si kişisel siteye ve sosyal hesaplara açılan kısa bir görünüme indirildi.

## 2026-11-28

### Eklendi
- Apple tarzında açılış bölümü: renk geçişli "0x10e." başlığı ve arkasında yavaşça hareket eden ışıklar.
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
- Eski `stats.svg` kartı ve README'deki ayrı "0x10e" başlığı (isim karta taşındı).
