# Growth Journal (v3, 1 Dec 2026)

A calm, pastel journal with real, measurable goals. Works offline, no account, nothing paid.

## Open it
- **Online (phone or laptop): https://lengocanh230604-stack.github.io/growth-journal/** (add it to your phone's home screen: Share → Add to Home Screen).
  The page text is public (repo github.com/lengocanh230604-stack/growth-journal), but your ticks, diary and job status stay only in the browser you use. Each device has its own data: use Backup → restore to move it.
  To update the site after a change: `cd ~/growth-journal && git add -A && git commit -m update && git push` (live in about 1 minute).
- Easiest: double-click `index.html` (opens in your browser).
- Or run a tiny server: `python3 -m http.server 5196 --directory ~/growth-journal` and go to http://localhost:5196
  (Use the same way each time: data is saved per browser and per address.)

## Files
- `index.html`: the app (tabs, saving, backup).
- `jobs.js`: the side-job list (copied from `~/flexible-side-jobs-tracker/v4/data.js`, 30 Nov 2026; IELTS invigilator + CDU marking updated with Muse's 1 Dec news). Edit here to add or fix jobs.
- `kitchen.js`: 54 dishes (33 Vietnamese + 21 Filipino/Thai/Korean/Japanese/Chinese/Malaysian, picked for soups, sinigang, fried fish, chicken soups) and the ingredient list. Add a dish = add one object.
- `mainjobs.js`: the main job board (15 Darwin roles: social work path, stretch, transferable, CV), checked 1 Dec 2026.
- `index-v1.html`: the old version, kept for reference.

## What's inside
- **Toolbar = 4 places only:** Today, Tracks, Routines, Diary. Boards belong to their track and open as a pop-up sheet (✕, Esc or tap outside to close).
- **Focus**: at most 3 tracks are active (Muse: too many goals at once drains Hoai). The rest sit in "Parked for later" at the bottom of Tracks; open a track to Park it or Focus on it.
- **Today**: the most urgent next step from your focus tracks, on a deep-plum card with a **Start 10 min** timer (for getting started), mood, today's routine, what's coming up, a Jobs card (opens either board), Kitchen card, last 30 days.
- **Tracks**: SMART goals with *Done when*, a deadline and dated stages. Areas: **Main job**, **Side jobs**, **Skills** (IELTS, swimming, ice skating, cooking), **Life admin** (visa + OSHC).
  - Main job track → **Main job board**: 15 Darwin roles tagged Social work path / Stretch me (with what it trains) / Transferable / Good on CV.
  - Side jobs track → **Side job board**: the 29 jobs from the side-jobs tracker.
  - Both boards: next job to try, status (Applied / Interview / Working / Not for me), follow up after 7 days, "move on?" after 21, hours across all jobs vs 48 a fortnight, add your own job.
  - Cooking track → **Kitchen**: tap what you have (+ kind), filter Soups & fried fish / favourites / cuisine, ★ to pin favourites (they stay on top), steps, YouTube shorts / TikTok / Instagram reels links, "I cooked this" counts toward the monthly goal.
- **Routines**: real chores and checks ("edit me" = change to yours). **Diary**: one page a day.
- **⇩ (top right)**: backup, restore, kitchen goal, start fresh.

## Data and backups
- Saved in this browser (localStorage key `growth-journal-v2`). Download a backup now and then.
- First open after the update: the v1 diary pages, moods and theme carry over; the v1 example tracks/habits are replaced.
- **Old backups still import**: v1 brings back diary pages and moods only; v2 keeps everything and gets the boards + cooking track added; v3 restores everything.

## Good to know
- "edit me" = Muse didn't know this part of Hoai's life (chores, skincare, swimming level). Change it in the app.
- Video links are YouTube/TikTok searches ("cách làm …"), so they always show real results.
- Self-check: open `index.html#selftest`, look in the browser console for "selftest done" and no FAIL lines.
- Research notes from v1: `RESEARCH.md`. Muse's profile of Hoai (personality, way of working, weak spots, strengths): `notes/muse-profile-2026-12-01.md`.

## Notion version
Private page "Growth Journal": https://app.notion.com/p/428c52b2c69e81e69659e5ceff2f0b47
- Databases: **Goals** (Progress %), **Goal steps**, **Main job board** (Why, Trains, My status), **Side jobs**, **Kitchen (Vietnamese + more)** (Cuisine, Type, Favourite, Uses, Kinds; recipe inside), **Chores & checks**, **Diary**.
- The v1 databases (Tracks, Steps, Routines) and the old "Today" page are at the bottom, renamed "Old v1 …". Delete them when you're ready.
- Notion can't auto-reset ticks, do the hours check or the auto next step; those stay on the website.
