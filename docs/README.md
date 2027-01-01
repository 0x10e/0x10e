# The site of 0x10e

[Live site](https://0x10e.github.io/0x10e/)

The projects come from `assets/projects.json`, which `scripts/card.mjs` writes. Change their order, colours and texts in `scripts/projects.json`. The moving scene of each project is in the `SCENES` list of `assets/js/projects.js`, its images in `assets/scenes/`. A project without a scene gets nested squircles.

The commits come from `assets/activity.json`, also written by `scripts/card.mjs`.

The opening effect of each section is in `assets/js/effects.js`; the `EFFECT` list in `assets/js/deck.js` says which section uses which. After 40 seconds without input the site plays by itself (`assets/js/autoplay.js`).

GitHub Actions downloads the Discord picture and public profile every six hours. Lanyard gives the live status and activity. To keep the Discord banner in sync too, add a Discord bot token as the Actions secret `DISCORD_BOT_TOKEN`; without it a fallback image is used when Lanyard gives no banner.

The original design and source code of the first version of the site were made by [Zodi4c (zodi4ctvn)](https://github.com/zodi4ctvn). This personal adaptation is published under [the terms of the source repository](./LICENSE).
