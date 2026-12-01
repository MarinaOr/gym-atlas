# Gym Atlas

An installable Android web app (PWA) for the gym:

- **101 exercises** (including machines like pec deck, reverse pec deck, machine row, shoulder press, hip thrust and kickback machines, and bar work: pull-ups, chin-ups, negatives, scapular pull-ups, dead hang, hanging knee/leg/oblique raises and toes-to-bar, and cardio: treadmill, bike, elliptical, rowing machine, stair climber, jump rope) with 3D images of the start and end position (switch to the animated drawing on any exercise page), front/back muscle maps, step-by-step form cues and a "what to avoid" list with a correct-vs-wrong picture side by side for every exercise.
- **Browse by muscle group → specific muscle** (e.g. Glutes → upper/side glute vs lower/main glute) or **by equipment** (barbell, dumbbells, machine, cable, floor, bench, band…).
- **Focus options** for 12 exercises (e.g. Bulgarian split squat: glutes vs quads, cable crossover: upper/mid/lower chest, dips: chest vs triceps). Each option has its own illustrated position, muscle map and setup cues, and is remembered in plans, workouts and history.
- **Recommended weight**: a starting estimate from your bodyweight (or, with smart-scale data, your lean mass), sex and experience, then progressive suggestions from your own log (+2.5/5 kg once you hit the top of the rep range).
- **Smart-scale import** (Profile): CSV exports from Zepp Life / Mi Fit, Renpho, Withings, Fitdays and similar apps (English or Spanish column names), or manual entries.
- **Plans**: ready-made plans in 4 to 20-exercise versions, a generator (muscle groups + 4 to 20 exercises + your equipment + optional cardio at the start or end), and a swap button to replace any single exercise. Swapping in a ready-made plan saves your own copy.
- **Follow-along warm-up and stretching**: one page each, with every move animated in 3D, its steps, and a timer that walks you through the moves (get-ready countdown, "switch sides" cue, sound and vibration, screen stays on).
- **Warm-up & stretching**: every workout day gets a warm-up (light cardio, mobility and activation drills, ramp-up sets for the first heavy lifts) and a stretching cool-down, picked for the muscles that day trains. 27 drills and stretches, each with an animated figure and instructions.
- **Workout calendar**: load a plan onto any day, generate one, or build a custom workout on the spot.
- **Logging**: weight and reps are pre-filled with the suggestion or last time's numbers, the same for every set ("All sets" row), and you can change any set. Last time's values are shown set by set.
- **Workout time**: every plan and workout shows how long it takes: the sets, 2–3 minutes of rest between sets, setting up each exercise, warm-up and stretching.
- **Cardio** is logged as minutes and distance (km, or miles with lb) and counted separately in Stats.
- **Workout day**: finished exercises turn gray, a celebration pops up when the whole workout is done, press and hold an exercise for 2 seconds to move it, and copy a workout to another day (weights start from last time, with an "↑ Ready to increase" hint when you have earned it).
- **Machine setup tips** for 39 machine and cable exercises (seat, pads, handles, pulley height).
- **Your own difficulty rating** per exercise (tap the Difficulty badge), used everywhere in the app.
- **Stats tab**: workouts per week, streak, sets/reps/volume, trained muscle areas on a body map, progression per exercise, personal records and training days, for 4 weeks / 3 months / a year / all time.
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

## 3D images

The 3D images are rendered in Blender 5 (free) with the MPFB add-on, from the same poses as the drawings:

```
node tools/export-poses.mjs
blender -b --gpu-backend opengl -P tools/blender/render.py -- [exercise ids, comma separated] --out img/ex
node tools/list-renders.mjs
```

Leave out the ids to render everything (about 25 minutes). An exercise without images falls back to the drawing.

## Files

| Path | What it is |
| --- | --- |
| `index.html`, `css/app.css` | App shell and styles |
| `js/app.js` | Screens: library, exercise page, calendar, day log, plans, stats, profile |
| `js/data.js` | Exercise database and ready-made plans |
| `js/figure.js` | Illustration and animation engine |
| `js/bodymap.js` | Front/back muscle maps |
| `js/store.js` | Local storage, history, weight suggestions, difficulty ratings |
| `js/plangen.js`, `js/plancheck.js` | Plan generator and plan/week checks |
| `js/mobility.js` | Warm-up and stretching routines |
| `js/setup.js` | Machine setup tips |
| `js/stats.js` | Stats dashboard numbers |
| `js/timing.js` | Workout time estimate |
| `js/faults.js` | The common mistake shown for each exercise |
| `js/scale.js` | Smart-scale CSV and screenshot import |
| `sw.js`, `manifest.webmanifest`, `icons/` | Offline support and install metadata |
| `img/ex/`, `js/renders.js` | 3D images (start and end of every exercise and focus option) and the list of which exist |
| `tools/` | Dev server, icon generator, illustration gallery |
| `tools/blender/`, `tools/export-poses.mjs`, `tools/list-renders.mjs` | 3D image pipeline (see "3D images") |
