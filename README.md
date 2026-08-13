# Full Plate

A personal nourishment tracker: daily check-ins, a 9-week rotating meal
plan, a weekly HEB shopping list, weight trend, and a streak counter.
Built as a PWA, so it installs to a phone home screen with no App Store
needed.

## Run it locally

```
npm install
npm run dev
```

## Put it on GitHub (ask Claude Code to do this)

From inside this folder, tell Claude Code:

> Initialize a git repo, commit everything, create a GitHub repo called
> full-plate, and push.

Claude Code has git built in and can do all of that from the terminal
in one go.

## Get it onto your phone

The easiest free option is **GitHub Pages**:

1. Ask Claude Code: "Add a GitHub Actions workflow that builds this
   Vite app and deploys it to GitHub Pages on every push to main."
2. Once it's deployed, GitHub gives you a URL like
   `https://yourusername.github.io/full-plate/`.
3. Open that URL in Safari (iPhone) or Chrome (Android) on your phone.
4. Tap the Share button, then **Add to Home Screen**.

That's it. It'll sit on your home screen with its own icon and open
full-screen like a regular app. Everything you log is stored right on
your phone (`localStorage`), nothing is sent to a server.

## Notes

- The app data does not sync between devices. If you use it on your
  phone and your laptop, they'll each have their own separate log.
- Icons live in `public/icon-192.png` and `public/icon-512.png` if you
  ever want to swap them for something else.
