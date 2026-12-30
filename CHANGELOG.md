# Değişiklik günlüğü

## 2026-12-30

- The profile README is in English, including the labels in the charts. Its header is now the filled hexagon tunnel of the site, and links and downloads are hexagon buttons in the project colours (`button-*.svg`).
- Redesigned the whole site. The first screen is a moving hexagon tunnel that follows the pointer and the bass of the music. Scrolling opens every project full screen out of a hexagon, with moving screens: Rustproof and Android Lab play their recordings, OnyxColor has a saturation slider that recolours the panel, OnyxDPI splits passing packets.
- One layout replaces the two random ones and the entry curtain; music starts only from the play button. The previous site is kept in the git tag `backup-2026-12-30-hexagon-site`.
- Projects on the site have Turkish and English texts and colours in `scripts/projects.json`. New projects appear by themselves with a default scene.
- The 404 page matches the new design, and local copies of the site no longer count as visitors.
- Replaced the Anarky logo everywhere: the README header has twisting nested hexagons and a name that decodes from hex digits, the site has a 0x mark (an x inside a hexagon). The previous state is kept in the git tag `backup-2026-12-30`.
- README covers are now animated from the real app recordings, with a still version for reduced motion. Added Android Lab.
- Project statistics update themselves: every public repository with a release is listed with its version, downloads, commits and last 30 days. The yearly chart is coloured by project.
- The site lists the same projects in both layouts, in Turkish and English, and in the terminal (`projects`). Its pages can now scroll on short screens.
- The refresh runs every hour, commits only when a number changed and no longer counts its own commits.
- Rebuilt the profile README: a transparent header, a cover with real screenshots and a download link for Rustproof, OnyxColor and OnyxDPI, and a compact activity chart. Header and chart follow GitHub's light and dark themes.
- The statistics scripts and workflow now produce `header-*.svg` and `activity-*.svg` instead of the single profile card and link buttons.
- Removed the images the README no longer uses: the old profile card, link buttons, `bento-*`, `hero-*` and `background.webp`.

## 2026-12-13

- Toplu tetiklemede kuyruktaki işlerin eski kart sürümünden başlayıp çakışması giderildi; güncel `main` kart üretilmeden önce alınıyor.
- Profil kartındaki depo, commit, dil ve etkinlik verileri için commit sonrası otomatik yenileme ve altı saatlik ek kontrol eklendi.
- Diğer depolardan profil kartını yenileyen küçük GitHub Actions tetikleyicisi ve ayrı erişim anahtarı kurulumu eklendi.
- GitHub sorgusu profil sahibine bağlandı; depo listesi 100 kayıtla sınırlı kalmayacak şekilde sayfalandırıldı.
- Profil verileri güncellendi; özel depoların okunması için gereken anahtar ve sayaçların kapsamı belgelendi.
