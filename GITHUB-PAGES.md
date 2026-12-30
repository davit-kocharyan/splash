# Splash on GitHub Pages

Repository: https://github.com/davit-kocharyan/splash
Website: https://davit-kocharyan.github.io/splash/

## One-time setup

In GitHub, open Settings → Pages → Build and deployment → Source and select **GitHub Actions**. The repository must have Pages available under its current visibility and plan.

The `Publish Splash` workflow runs on every push to `main`, and can also be started from the Actions tab. It installs dependencies, builds the complete static game, and publishes it using GitHub's Pages deployment actions. No deployment secret or custom server is required.

## Everyday updates

Edit this project's source and artwork, then commit and push to `main`:

```sh
git add .
git commit -m "Describe the game change"
git push origin main
```

The public site updates after the build and deployment finish. Committing without pushing does not publish anything. Feature branches do not deploy; merging them into `main` does. A build failure leaves the previous published version in place.

## Build output

```sh
npm ci
npm run build:pages
```

The ready-to-publish site is written to `pages-dist/`. Relative URLs support the `/splash/` path. Generated files and dependencies stay out of source control. Runtime WebP artwork, AAC music, fonts, licenses, and the loading screen are included; unused PNG/WAV originals are retained only in the source project.

`npm run build:hosting` continues to produce the separate upload ZIP. Browser saves remain local to the browser and site address; the leaderboard still uses demo opponents and a local player score.
