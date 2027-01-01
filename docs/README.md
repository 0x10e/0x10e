# 0x10e kişisel sitesi

[Canlı site](https://0x10e.github.io/0x10e/)

Projeler `assets/projects.json` dosyasından gelir; bu dosyayı `scripts/card.mjs` yazar. Sırayı, renkleri ve metinleri `scripts/projects.json` içinde değiştir. Her projenin hareketli sahnesi `assets/js/projects.js` içindeki `SCENES` listesinde, görselleri `assets/scenes/` klasöründedir. Sahnesi olmayan proje iç içe squircle şekilleriyle gösterilir.

Commit kareleri `assets/activity.json` dosyasından gelir; onu da `scripts/card.mjs` yazar.

Her bölümün açılış efekti `assets/js/effects.js` içindedir; hangi bölümün hangisini kullandığı `assets/js/deck.js` içindeki `EFFECT` listesinde yazar. Site 40 saniye dokunulmazsa kendi kendine oynar (`assets/js/autoplay.js`).

Yerel müzik kullanmak için yayımlama izni olan ses dosyalarını `assets/audio/` klasörüne ekleyip `tracks.json` listesine `{"title":"Parça adı","file":"parca.mp3"}` biçiminde kaydet. Parçalar karışık sırayla, ziyaretçi müzik çaları açıp oynat düğmesine basınca çalar. Boş listede oynatıcı gizlenir.

GitHub Actions altı saatte bir Discord profil resmini ve herkese açık profil verisini indirir. Lanyard canlı durumu ve etkinliği sağlar. Discord bannerının da otomatik eşitlenebilmesi için isteğe bağlı olarak `DISCORD_BOT_TOKEN` adlı GitHub Actions sırrına bir Discord bot anahtarı eklenebilir. Lanyard banner bilgisi vermediğinde sağlanan görsel kullanılır.

Sitenin ilk sürümünün özgün tasarımı ve kaynak kodu [Zodi4c (zodi4ctvn)](https://github.com/zodi4ctvn) tarafından oluşturuldu. Bu kişisel uyarlama [kaynak deponun koşulları](./LICENSE) kapsamında yayımlanır.
