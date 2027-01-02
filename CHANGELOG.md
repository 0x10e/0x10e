# Changelog

## 2027-01-02

- Only `pages.yml` publishes the site now, so a statistics commit no longer puts an older Discord profile back. `profile-stats.yml` starts it after each commit with new numbers.

## 2027-01-01

- The numbers in the README refresh every 15 minutes on GitHub itself, for every project, without the delays of scheduled runs (`.github/workflows/profile-timer.yml`).
- Browsers that had opened the site before load its new scripts and styles, so Edgewise and Umbrify show their scenes there too.
- Umbrify, a Spotify client for the desktop, joins the README and the site, with its own cover, section and icon among the gliding ones.
- Edgewise, a taskbar and file window for Windows, joins the README and the site, with its own cover, section and icon among the gliding ones. Only own commits count, as Edgewise is built on Smooth by others.
- New look for the README and the site: no more hexagons. The README header and the first screen of the site show the name next to the gliding icons of the apps, drawn as vectors (`docs/assets/img/projects/*.svg`). Buttons, slider thumbs and commits are squircles.
- The site, its documentation and the workflow names are in English only; release notes show their English part.
- Removed the music player with its songs and the terminal from the site.
- New transitions on the site: the fisheye stays for three sections; in the others the colour changes and every phone, window, row and line of text leaves and comes by itself. They follow the scrolling smoothly.
- Removed the section with Rustproof's exercises from the site.
- The app screens of Rustproof and OnyxDPI on the site and in the README covers are in English. The Rustproof recordings no longer come from its repository, because those are in Turkish.
- Link, download and source code buttons have icons and more space between them.
- The site uses ink, paper and one blue; other colours belong to the projects. The shapes on click and the bouncing bars are gone.
- The activity chart shows the current calendar year in front of the previous one and moves to a new year by itself. Dates from another year show that year.
- Every push is checked on GitHub: script syntax, drawing the images, and the files the page loads (.github/workflows/check.yml).
- Private repositories no longer count anywhere: commits, repositories and languages come from public repositories only.

## 2026-12-30

- The README refreshes right after a release or a push in Rustproof, Android Lab, OnyxColor and OnyxDPI (`scripts/profile-refresh.yml`).
- The site shows a new release within a minute; an older kept answer is only used when GitHub does not answer. Open pages look again by themselves.
- The commit chart in the README no longer lists the projects, so new projects cannot overflow it.
- Removed the colour game and the name rings from the site.
- Every section of the site opens with its own effect: hexagon with fisheye, filling plate, building blocks, colour bands, torn packets, blind, honeycomb, three lights, water ripple and a spinning triangle. An effect left in the middle finishes by itself (`docs/assets/js/effects.js`, `deck.js`).
- The site plays by itself after 40 seconds without input, or with the button at the top; any input ends it. Music never starts by itself.
- The colour game has ten rounds and a result. New sections: Rustproof's animated exercises, the latest releases with their notes, and a name turned into coloured rings that can be downloaded. Sections can be reached from the lines at the left edge and with the arrow keys.
- New Rustproof recordings (1.3.2) in the README cover and on the site; the site now loads them from the Rustproof repository, so they stay current.
- New app versions show up faster: the README refresh runs every 15 minutes instead of every hour, and the site reads version, downloads and release date live from GitHub.
- Every section of the site now comes out of a hexagon through a fisheye lens that flattens as it opens (not in Safari, which only gets the hexagon). The scrollbar is hidden.
- New sections: a year of commits as a honeycomb with one hexagon per commit (`docs/assets/activity.json`, written by the hourly refresh), and a game about guessing hex colours.
- The music player starts closed. The hexagon opens and minimises it, the cross stops the music and closes it; the panel shows the sound around a play button, the time and the track list.
- The contact section shows the Discord status text with its emoji. Removed the design credit from the page; it stays in `docs/README.md` and `docs/LICENSE`.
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

- Fixed queued runs that started from an old version of the card and collided; the newest `main` is pulled before the card is made.
- The repository, commit, language and activity data of the profile card refresh after a commit, with another check every six hours.
- Added a small GitHub Actions trigger that refreshes the profile card from other repositories, with its own access token.
- The GitHub query is tied to the profile owner, and the repository list is paged so it does not stop at 100.
- Updated the profile data; documented the token for private repositories and what the counters include.
