# Gym Atlas

An installable Android web app (PWA) for the gym:

- **69 exercises** with animated illustrations (start ↔ end), front/back muscle maps, step-by-step form cues and a "what to avoid" list (with a correct-vs-wrong picture for the big lifts).
- **Browse by muscle group → specific muscle** (e.g. Glutes → upper/side glute vs lower/main glute) or **by equipment** (barbell, dumbbells, machine, cable, floor, bench, band…).
- **Recommended weight**: a starting estimate from your bodyweight, sex and experience, then progressive suggestions from your own log (+2.5/5 kg once you hit the top of the rep range).
- **Workout calendar**: load a ready-made plan (Glutes & Quads Day, Push, Pull, …) or your own plan onto any day, or build a custom workout on the spot.
- **Logging**: enter the weight and reps for every set and see what you did last time, set by set.
- Works offline. All data stays on the phone (export/import a backup from Profile).

No build step and no dependencies. It's plain HTML/CSS/JS.

## Run it on this PC

```powershell
node tools/serve.mjs
```

Then open http://localhost:5391. `tools/gallery.html` shows every exercise illustration for checking poses.

## Put it on your Android phone

A PWA has to be served over **HTTPS** before Chrome will install it. The easiest free options:

1. **GitHub Pages**: push this folder to a GitHub repository, then go to *Settings → Pages → Deploy from branch → main / root*. You get a URL like `https://<you>.github.io/gym-atlas/`.
2. **Netlify Drop**: open https://app.netlify.com/drop and drag this folder onto the page.

On the phone, open that URL in **Chrome**, tap **⋮ → Add to Home screen → Install**. It then opens full-screen like a normal app and works without signal in the gym.

> After changing any file, bump `VERSION` in `sw.js` so phones pick up the update.

## Adding or editing exercises

Everything lives in `js/data.js`:

- `MUSCLES` / `GROUPS`: muscle names and the group they belong to.
- `EXERCISES`: one object per exercise: equipment, primary/secondary muscles, reps, recommended-weight ratios (`rec.std` = working weight as a fraction of bodyweight for beginner / intermediate / advanced), steps, mistakes, and the `fig` pose.
- `TEMPLATES`: the ready-made plans.

A `fig` describes two poses (`s` start, `e` end). Each pose gives the pelvis position `P`, torso angle `t` (−90 = upright, 180 = lying on the back), and where the hands (`W1`) and ankles (`A1`) or toes (`T1`) should be. Arms and legs are solved automatically, so the animation keeps limb lengths constant. `bad` adds the "don't do this" picture.

## Files

| Path | What it is |
| --- | --- |
| `index.html`, `css/app.css` | App shell and styles |
| `js/app.js` | Screens: library, exercise page, calendar, day log, plans, profile |
| `js/data.js` | Exercise database and ready-made plans |
| `js/figure.js` | Illustration and animation engine |
| `js/bodymap.js` | Front/back muscle maps |
| `js/store.js` | Local storage, history, weight suggestions |
| `sw.js`, `manifest.webmanifest`, `icons/` | Offline support and install metadata |
| `tools/` | Dev server, icon generator, illustration gallery |
