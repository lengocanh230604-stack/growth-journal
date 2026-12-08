// v5 (1 Dec 2026, from Muse's video pack + Hoai's asks): gym body-part pop-ups, Body tracker (BMI), English feedback +
// weekly summary, and the Ask Muse button. Loaded before the main script; everything here runs only when called.
// PRIVACY: body data (S.body) and English feedback (plan.fb) live only in this browser, like ticks and the CV.

// ---------- infographic helpers (for fixed advice that doesn't change): icon tiles, step flow, skip → do instead ----------
const igTiles = items => `<div class="ig">${items.map(([ic, t, short, more]) => more
  ? `<details class="igt"><summary><span class="igi" aria-hidden="true">${ic}</span><b>${esc(t)}</b><span class="muted">${esc(short)}</span><span class="igm">more ▾</span></summary><p class="muted">${esc(more)}</p></details>`
  : `<div class="igt"><span class="igi" aria-hidden="true">${ic}</span><b>${esc(t)}</b><span class="muted">${esc(short)}</span></div>`).join('')}</div>`;
const igFlow = (label, steps, sep = '→', c = 'var(--cook)') => `<div>${label ? `<b class="muted">${label}</b>` : ''}<div class="flw" style="--c:${c}">${steps.map(([ic, t, ask]) =>
  `<span class="fst ${ask ? 'ask' : ''}"><span aria-hidden="true">${ic}</span>${esc(t)}</span>`).join(`<span class="arr" aria-hidden="true">${sep}</span>`)}</div></div>`;
// poster = title banner + illustrated panels + footer (like an infographic you'd find online); pc = poster colour
const poster = (kick, title, body, pc = 'var(--cook)', foot = '') => `<section class="poster" style="--pc:${pc}"><div class="ph"><div class="kick">${kick}</div><h3>${title}</h3></div>
  <div class="pb">${body}</div>${foot ? `<div class="pf">${foot}</div>` : ''}</section>`;
const igSwap = items => `<div class="ig">${items.map(([ic, t, skip, instead]) => `<div class="igt"><span class="igi" aria-hidden="true">${ic}</span><b>${esc(t)}</b>
  <span class="igno">✕ ${esc(skip)}</span><span class="igyes">✓ ${esc(instead)}</span></div>`).join('')}</div>`;
const GYM_FACTS = [['🎯', 'No spot-reducing', 'Ab work = stronger core, not a smaller belly.'], ['🧘', 'Stretching won\'t shrink muscle', 'It helps flexibility and recovery.'], ['💪', 'Light weights don\'t bulk', 'Bulk needs heavy loads + extra food + years.']];
const GYM_MYTHS = ['Sit-ups burn belly fat', 'Stretching shrinks muscle', 'Weights make women bulky'];
const GYM_WORRY_IC = ['🦵', '⌛', '🏋️', '💪', '🚺'];
const GYM_FORMULA_IG = [['🪶', 'Light weights'], ['🔁', 'More reps'], ['↕️', 'Full range'], ['🚶', 'Low-impact cardio'], ['🧘', 'Stretch after'], ['🍲', 'Food + sleep']];

