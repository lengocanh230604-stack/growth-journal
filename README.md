# Growth Journal (v9, 8 Dec 2026)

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
- `plans.js`: the skill-plan template + ready-made plans (English/IELTS, home workouts, swimming, ice skating, cooking, driving, other). Add a skill = add one preset. All links checked 1 Dec 2026, all free.
- `cv.js`: the CV + cover letter editor (no personal text inside).
- `extras.js`: gym body-part pop-ups, Body/BMI card, English feedback, Ask Muse.
- `inbox.js`: Quick capture (+), Inbox, Today's tasks card, weekly review, search, backup nudge.
- `glance.js`: the "At a glance" tile page.
- `skin.js`: the Skin page (routine, check-in, progress, products). Only general steps live here; your check-ins, photos and products stay in the browser.
- `notes/cv-master.js`: PRIVATE master CV + letter. Git-ignored, never online; the laptop copy loads it into the browser once.
- `notes/seed-private.js`: PRIVATE starting tracks, chores and job status (used for a new journal or "Start fresh" on the laptop). Git-ignored. Online, a new journal starts from generic "edit me" examples instead.
- `index-v1.html`: the old version, kept for reference.

## What's inside
- **Toolbar = 4 places only:** Today, Tracks, Routines, Diary. Boards belong to their track and open as a pop-up sheet (✕, Esc or tap outside to close).
- **Focus**: at most 3 tracks are active. The rest sit in "Parked for later" at the bottom of Tracks; open a track to Park it or Focus on it.
- **Today**: the most urgent next step from your focus tracks, on a deep-plum card with a **Start 10 min** timer (for getting started), mood, today's routine, what's coming up, a Jobs card (opens either board), Kitchen card, last 30 days.
- **Tracks**: SMART goals with *Done when*, a deadline and dated stages. Areas: **Main job**, **Side jobs**, **Skills** (IELTS, swimming, ice skating, cooking), **Life admin** (papers, budget).
  - Main job track → **Main job board**: 15 Darwin roles tagged Social work path / Stretch me (with what it trains) / Transferable / Good on CV.
  - Side jobs track → **Side job board**: the 29 jobs from the side-jobs tracker.
  - Both boards: next job to try, status (Applied / Interview / Working / Not for me), follow up after 7 days, "move on?" after 21, hours across all jobs vs 48 a fortnight, add your own job.
  - Cooking track → **Kitchen**: tap what you have (+ kind), filter Soups & fried fish / favourites / cuisine, ★ to pin favourites (they stay on top), steps, YouTube shorts / TikTok / Instagram reels links, "I cooked this" counts toward the monthly goal.
- **Weekly skill plans** (v4): goal → weekly cycle → ONE task a day with a link and a timer → log + streak.
  - **Today's practice** shows at most 2 practices (now English + home workouts). Tap Done ✓; "plan + log" opens the plan.
  - **English (IELTS 8–8.5)**: Mon speaking Part 2 (record, compare with band 8), Tue Task 2 essay in 40 min + Write & Improve, Wed TED talk + 150-word summary, Thu timed reading passage, Fri 10 collocations + Part 2 with Muse (scored strictly), Sat one full timed section, Sun review + log bands L/R/W/S. Tasks rotate each week. Links: British Council IELTS Ready, IDP free tests, IELTS.org samples, Cambridge Write & Improve, IELTS Liz, E2 IELTS.
  - **Home workouts** (Health track): Darebee Foundation 30 days (Mon/Wed/Fri, the day number moves on by itself), low-impact cardio Thu (Fitness Blender / HASfit), Nike Training Club Sat, rest Tue + Sun. 3 a week keeps the streak. Food + sleep note each day. Honest rule: no spot-reducing belly fat.
  - **New skill = one tap**: Tracks → "New skill with a weekly plan" (Swimming, Ice skating, Cooking, Driving, Other). It links to your existing track if there is one (swim, skate and IELTS kept all their steps and ticks). Skills without a plan show "+ Weekly plan".
  - Streak = weeks in a row that hit the weekly target (a missed day never breaks it). Change any day under "Change the plan".
- **CV + cover letter** (v4): on both job boards, "CV + letter" / "Tailor my CV + letter" opens an editor for that job: the best-fitting roles move up (purple edge), live "x / 2 pages" meter with a red page-break line, yellow lines in the letter that still talk about the old job, + Bullet, + Role, Reset, Copy, Save as PDF. The master texts never change. On a phone (or a new browser): paste them once in "Master texts", or restore a backup from the laptop. They are stored only in that browser.
- **Skin** (v6): one line on Today (AM x/y · PM x/y · check-in · streak) opens a pop-up with 4 tabs:
  - **Routine**: morning, night and weekly ticks for a no-cream plan (gentle cleanse, serum, acne treatment the way your doctor said). Steps with a yellow tag (sun protection, lips, dry spots, exfoliation) = check with your doctor or pharmacist first. ✕ removes a step, type to add your own.
  - **Check-in** (30 sec): breakouts, new spots today?, where, oil, dry spots, irritation, sun; optional note and photo (made small, kept 4 weeks, only in this browser).
  - **Progress**: 4-week dots (skin + routine done), routine streak (3 in 4 steps = done), flare-ups and how many days they took to calm, and "What helped" (breakouts the day after the routine was done vs skipped; lots of sun vs none) once there are enough check-ins.
  - **Products**: what you use, its step and the date opened. Starts empty.
  - **Triggers**: tick "Anything today?" in the check-in (bad sleep, stress, period week, sweat, touching/picking, new product, skipped night cleanse, sugary/dairy food, heavy makeup, mask/phone on cheek). Over the last 8 weeks it shows how often new spots or many came within 2 days after each one, compared with other days (3+ days needed), plus how to avoid each trigger.
  - **Monthly**: this month vs last month (check-ins, breakouts, flare-ups, routine days) and what to change, picked by simple rules from your data (irritation → back to basics, dry spots, very oily, lots of sun, top trigger, routine too hard, see your doctor if sore). Products opened 6+ months ago get flagged. "Copy for Muse / doctor" copies a short summary. Today shows "monthly review ready" from the 1st until you tap Done.
  - **Posters** (infographics): advice that doesn't change is shown as posters (title banner, picture panels, a few words; tap a panel for the full reason): Guide = face map + routine flow + why each step + good habits; Triggers = 10 triggers & fixes; Gym = myth vs fact, avoid-a-look swaps, the formula. Helpers `poster`, `igTiles`, `igFlow`, `igSwap` in extras.js.
  - **Guide**: the recommended routine for oily, acne-prone skin with dry spots and sun exposure on a no-cream plan, why each step matters, product types to look for (no brands), tips, and when to see your doctor.
  - General skin care, not medical advice. The old "moisturiser" routines were removed from Routines.
