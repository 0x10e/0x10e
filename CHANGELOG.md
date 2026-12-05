# Değişiklik Günlüğü

## 2026-12-05

### Değiştirildi
- README'deki düz bağlantılar, kartla uyumlu ışıklı düğmelere dönüştü.

### Değiştirildi
- Alttaki ses dalgası artık çalan şarkının gerçek sesine göre hareket ediyor; yuvarlak, parlak çubuklarla çiziliyor ve tema rengini alıyor.

### Değiştirildi
- Profil kartı toparlandı: parçacıklar ve tarama ışığı kaldırıldı, sütunlar parlaklaştı, ay adları ve "Diğer" dil payı eklendi, ışık çizgileri kenardan taşmıyor.
- Sitenin sekme simgesi ve paylaşım görseli NoLyric logosu oldu.

### Düzeltildi
- Fare hareket edince ekran kenarında kayan açık şerit.

### Eklendi
- Terminaldeki `theme` komutu artık arka planı, logoyu, kartı ve oynatıcıyı da boyuyor; `ocean` ve `gold` temaları eklendi.

### Kaldırıldı
- Sağ tık menüsündeki "Arka Planı Değiştir" seçeneği.

### Değiştirildi
- Site arka planında artık bulanık video yerine dönen 3D yıldız ve görsel videosunun kendi dumanı var.

### Eklendi
- Sitenin sağ üstüne dönen 3D logo; arka plana kayan yıldızlar, yükselen toz ve nabız gibi atan ışık.

### Düzeltildi
- Discord bannerı bot anahtarı olmadan güncelleniyor: banner kimliği dcdn.dstn.to servisinden alınıyor.

### Eklendi
- GÜZEL İDDİALAR I parçası eklendi. Sitede her girişte bu parça çalıyor ve bitince başa dönüyor; kapağa ya da parça adına basınca diğerleri listeleniyor.

### Düzeltildi
- Hareketli (GIF) Discord bannerı büyük olduğunda eşitleme hata vermesin diye görsel boyutu sınırı 4 MB yerine 10 MB oldu.

### Eklendi
- Kart fareye doğru kayıyor, üzerindeyken daha çok eğiliyor; içindeki katmanlar derinlik hissiyle oynuyor, imleci izleyen kenar ışığı ve tıklama halkası var.
- Karta hafif süzülme, bannerda gezen ışık, içeriklerin sırayla gelmesi ve parlayan ad efekti eklendi.
- Profil kartına şarkının basına göre parlama, profil resmi çevresinde dönen halka, daha belirgin ışık yansıması ve düğme parlaması eklendi.
- Sitedeki profil kartı açılırken küçükten büyüyor, ardından fare konumuna göre eğiliyor.
- Commit grafiğine dalga parıltısı, ışık halesi, tarama ışığı, uçuşan parçacıklar ve sis eklendi; dil çubuğu ile ayraç çizgilerinde ışık geziyor.

### Kaldırıldı
- Sitedeki akan duman (sis) katmanları.
- Grafik sütunlarının üstündeki commit sayıları.
- Profil kartındaki "Discord & Otomasyon" yazısı.

### Değiştirildi
- Sitedeki profil kartı masaüstünde biraz küçültüldü.
- Profil kartı sadeleştirildi. Durağan yıldız yerine görsel videosundan alınan, şarkı sözü içermeyen ve kesintisiz dönen arka plan kullanılıyor.

### Eklendi
- Commit grafiğinde her haftanın commit sayısı sütunun üstünde yazıyor.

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