// ---------- gym: toolbar + body-part pop-up ----------
const GYM_ORDER = ['belly', 'face', 'legs', 'arms', 'glutes', 'back', 'full', 'stretch'];
const gymGoal = () => S.goals.find(x => x.plan?.kind === 'gym');
const ytFrame = (id, title) => `<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/${esc(id)}" title="${esc(title)}" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
const gymBar = () => `<div class="chips">${GYM_ORDER.map(k => `<button class="chip" style="--c:var(--skills)" data-act="sheet" data-id="gym:${k}">${esc(GYM[k].n)}</button>`).join('')}</div>`;
function gymTop() { // the gym intro: toolbar, ground rules (shown once, here), what to avoid, then the Body card
  return `<div class="card"><h3>Body parts: videos, notes, food</h3><p class="muted">Tap one. Free videos, no login.</p>${gymBar()}</div>
  ${poster('Gym ground rules', 'Myth vs fact', igTiles(GYM_FACTS.map((f, i) => [f[0], '✕ ' + GYM_MYTHS[i], '✓ ' + f[2], GYM_RULES[i][1]])), 'var(--skills)', 'Tap a panel for the science.')}
  ${poster('Toned, not bulky', 'Want to avoid a look?', igSwap(GYM_WORRIES.map((w, i) => [GYM_WORRY_IC[i], ...w])), 'var(--study)')}
  ${poster('The formula', 'How toning really works', igFlow('', GYM_FORMULA_IG, '+', 'var(--skills)'), 'var(--life)', 'No exercise burns fat from one spot.')}
  ${bodyCard()}`;
}
function vGym(k) {
  const P = GYM[k], F = GYM_FOOD[P.food], g = gymGoal();
  const vid = ([t, by, src, dur, note]) => `<div class="card vcard"><div class="row wrap"><span class="tag" style="--c:${src.yt ? 'var(--skills)' : 'var(--side)'}">${src.yt ? 'Full follow-along' : 'Quick demo · TikTok'}</span><span class="muted">${esc(dur)}</span></div>
    <h3 style="margin:6px 0 2px">${esc(t)}</h3><div class="muted">${esc(by)}</div><p style="margin:6px 0">${esc(note)}</p>
    ${src.yt ? ytFrame(src.yt, t) : ext(src.tk, 'Open on TikTok ↗')}</div>`;
  return `<div class="chips scroll">${g ? `<button class="chip" data-act="sheet" data-id="plan:${g.id}">‹ Workout plan</button>` : ''}${GYM_ORDER.map(x => `<button class="chip ${x === k ? 'on' : ''}" style="--c:var(--skills)" data-act="sheet" data-id="gym:${x}">${esc(GYM[x].n)}</button>`).join('')}</div>
  <h2 style="margin:12px 4px 4px">${esc(P.title)}</h2>
  ${P.v.map(vid).join('')}
  <div class="card"><h3>Notes for you</h3><p><b>How:</b> ${esc(P.how)}</p><p><b>Avoid:</b> ${esc(P.avoid)}</p>${P.honest ? `<p><b>Honest:</b> ${esc(P.honest)}</p>` : ''}</div>
  <div class="card"><h3>Food: ${esc(F.t)}</h3><p class="muted">${esc(F.note)} Tap a dish to open its recipe in the Kitchen.</p>
    ${F.items.map(([t, why, dish]) => `<button class="frow" data-act="dish" data-id="${dish}"><span class="grow"><b>${esc(t)}</b><span class="muted" style="display:block">${esc(why)}</span></span><span class="muted">${esc(DISHES.find(d => d.id === dish)?.vi || '')} ›</span></button>`).join('')}</div>
  <div class="card"><h3>Recipe video</h3><div class="muted">${esc(F.video[0])} · ${esc(F.video[1])}</div>${ytFrame(F.video[2], F.video[0])}</div>`;
}

// ---------- Body tracker (BMI): a rough guide, never a scoreboard ----------
const body = () => S.body ||= {h: 0, log: []};
const bmiOf = (kg, h) => h ? kg / (h / 100) ** 2 : 0;
const bmiCat = b => b < 18.5 ? 'underweight' : b < 25 ? 'healthy range' : b < 30 ? 'overweight' : 'obese range';
const bodyLog = () => [...body().log].sort((a, b) => a.d.localeCompare(b.d));
function bmiTrend() { // direction over weeks: latest vs the entry about 4 weeks before (or the first one)
  const L = bodyLog().filter(e => e.kg), B = body(); if (L.length < 2 || !B.h) return '';
  const last = L[L.length - 1], cut = addDays(last.d, -28), ref = [...L].reverse().find(e => e.d <= cut) || L[0];
  const d = bmiOf(last.kg, B.h) - bmiOf(ref.kg, B.h);
  return Math.abs(d) < 0.2 ? '→' : d > 0 ? '↗' : '↘';
}
function spark(pts, label) { // small line chart, neutral colours; pts = [[date, value]]
  if (pts.length < 2) return '';
  const W = 600, H = 140, P = 24, xs = pts.map(p => new Date(p[0] + 'T12:00').getTime()), ys = pts.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs) || x0 + 1, y0 = Math.min(...ys) - 0.5, y1 = Math.max(...ys) + 0.5;
  const X = t => P + (W - 2 * P) * (x1 === x0 ? 0.5 : (t - x0) / (x1 - x0)), Y = v => H - P - (H - 2 * P) * (v - y0) / (y1 - y0);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(xs[i]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}" style="width:100%;height:auto;display:block">
    <path d="${d}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    ${pts.map((p, i) => `<circle cx="${X(xs[i]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="4" fill="var(--accent)"/>`).join('')}
    <text x="${P}" y="14" font-size="13" fill="var(--soft)">${esc(label)}</text>
    <text x="${P}" y="${H - 4}" font-size="12" fill="var(--soft)">${nice(pts[0][0])}</text><text x="${W - P}" y="${H - 4}" font-size="12" fill="var(--soft)" text-anchor="end">${nice(pts[pts.length - 1][0])}</text></svg>`;
}
function bodyCard() {
  const B = body(), L = bodyLog(), last = [...L].reverse().find(e => e.kg), b = last && B.h ? bmiOf(last.kg, B.h) : 0;
  const lo = B.h ? (18.5 * (B.h / 100) ** 2).toFixed(1) : '', hi = B.h ? (24.9 * (B.h / 100) ** 2).toFixed(1) : '';
  const wh = L.filter(e => e.waist || e.hip);
  return `<div class="card"><h3>Body</h3>
    <p class="muted">BMI is a rough guide, not a verdict: it can't tell muscle from fat and says nothing about fitness. Look at the direction over weeks, not one day. Weigh in at most once a week, same time of day. Stays only in this browser.</p>
    <div class="row wrap"><span class="grow">Height (cm)</span><input type="number" id="b-h" min="100" max="230" step="0.5" value="${B.h || ''}" aria-label="Height in cm"><button class="btn ghost" data-act="bodyh">Save</button></div>
    ${b ? `<p style="margin:12px 0 4px"><b style="font-family:var(--serif);font-size:1.4rem">BMI ${b.toFixed(1)}</b> <span class="muted">${bmiCat(b)} ${bmiTrend()}</span></p>
      <div class="muted">Healthy weight range for your height: ${lo}–${hi} kg (BMI 18.5–24.9).</div>` : `<p class="muted">${B.h ? 'Add a weigh-in below to see your BMI.' : 'Add your height once, then a weigh-in.'}</p>`}
    ${B.h ? spark(L.filter(e => e.kg).map(e => [e.d, +bmiOf(e.kg, B.h).toFixed(1)]), 'BMI over time') : ''}
    ${spark(wh.filter(e => e.waist).map(e => [e.d, +e.waist]), 'Waist (cm)')}${spark(wh.filter(e => e.hip).map(e => [e.d, +e.hip]), 'Hip (cm)')}
    <h3 style="margin-top:12px">Add a weigh-in</h3>
    <div class="bgrid"><label>Date<input type="date" id="b-d" value="${TODAY()}"></label><label>Weight (kg)<input type="number" id="b-kg" min="25" max="250" step="0.1"></label>
      <label>Waist (cm, optional)<input type="number" id="b-w" min="40" max="200" step="0.5"></label><label>Hip (cm, optional)<input type="number" id="b-hip" min="40" max="200" step="0.5"></label></div>
    <button class="btn" data-act="bodyadd">Add</button>
    ${L.length ? `<details style="margin-top:10px"><summary class="row" style="cursor:pointer;min-height:44px"><span class="grow">All entries (${L.length})</span><span class="muted">tap</span></summary>
      ${[...L].reverse().map(e => `<div class="wk"><b style="width:56px">${nice(e.d)}</b><span class="grow">${[e.kg && e.kg + ' kg', e.waist && 'waist ' + e.waist, e.hip && 'hip ' + e.hip].filter(Boolean).join(' · ')}</span><button class="x" data-act="bodydel" data-id="${e.id}" aria-label="Delete entry">✕</button></div>`).join('')}</details>` : ''}</div>`;
}
function bodyToday() { // Today: latest BMI + arrow only
  const B = body(), last = [...bodyLog()].reverse().find(e => e.kg), g = gymGoal();
  if (!last || !B.h) return '';
  return `<div class="row muted" style="margin-top:6px">Body: BMI ${bmiOf(last.kg, B.h).toFixed(1)} ${bmiTrend()}${g ? ` <button class="linkbtn" data-act="sheet" data-id="plan:${g.id}">open</button>` : ''}</div>`;
}

// ---------- English: feedback with examples per practice type + weekly summary ----------
const FB = {
  speaking: {n: 'Speaking', areas: ['Fluency', 'Vocabulary', 'Grammar', 'Pronunciation'], day: 0,
    ex: ['I go to there last year and I very like it.', 'I went there last year and I really enjoyed it.', 'past tense']},
  writing: {n: 'Writing', areas: ['Task response', 'Coherence', 'Vocabulary', 'Grammar'], day: 1,
    ex: ['This problem is very big in society.', 'This issue has become increasingly serious in many societies.', 'word range']},
  listening: {n: 'Listening', areas: ['Numbers / spelling', 'Missed a paraphrase', 'Accent', 'Lost my place', 'Other'], day: 2, miss: 1,
    ex: ['Q7: wrote 15', '"Fifty" has the stress on FIF-; "fifteen" on -TEEN. Listen for the stress.', 'numbers']},
  reading: {n: 'Reading', areas: ['True/False/Not Given trap', 'Missed a paraphrase', 'Scanned too fast', 'Ran out of time', 'Other'], day: 3, miss: 1,
    ex: ['Q5: answered TRUE (answer: NOT GIVEN)', 'The text says "many", the question says "most": the text never says most.', 'T/F/NG']},
  words: {n: 'Words', areas: ['Collocation'], day: 4, word: 1,
    ex: ['pose a risk', 'Unsupervised social media use may pose a risk to adolescents\' wellbeing.', 'Leaving the gate open poses a risk to the dog.']},
};
let fbType = null, fbKind = 'fix';
const engGoal = () => S.goals.find(x => x.plan?.kind === 'english');
const fbList = g => g.plan.fb ||= [];
function fbDefault(g) { // today's task type: Sat full section = the skill in the task text; Sun review = speaking
  const w = wday(TODAY()); if (w === 5) { const t = planTask(g)?.t || ''; return ['listening', 'reading', 'writing', 'speaking'].find(k => t.toLowerCase().includes(k)) || 'reading'; }
  return Object.keys(FB).find(k => FB[k].day === w) || 'speaking';
}
const fbToday = g => fbList(g).some(e => e.d === TODAY());
function fbLine(e) {
  const T = FB[e.type];
  if (T.word) return `<b>${esc(e.mine)}</b><div class="muted">Formal: ${esc(e.better)}</div><div class="muted">Everyday: ${esc(e.why)}</div>`;
  if (e.kind === 'good') return `<span class="tag" style="--c:var(--skills)">went well</span> <b>${esc(e.area)}</b>: ${esc(e.mine)}`;
  return T.miss ? `<span class="tag" style="--c:var(--life)">${esc(e.area)}</span> ${esc(e.mine)}<div class="muted">Why: ${esc(e.better)}</div>`
    : `<span class="tag" style="--c:var(--life)">${esc(e.area)}</span>${e.tag ? ` <span class="muted">${esc(e.tag)}</span>` : ''}<div>“${esc(e.mine)}” → <b>“${esc(e.better)}”</b></div>`;
}
function fbCard(g) {
  const k = fbType || fbDefault(g), T = FB[k], today = fbList(g).filter(e => e.d === TODAY());
  const kind = T.word ? 'word' : T.miss ? 'fix' : fbKind;
  const tags = [...new Set(fbList(g).map(e => e.tag).filter(Boolean))];
  const inp = (id, label, ph) => `<label class="field"><b>${label}</b><input type="text" id="${id}" placeholder="${esc(ph)}"></label>`;
  return `<div class="card" id="fb"><h3>Feedback with examples</h3>
    <p class="muted">After the task: what went well, and each mistake with the better version. Not a score. Muse's Friday feedback goes here too (and paste the whole thing in "Log today").</p>
    <div class="chips">${Object.entries(FB).map(([x, t]) => `<button class="chip small ${x === k ? 'on' : ''}" style="--c:var(--study)" data-act="fbtype" data-id="${x}">${t.n}</button>`).join('')}</div>
    ${today.length ? today.map(e => `<div class="wk" style="display:flex"><span class="grow">${fbLine(e)}</span><button class="x" data-act="fbdel" data-id="${e.id}" aria-label="Delete">✕</button></div>`).join('') : '<p class="muted"><b>Add feedback</b> for today\'s task below.</p>'}
    ${T.word || T.miss ? '' : `<div class="chips"><button class="chip small ${kind === 'fix' ? 'on' : ''}" data-act="fbkind" data-id="fix">A mistake to fix</button><button class="chip small ${kind === 'good' ? 'on' : ''}" data-act="fbkind" data-id="good">Went well</button></div>`}
    ${T.word ? '' : `<label class="field"><b>${T.miss ? 'Why I missed it (pattern)' : 'Area'}</b><select id="fb-a">${T.areas.map(a => `<option>${esc(a)}</option>`).join('')}</select></label>`}
    ${T.word ? inp('fb-m', 'Collocation', T.ex[0]) + inp('fb-b', 'Formal example sentence', T.ex[1]) + inp('fb-w', 'Everyday example sentence', T.ex[2])
      : T.miss ? inp('fb-m', 'Question + my answer', T.ex[0]) + inp('fb-b', 'Why I missed it, and the right answer', T.ex[1])
      : kind === 'good' ? inp('fb-m', 'Example of what went well', 'Used "although" and "which" naturally in Part 2')
      : inp('fb-m', 'My sentence', T.ex[0]) + inp('fb-b', 'Better version', T.ex[1]) + `<label class="field"><b>Mistake type (short, so repeats can be counted)</b><input type="text" id="fb-t" list="fb-tags" placeholder="${esc(T.ex[2])}"><datalist id="fb-tags">${['past tense', 'articles (a/the)', 'linking words', 'word range', 'plural -s', 'prepositions', 'pauses', ...tags].filter((x, i, a) => a.indexOf(x) === i).map(t => `<option value="${esc(t)}">`).join('')}</datalist></label>`}
    <button class="btn" data-act="fbadd" data-id="${g.id}">Add</button></div>`;
}
const FIX_DAY = {speaking: 'Mon (Part 2 record) and Fri (with Muse)', writing: 'Tue (Task 2 essay)', listening: 'Wed (TED summary)', reading: 'Thu (timed reading)'};
function weekSummary(g, wk) { // built only from what was logged that week; says so when there is not enough
  const E = fbList(g).filter(e => periodKey('w', e.d) === wk && e.type !== 'words'), good = E.filter(e => e.kind === 'good'), fix = E.filter(e => e.kind !== 'good');
  const top = (arr, key) => Object.entries(arr.reduce((m, e) => ((m[key(e)] ||= []).push(e), m), {})).sort((a, b) => b[1].length - a[1].length);
  const sun = g.plan.log?.[addDays(wk, 6)] || {}, bands = ['L', 'R', 'W', 'S'].filter(k => sun[k]).map(k => `${k} ${esc(sun[k])}`).join(' · ');
  const words = fbList(g).filter(e => periodKey('w', e.d) === wk && e.type === 'words').length;
  if (E.length < 3) return `<p class="muted">Not enough data this week (${E.length} feedback line${E.length === 1 ? '' : 's'}${words ? `, ${words} collocation${words === 1 ? '' : 's'}` : ''}). Add feedback after each task and this builds itself.</p>${bands ? `<p class="muted">Bands: ${bands}</p>` : ''}`;
  const reps = top(fix.filter(e => e.tag), e => e.tag.toLowerCase()).filter(([, l]) => l.length >= 2).slice(0, 3), weak = top(fix, e => e.type + '|' + e.area).slice(0, 3);
  const pick = reps[0] ? reps[0][1] : weak[0]?.[1], focus = pick ? (reps[0] ? `“${pick[0].tag}”` : `${FB[pick[0].type].n}: ${pick[0].area}`) : '';
  return `${bands ? `<p class="muted">Bands: ${bands}</p>` : ''}
    <p><b>Strengths</b></p>${good.length ? top(good, e => e.type + '|' + e.area).slice(0, 3).map(([k, l]) => `<div class="wk"><span class="grow">${esc(FB[l[0].type].n)} · ${esc(l[0].area)}: ${esc(l[l.length - 1].mine)}</span></div>`).join('') : '<p class="muted">No "went well" lines logged this week, so the journal can\'t name a strength.</p>'}
    <p><b>To improve</b></p>${weak.length ? weak.map(([k, l]) => { const e = l[l.length - 1]; return `<div class="wk"><span class="grow">${esc(FB[e.type].n)} · ${esc(e.area)} (${l.length}×): ${FB[e.type].miss ? esc(e.better) : `“${esc(e.mine)}” → “${esc(e.better)}”`}</span></div>`; }).join('') : '<p class="muted">No mistakes logged.</p>'}
    <p><b>Mistakes that repeated</b></p>${reps.length ? reps.map(([t, l]) => `<div class="wk"><span class="grow">${esc(l[0].tag)} (${l.length}×) → ${esc(l[l.length - 1].better)}</span></div>`).join('') : '<p class="muted">No mistake type repeated yet.</p>'}
    ${focus ? `<div class="card next" style="margin:10px 0 0"><span class="muted" style="color:inherit">One fix for next week</span><p>${esc(focus)}</p><div class="muted" style="color:inherit">Practise it on ${FIX_DAY[pick[0].type] || 'every task'}.</div></div>` : ''}`;
}
function summaryCard(g) {
  const wk = periodKey('w', TODAY()), weeks = [0, 1, 2, 3].map(i => addDays(wk, -7 * i)).filter((w, i) => i === 0 || fbList(g).some(e => periodKey('w', e.d) === w));
  return `<div class="card"><h3>Weekly summary</h3><p class="muted">Built from your logged feedback; Sunday is review day. Last 4 weeks.</p>
    ${weeks.map((w, i) => `<details ${i === 0 ? 'open' : ''} style="border-top:1px dashed var(--line);padding:4px 0"><summary class="row" style="cursor:pointer;min-height:44px"><b class="grow">${i === 0 ? 'This week' : 'Week of ' + nice(w)}</b><span class="muted">${nice(w)}–${nice(addDays(w, 6))}</span></summary>${weekSummary(g, w)}</details>`).join('')}</div>`;
}

// ---------- Ask Muse: a real link out (WhatsApp share or muse.ai), never a fake chat box ----------
const MUSE_ASK = [
  ['Give me today\'s plan', () => { const n = S.goals.filter(x => x.focus && x.area !== 'main' && x.area !== 'side').map(nextStep).filter(Boolean)[0];
    return `Muse, give me today's plan. My next step in the Growth Journal: ${n ? n.step.t : 'nothing waiting'}. Today's practice: ${practices().map(g => planOf(g).name).join(', ') || 'none'}.`; }],
  ['Update the journal', () => 'Muse, please ask Claude to update my Growth Journal: '],
  ['Review my week', () => 'Muse, review my week in the Growth Journal: what went well, and one thing to fix next week.'],
  ['Ask Muse anything', () => 'Muse, '],
];
function museInit() {
  const b = document.createElement('button'); b.id = 'museBtn'; b.className = 'museBtn'; b.textContent = 'Muse'; b.setAttribute('aria-label', 'Ask Muse'); b.setAttribute('aria-expanded', 'false');
  const p = document.createElement('div'); p.id = 'musePanel'; p.className = 'musePanel'; p.hidden = true; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Ask Muse');
  document.body.append(b, p);
  const show = on => { p.hidden = !on; b.setAttribute('aria-expanded', on); if (on) { p.innerHTML = musePanel(); p.querySelector('button')?.focus(); } else b.focus(); };
  b.onclick = () => show(p.hidden);
  p.addEventListener('click', e => { const t = e.target.closest('[data-m]'); if (!t) return; const [act, i] = t.dataset.m.split(':');
    if (act === 'close') return show(false);
    const txt = MUSE_ASK[+i][1]();
    if (act === 'wa') window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank', 'noopener');
    if (act === 'copy') navigator.clipboard?.writeText(txt).then(() => { t.textContent = 'Copied ✓'; }, () => prompt('Copy this:', txt)); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !p.hidden) show(false); });
}
const musePanel = () => `<div class="row"><h3 class="grow" style="margin:0">Ask Muse</h3><button class="x" data-m="close" aria-label="Close">✕</button></div>
  <p class="muted">WhatsApp opens with the message ready: pick your Muse chat and send. Muse answers there, and asks Claude to change the journal when needed (reload to see it).</p>
  ${MUSE_ASK.map(([n], i) => `<div class="mrow"><span class="grow">${esc(n)}</span><button class="btn" data-m="wa:${i}">WhatsApp</button><button class="btn ghost" data-m="copy:${i}">Copy</button></div>`).join('')}
  <a class="btn ghost" href="https://muse.ai" target="_blank" rel="noopener" style="width:100%;margin-top:8px">Open Muse on the web ↗</a>`;

// ---------- click actions (merged into the main handler) ----------
const xActs = (id, el) => ({
  dish: () => { cuisine = 'all'; selFoods = new Set(); selKinds = new Set(); sheet = 'kitchen'; openDish = id;
    setTimeout(() => document.querySelector(`#sheet [data-dish="${id}"]`)?.scrollIntoView({block: 'start'}), 0); },
  bodyh: () => { const v = +document.getElementById('b-h').value; if (v < 100 || v > 230) { alert('Height in cm, e.g. 160.'); return true; } body().h = v; },
  bodyadd: () => { const n = x => +document.getElementById(x).value || 0, d = document.getElementById('b-d').value || TODAY(), kg = n('b-kg'), waist = n('b-w'), hip = n('b-hip');
    if (!kg && !waist && !hip) { alert('Type a weight (or a waist / hip number) first.'); return true; }
    if (kg && (kg < 25 || kg > 250)) { alert('Weight in kg, e.g. 55.'); return true; }
    body().log.push({id: uid(), d, ...(kg && {kg}), ...(waist && {waist}), ...(hip && {hip})}); },
  bodydel: () => { if (confirm('Delete this entry?')) body().log = body().log.filter(e => e.id !== id); else return true; },
  fbtype: () => { fbType = id; },
  fbkind: () => { fbKind = id; },
  fbadd: () => { const g = S.goals.find(x => x.id === id), k = fbType || fbDefault(g), T = FB[k], v = x => (document.getElementById(x)?.value || '').trim();
    const e = {id: uid(), d: TODAY(), type: k, kind: T.word ? 'word' : T.miss ? 'fix' : fbKind, area: T.word ? 'Collocation' : v('fb-a'), mine: v('fb-m'), better: v('fb-b'), why: v('fb-w'), tag: T.miss ? v('fb-a') : v('fb-t')};
    if (!e.mine || (e.kind === 'fix' && !e.better) || (T.word && (!e.better || !e.why))) { alert(T.word ? 'Fill in the collocation and both example sentences.' : e.kind === 'good' ? 'Write the example of what went well.' : 'Fill in both boxes: yours and the better version.'); return true; }
    fbList(g).push(e); },
  fbdel: () => { const g = engGoal(); g.plan.fb = fbList(g).filter(e => e.id !== id); },
});
