# Profil istatistikleri

`generate.mjs`, GitHub'dan güncel verileri alır; `assets/card-data.json`,
README görsellerini (`assets/header.svg`, `assets/button-*.svg`, açık ve koyu temalı `assets/stats-*.svg` ile `assets/activity-*.svg`),
README'deki proje listesini ve sitenin kullandığı `docs/assets/projects.json` ile `docs/assets/activity.json` dosyalarını üretir.
`build-card.mjs` yalnızca kayıtlı veriyi yeniden çizer; GitHub verilerini yenilemez.

## Projeler

Sürüm (release) yayımlamış her herkese açık depo listeye kendiliğinden girer; sürüm, indirme, commit ve
son 30 gün grafiği GitHub'dan okunur. README'de `<!-- projeler: ... -->` ile `<!-- /projeler -->` arası her
çalışmada yeniden yazılır, orayı elle değiştirmeyin.

Sıra, renk, kapak, simge ve metinler `scripts/projects.json` içindedir. Orada olmayan bir proje ad, GitHub
açıklaması ve sayılarla gösterilir. Kapak için `assets/<cover>-anim.webp` ve hareketsiz `assets/<cover>.webp`,
sitedeki hareketli sahne için `docs/assets/js/projects.js` içindeki `SCENES` listesine kayıt ekleyin.

## Otomatik yenileme

`.github/workflows/profile-stats.yml`, profil deposunun `main` dalına commit
geldiğinde veya başka bir depodan tetiklendiğinde çalışır ve güncel kartı
`main` dalına commit olarak kaydeder. Her 15 dakikada bir ek kontrol yapılır; sayılar değişmediyse commit oluşmaz.
Actions sayfasındaki **Profil istatistiklerini güncelle → Run workflow**
ile elle başlatılabilir. GitHub zamanlanmış işleri yoğunlukta geciktirebilir.

Depo ayarlarında **Secrets and variables → Actions → New repository secret**
altına `PROFILE_STATS_TOKEN` ekleyin. Bu anahtar `0x10e` hesabındaki tüm
sayılacak depolara, özel depolar dahil, okuma erişimi sağlamalıdır.
Fine-grained PAT kullanılıyorsa tüm depolar seçilmeli ve **Contents: Read-only**
izni verilmelidir. Standart `GITHUB_TOKEN` yalnızca bu depoya eriştiği için
diğer özel depoları sayamaz. Anahtarı dosyaya veya commit'e yazmayın.
Kartı kaydetmek için iş akışının kendi `GITHUB_TOKEN` anahtarı kullanılır.

## Diğer depolardaki commitlerle yenileme

`scripts/profile-refresh.yml` dosyasını diğer depoların varsayılan dalına
`.github/workflows/profile-refresh.yml` olarak ekleyin. Her push ve yayımlanan her sürüm (release) bu küçük işi
çalıştırır; iş de profil deposundaki `profile-stats.yml` işini başlatır.
Her kaynak depoya `PROFILE_REFRESH_TOKEN` adlı Actions sırrı eklenmelidir.
Bu anahtar için yalnızca `0x10e/0x10e` deposuna **Actions: Read and write**
izni olan ayrı bir fine-grained PAT yeterlidir; diğer depoların koduna erişmesi gerekmez.
Yeni oluşturulan depolara da aynı dosya ve sır eklenmelidir.

Önce profil deposundaki iş akışı ve `PROFILE_STATS_TOKEN`, ardından kaynak
depolardaki sırlar ve tetikleyiciler kurulmalıdır. İlk toplu kurulumdaki istekler
merkezi iş kuyruğunda birleştirilebilir. GitHub'ın iş kuyruğu ve görsel önbelleği nedeniyle
kartın görünür biçimde değişmesi biraz gecikebilir.

Profil kartının otomatik commit'i `GITHUB_TOKEN` ile gönderildiği için kendisini
yeniden tetiklemez. Birden fazla depodan eşzamanlı istek gelirse merkezi iş
kuyruğu bunları birleştirerek son veriyi yeniden hesaplar.

## Sayıların kapsamı ve yerel kontrol

Fork olmayan, hesaba ait depolar sayılır. Commit sayısı bu depoların varsayılan
dallarındaki tüm commitleri kapsar (bu betiğin otomatik commitleri hariç); GitHub katkı takvimiyle aynı ölçüm değildir.
Başka bir dala gönderilen commit, varsayılan dala birleştiğinde sayıya eklenir.
Son 30 gün ve 52 haftalık grafik bu commitlerin tarihlerinden hesaplanır.
Özel depo adları ve commit mesajları karta yazılmaz.

GitHub CLI ile giriş yaptıktan sonra `node scripts/generate.mjs` verileri yeniler.
`PROFILE_OWNER` verilmezse `0x10e` kullanılır. `node scripts/build-card.mjs`
GitHub'a bağlanmadan aynı veriden kartın yeniden üretilebildiğini kontrol eder.
