# Profile statistics

`generate.mjs` reads the current data from GitHub and writes `assets/card-data.json`, the README images (`assets/header.svg`, `assets/button-*.svg`, and `assets/stats-*.svg` and `assets/activity-*.svg` for the light and dark theme), the project list in the README, and `docs/assets/projects.json` and `docs/assets/activity.json` for the site. `build-card.mjs` only draws the saved data again.

## Projects

Every public repository with a release joins the list by itself. Version, downloads, commits and the chart of the last 30 days come from GitHub. The part of the README between `<!-- projects: ... -->` and `<!-- /projects -->` is rewritten on every run, so do not edit it by hand.

Order, colours, covers, icons and texts are in `scripts/projects.json`. A project that is not in there is shown with its name, GitHub description and numbers. The icons (`icon`, in `docs/assets/img/projects/`) also appear in the README header and on the first screen of the site. A cover needs `assets/<cover>-anim.webp` and a still `assets/<cover>.webp`. For a moving scene on the site, add an entry to `SCENES` in `docs/assets/js/projects.js`.

## Automatic updates

`.github/workflows/profile-stats.yml` runs on every push to `main` and when another repository starts it, and commits the new images to `main`. It is also scheduled every 15 minutes, though GitHub often delays scheduled runs. Without changed numbers there is no commit. To start it by hand, use **Update profile statistics → Run workflow** on the Actions page.

It needs the secret `PROFILE_STATS_TOKEN` (**Secrets and variables → Actions → New repository secret**). Only public repositories are read, so the token needs no access to private ones. Never write it into a file or commit. The images are committed with the workflow's own `GITHUB_TOKEN`, which does not start the workflow again. After such a commit it starts `.github/workflows/pages.yml`, so the site gets the new numbers.

`pages.yml` is the only thing that publishes the site, together with the current Discord profile. This needs **Settings → Pages → Source: GitHub Actions**; with "Deploy from a branch", every push would publish the older Discord profile from the repository.

`.github/workflows/profile-timer.yml` starts it every 15 minutes without that delay: it waits with the wait timer of the environment `profile-timer` (**Settings → Environments**, 15 minutes), then starts the update and itself again. To stop it, disable the workflow on the Actions page.

## Updates from other repositories

Copy `scripts/profile-refresh.yml` to `.github/workflows/profile-refresh.yml` on the default branch of the other repository. Every push and every published release then starts `profile-stats.yml` here. Each of those repositories needs the Actions secret `PROFILE_REFRESH_TOKEN`: a fine-grained token with **Actions: Read and write** for `0x10e/0x10e` only. New repositories need the same file and secret.

Several requests at once are merged by the queue. GitHub caches images, so a change can take a little while to show.

## What is counted

Public repositories of the account that are not forks; private ones are in no number. Commits are those on the default branches, without the automatic commits of this script, so the number differs from GitHub's contribution calendar. The charts use the dates of these commits. The activity chart shows this year in front of last year and moves to a new year by itself.

With the GitHub CLI signed in, `node scripts/generate.mjs` updates everything locally. `PROFILE_OWNER` is `0x10e` unless set.