- **Inbox + Quick capture** (v7): the **+** button (next to Muse) opens the Inbox with the capture box ready. One line + a type: Task / Waiting for / Idea / Learning / Note, optional date. Capture first, sort later: tick done, give a date, change the type, delete, or "Move into a track as a step" (lands in the stage the track is on now). Done items fold away.
  - **Learning**: topic, **how I'll use it** (the important one), key takeaway, source, optional track, review date (default 1 week). Due reviews show at the top of the Inbox and on Today; "Reviewed ✓" clears it.
  - **Search** (top of the Inbox, or Diary → 🔍 Search): diary pages, inbox + learning notes, track titles and steps. Tap a result to jump there.
  - **Today → "Tasks + waiting"**: overdue and due-today tasks (tick them right there), "Waiting for" older than 7 days ("check in?"), learning reviews; 3 lines at most, the rest in the Inbox. No projects, no dependencies, no time tracking (on purpose).
- **Weekly review** (v7, 10 min): Today shows it on Sunday and Monday (Monday = last week); always in Diary → 🌿 Weekly review. Your week in numbers (track steps done, daily routine %, practice days, skin check-ins, overdue tasks, work hours), then 5 prompts: 3 wins / what I avoided / what I learned about myself / next week's focus (3 at most) / what to stop. "A good week can just mean you got through it." Saved per week; "Copy for Muse" copies it. Track steps ticked from v7 on carry the date they were done.
- **At a glance** (v9): ▦ (top right) or "▦ Everything at a glance" on Today opens one page of tiles: this month's calendar (● deadlines, green = diary written; tap a day = that diary page), My day (mood, energy, routine ring, steps/practice/tasks), Next steps (job steps stay "🔒 Personal check-in"), Focus tracks with %, Inbox counts, Practice + skin, latest evidence / well done, a Start 10 min timer, Kitchen. Read-only: tap a tile to open the editable place.
- **v8 (ChatGPT's "growth system" brief, kept small):**
  - **Evidence of becoming**: + → type 🌱 Evidence: one line + what it shows (competence, independence, leadership, emotional maturity, resilience, other). Diary → 🌱 My evidence lists them (a count per quality, no scores); the weekly review shows that week's evidence. Not part of the to-sort Inbox.
  - **Welcome back**: after 4+ days away, Today says "pick one thing" and can clear old task dates (the tasks stay in the Inbox).
  - **Energy (optional)** under mood: 🪫 Low folds Today down to routine, next step and tasks ("the minimum counts"); tap again to undo.
  - **End of day** (after 6 pm): "One thing I'm glad I did today", saved on that day's diary page (searchable).
- **Backup nudge** (v7): Today shows "save a backup?" when the last one is over 14 days old (or never). The backup page shows the last date and says it covers diary, tracks, inbox, reviews, CV text and skin photos.
- **Routines**: real chores and checks ("edit me" = change to yours). **Diary**: one page a day.
- **⇩ (top right)**: backup, restore, kitchen goal, start fresh.

## Data and backups
- Saved in this browser (localStorage key `growth-journal-v2`). Download a backup now and then.
- First open after the update: the v1 diary pages, moods and theme carry over; the v1 example tracks/habits are replaced.
- **Old backups still import**: v1 brings back diary pages and moods only; v2 keeps everything and gets the boards + cooking track added; v3 keeps everything and gets the weekly plans + home-workout track (once); v4 restores everything, including the CV texts and tailored copies. Any backup without skin data gets the Skin page added once; without an inbox, an empty Inbox is added once (`inboxAdded`).

## Good to know
- "edit me" = an example to change to your own in the app.
- Privacy: the repo is public, so public files hold only general text. Personal things (own tracks, CV, profile) live in `notes/` (git-ignored) or in the browser.
- Video links are YouTube/TikTok searches ("cách làm …"), so they always show real results.
- Self-check: open `index.html#selftest`, look in the browser console for "selftest done" and no FAIL lines.
- Research notes from v1: `RESEARCH.md`. Private notes: `notes/` (git-ignored).

## Notion version
Private page "Growth Journal": https://app.notion.com/p/428c52b2c69e81e69659e5ceff2f0b47
- Databases: **Goals** (Progress %), **Goal steps**, **Main job board** (Why, Trains, My status), **Side jobs**, **Kitchen (Vietnamese + more)** (Cuisine, Type, Favourite, Uses, Kinds; recipe inside), **Chores & checks**, **Diary**.
- The v1 databases (Tracks, Steps, Routines) and the old "Today" page are at the bottom, renamed "Old v1 …". Delete them when you're ready.
- Notion can't auto-reset ticks, do the hours check or the auto next step; those stay on the website.
