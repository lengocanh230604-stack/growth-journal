// v6 (8 Dec 2026): Skin: routine (AM / PM / weekly), a 30-second daily check-in, 4-week progress, products.
// PRIVACY: S.skin (check-ins, photos, products) lives only in this browser and in backups you download. Never in git or Notion.
// General skin care, not medical advice. Defaults follow a no-cream plan (serum + acne treatment); borderline steps say "ask".
const SKIN_ASK = 'Check with your doctor or pharmacist first.';
const SKIN_STEPS = () => [ // [when, step, note, ask first?]
  ['am', 'Gentle cleanse: lukewarm water + a mild gel cleanser, 30 seconds, pat dry', 'Oily skin still wants gentle: scrubbing and hot water make more oil and more irritation.'],
  ['am', 'Serum', 'The one your doctor okayed. A thin layer.'],
  ['am', 'Acne treatment, the way your doctor said', 'Only the amount, order and time of day your doctor gave you.'],
  ['am', 'Sun protection before the car', 'Ask which sun product fits a no-cream plan: gel or fluid textures are options to ask about. Plus a hat, sunglasses and a windscreen shade.', 1],
  ['am', 'Lips: protect from sun and drying', 'A lip product with SPF is an option to ask about.', 1],
  ['pm', 'Wash off the day: gentle cleanse (oil + sun protection)', 'Same mild cleanser, a little longer if you wore sun protection.'],
  ['pm', 'Acne treatment, the way your doctor said', 'Skip this one if your doctor said mornings only.'],
  ['pm', 'Serum', 'A thin layer.'],
  ['pm', 'Dry spots: chin, around the eyes, lips', 'An extra thin layer of the hydrating serum on the dry chin. Eye area and lips: nothing new without asking.', 1],
  ['w', 'Fresh pillowcase (twice a week helps cheek spots)', ''],
  ['w', 'Wipe the phone screen (it touches your cheeks)', ''],
  ['w', 'Clean face towel and makeup brushes', ''],
  ['w', 'Gentle exfoliation, only if your doctor agrees', 'Skip it on irritated days, or if your doctor said no.', 1],
].map(([f, t, note, ask]) => ({id: uid(), f, t, note, ...(ask && {ask: 1})}));
const SKIN_TIPS = [
  ['Hands off', 'Picking or squeezing closed spots pushes them deeper and leaves marks. Let them calm down by themselves.'],
  ['New spots come and go', 'Breakouts often flare for a few days, then settle. Look at the 4-week view, not one bad morning.'],
  ['One new product at a time', 'Try it for 2 weeks before adding another one, so you know what helped (or what irritated).'],
  ['Sun in the car', 'Side windows still let in UVA. Shade, a hat and a windscreen shade help on long drives. Ask your doctor or pharmacist which sun product suits your plan.'],
  ['Uneven colour', 'Sun makes marks darker and slower to fade, so sun protection is the main help here.'],
];
const SKIN_Q = { // check-in: [label, options, many?]
  n: ['Breakouts', [['none', 'None'], ['few', 'A few'], ['many', 'Many']]],
  nw: ['New spots today?', [['no', 'No'], ['yes', 'Yes']]],
  where: ['Where', [['cheeks', 'Cheeks'], ['chin', 'Chin'], ['nose', 'Nose'], ['forehead', 'Forehead'], ['jaw', 'Jaw']], 1],
  oil: ['Oil', [['low', 'Low'], ['ok', 'Normal'], ['high', 'Very oily']]],
  dry: ['Dry spots', [['chin', 'Chin'], ['eyes', 'Around eyes'], ['lips', 'Lips']], 1],
  irr: ['Irritation', [['none', 'None'], ['mild', 'Mild'], ['sore', 'Red / sore']]],
  sun: ['Sun today', [['none', 'None'], ['some', 'Some'], ['lots', 'Lots']]],
};
const SKIN_SCORE = {none: 0, few: 1, many: 2};
const OLD_SKIN_ROUTINES = ['Morning skin: cleanser → moisturiser → SPF 50+ (edit me: my products)', 'Night skin: wash off sunscreen → moisturiser (edit me)'];
// migration (once per journal): add the skin section; drop the two old seed routines that said "moisturiser"
function addSkin(s) {
  if (s.skinAdded) return s;
  s.routines = (s.routines || []).filter(r => !OLD_SKIN_ROUTINES.includes(r.t));
  s.skin ||= {steps: SKIN_STEPS(), done: {}, log: {}, products: []};
  s.skinAdded = 1;
  return s;
}
const skin = () => (addSkin(S), S.skin);
let skinTab = 'routine', skinDate = null;

// ---------- routine ticks + progress maths ----------
const skSteps = f => skin().steps.filter(x => x.f === f);
const skKey = (f, d) => f === 'w' ? 'w:' + periodKey('w', d) : d;
const skDone = (x, d = TODAY()) => (skin().done[skKey(x.f, d)] || []).includes(x.id);
function skToggle(id, d = TODAY()) {
  const x = skin().steps.find(x => x.id === id); if (!x) return;
  const k = skKey(x.f, d), L = skin().done[k] ||= [];
  skin().done[k] = L.includes(id) ? L.filter(i => i !== id) : [...L, id];
}
function skDayDone(d) { // "routine done" = at least 3 in 4 of the AM + PM steps (one skipped step doesn't erase the day)
  const all = skSteps('am').concat(skSteps('pm'));
  return all.length > 0 && all.filter(x => skDone(x, d)).length / all.length >= 0.75;
}
function skStreak() { // days in a row; today counts once it is done
  let d = skDayDone(TODAY()) ? TODAY() : addDays(TODAY(), -1), n = 0;
  while (n < 3650 && skDayDone(d)) { n++; d = addDays(d, -1); }
  return n;
}
const skDays = (n = 28) => [...Array(n)].map((_, i) => addDays(TODAY(), i - n + 1));
function skFlares() { // a flare = days in a row with new spots; it has calmed on the first check-in after with no new spots
  const out = []; let cur = null;
  for (const d of skDays()) {
    const e = skin().log[d]; if (!e?.nw) continue;
    if (e.nw === 'yes' && !cur) out.push(cur = {start: d, calm: null});
    if (e.nw === 'no' && cur) { cur.calm = daysTo(d) - daysTo(cur.start); cur = null; }
  }
  return out;
}
const skWord = v => v < 0.5 ? 'mostly none' : v < 1.5 ? 'mostly a few' : 'mostly many';
function skHelped() { // breakouts the DAY AFTER: routine done vs skipped, lots of sun vs none. Needs 3+ days in each group.
  const grp = (test, cmp) => { const a = [], b = [];
    for (const d of skDays(29).slice(0, 28)) { const nx = skin().log[addDays(d, 1)]; if (!(nx?.n in SKIN_SCORE)) continue;
      const t = test(d); if (t === true) a.push(SKIN_SCORE[nx.n]); else if (t === false) b.push(SKIN_SCORE[nx.n]); }
    const avg = L => L.reduce((s, x) => s + x, 0) / L.length;
    return a.length >= 3 && b.length >= 3 ? [avg(a), avg(b), a.length, b.length] : null; };
  return {
    routine: grp(d => skDayDone(d)),
    sun: grp(d => { const s = skin().log[d]?.sun; return s === 'lots' ? true : s === 'none' ? false : null; }),
  };
}

// ---------- views ----------
function skinToday() { // Today: one card, one line
  const A = skSteps('am'), P = skSteps('pm'), a = A.filter(x => skDone(x)).length, p = P.filter(x => skDone(x)).length, n = skStreak();
  return `<div class="card" style="padding:6px 12px"><button class="frow" data-act="sheet" data-id="skin" style="border:0">
    <span class="grow"><b>🧴 Skin</b><span class="muted" style="display:block">AM ${a}/${A.length} · PM ${p}/${P.length} · ${skin().log[TODAY()]?.n ? 'checked in ✓' : 'check-in: 30 sec'}${n ? ` · ${n}-day streak` : ''}</span></span><span class="muted">open ›</span></button></div>`;
}
function vSkin() {
  const tabs = [['routine', 'Routine'], ['check', 'Check-in'], ['progress', 'Progress'], ['products', 'Products']];
  return `<div class="chips">${tabs.map(([k, n]) => `<button class="chip ${skinTab === k ? 'on' : ''}" style="--c:var(--cook)" data-act="skintab" data-id="${k}">${n}</button>`).join('')}</div>
  ${({routine: skRoutine, check: skCheck, progress: skProgress, products: skProducts}[skinTab] || skRoutine)()}
  <p class="muted" style="margin:14px 4px">General skin care, not medical advice. Your doctor's plan comes first. Everything here stays only in this browser.</p>`;
}
function skRoutine() {
  const NAMES = {am: ['☀︎ Morning', 'resets every day'], pm: ['☾ Night', 'resets every day'], w: ['Weekly', 'resets every Monday']};
  const row = x => tick('skinstep', x.id, skDone(x), x.t, 'var(--cook)', `<button class="x" data-act="skstepdel" data-id="${x.id}" aria-label="Remove step">✕</button>`)
    + (x.note || x.ask ? `<div class="muted" style="margin:-4px 0 8px 38px">${esc(x.note)}${x.ask ? ` <span class="tag" style="--c:var(--life)">${SKIN_ASK}</span>` : ''}</div>` : '');
  return `<div class="card"><p style="margin:0">Set up for a <b>no-cream plan</b>: gentle cleanse, serum, and the acne treatment the way your doctor said. Steps with a yellow tag: ${SKIN_ASK.toLowerCase()}</p></div>
  ${Object.keys(NAMES).map(f => { const L = skSteps(f), d = L.filter(x => skDone(x)).length;
    return `<div class="card"><div class="row"><h3 class="grow">${NAMES[f][0]}</h3><span class="muted">${d}/${L.length} · ${NAMES[f][1]}</span></div>
    ${bar('sk-' + f, pct(d, L.length), 'var(--cook)')}${L.map(row).join('')}
    <input type="text" placeholder="+ add a step" data-skenter="${f}" aria-label="Add a ${NAMES[f][0].replace(/^\W+/, '').toLowerCase()} step"></div>`; }).join('')}
  <div class="card"><h3>Good to know</h3>${SKIN_TIPS.map(([b, t]) => `<p><b>${esc(b)}.</b> ${esc(t)}</p>`).join('')}</div>`;
}
function skCheck() {
  const d = skinDate || TODAY(), e = skin().log[d] || {};
  const q = k => { const [label, opts, many] = SKIN_Q[k];
    return `<div style="margin:8px 0"><b class="muted">${label}</b><div class="chips">${opts.map(([v, n]) => {
      const on = many ? (e[k] || []).includes(v) : e[k] === v;
      return `<button class="chip small ${on ? 'on' : ''}" style="--c:var(--cook)" aria-pressed="${on}" data-act="skq" data-id="${k}|${v}">${n}</button>`; }).join('')}</div></div>`; };
  return `<div class="card"><div class="row wrap"><h3 class="grow">Quick check-in</h3><input type="date" data-sk="date" value="${d}" max="${TODAY()}" style="width:auto" aria-label="Check-in date"></div>
    <p class="muted" style="margin:0">Tap what fits. It saves as you tap.</p>
    ${Object.keys(SKIN_Q).map(q).join('')}
    <label class="field"><b>Note (optional)</b><input type="text" data-sk="note" value="${esc(e.note || '')}" placeholder="e.g. new serum, period week, slept badly"></label>
    <div class="field"><b>Photo (optional)</b>
      ${e.photo ? `<img src="${e.photo}" alt="Skin photo ${nice(d)}" style="max-width:180px;border-radius:12px;display:block"><button class="linkbtn" data-act="skphotodel">Delete photo</button>`
        : `<input type="file" accept="image/*" capture="user" data-sk="photo" aria-label="Add a photo">`}
      <span class="muted">Made small and kept only in this browser (and your backups) for 4 weeks. Same light and angle each time helps.</span></div></div>`;
}
function skProgress() {
  const L = skin().log, days = skDays(), n = skStreak(), done28 = days.filter(skDayDone).length, F = skFlares(), H = skHelped();
  const COL = {none: 'var(--skills)', few: 'var(--side)', many: '#f2a7a7'};
  const strip = days.map(d => { const e = L[d];
    return `<i title="${nice(d)}${e?.n ? ': ' + e.n : ''}${e?.nw === 'yes' ? ', new spots' : ''}" class="${e?.nw === 'yes' ? 'sknew' : ''}" style="background:${COL[e?.n] || 'var(--line)'}"></i>`; }).join('');
  const rstrip = days.map(d => `<i title="${nice(d)}" style="background:${skDayDone(d) ? 'var(--cook)' : 'var(--line)'}"></i>`).join('');
  const calmed = F.filter(f => f.calm != null), avgCalm = calmed.length ? Math.round(calmed.reduce((s, f) => s + f.calm, 0) / calmed.length) : 0;
  const cmp = (r, a, b) => r ? `<div class="wk" style="display:block"><b style="width:auto">${a}:</b> ${skWord(r[0])} <span class="muted">(${r[2]} days)</span><br><b style="width:auto">${b}:</b> ${skWord(r[1])} <span class="muted">(${r[3]} days)</span></div>` : '';
  const ph = days.filter(d => L[d]?.photo);
  return `<div class="card"><h3>Last 4 weeks</h3>
    <div class="muted">Skin</div><div class="dots skdots">${strip}</div>
    <div class="muted" style="margin-top:8px">Routine done</div><div class="dots skdots">${rstrip}</div>
    <p class="muted"><span class="tag" style="--c:var(--skills)">none</span> <span class="tag" style="--c:var(--side)">a few</span> <span class="tag" style="--c:#f2a7a7">many</span> · ringed = new spots · old → today</p></div>
  <div class="card"><h3>Routine</h3><p style="margin:0"><b style="font-family:var(--serif);font-size:1.4rem">${n}</b> day${n === 1 ? '' : 's'} in a row · done ${done28} of the last 28 days</p></div>
  <div class="card"><h3>Flare-ups</h3>${F.length ? `<p style="margin:0">${F.length} flare-up${F.length === 1 ? '' : 's'} in 4 weeks.${calmed.length ? ` They calmed in about ${avgCalm} day${avgCalm === 1 ? '' : 's'}.` : ''}${F.some(f => f.calm == null) ? ' One is still going: it usually settles by itself.' : ''}</p>`
    : '<p class="muted" style="margin:0">No flare-ups logged yet. Tick "New spots today? Yes" on days new spots come up, then "No" when they stop.</p>'}</div>
  <div class="card"><h3>What helped?</h3>${H.routine || H.sun ? cmp(H.routine, 'Day after the routine was done', 'Day after it was skipped') + cmp(H.sun, 'Day after lots of sun', 'Day after no sun')
    + '<p class="muted">Breakouts the next day. A hint, not proof: sleep, stress and hormones matter too.</p>'
    : '<p class="muted" style="margin:0">Not enough check-ins yet. After about 2 weeks of check-ins this compares days when the routine was done with skipped days.</p>'}</div>
  ${ph.length ? `<div class="card"><h3>Photos</h3><div class="row" style="align-items:flex-start">${[ph[0], ph[ph.length - 1]].filter((d, i, a) => a.indexOf(d) === i).map(d => `<figure style="margin:0;flex:1"><img src="${L[d].photo}" alt="Skin photo ${nice(d)}" style="width:100%;border-radius:12px"><figcaption class="muted">${nice(d)}</figcaption></figure>`).join('')}</div></div>` : ''}`;
}
function skProducts() {
  const P = skin().products, steps = skin().steps.filter(x => x.f !== 'w');
  const age = d => { const m = Math.floor(-daysTo(d) / 30.4); return m < 1 ? 'opened this month' : `opened ${m} month${m === 1 ? '' : 's'} ago`; };
  return `<div class="card"><h3>My products</h3>
    ${P.length ? P.map(p => `<div class="wk"><span class="grow"><b style="width:auto">${esc(p.name)}</b><span class="muted" style="display:block">${esc(skin().steps.find(x => x.id === p.step)?.t || 'no step')}${p.opened ? ' · ' + nice(p.opened) + ' · ' + age(p.opened) : ''}</span></span><button class="x" data-act="skproddel" data-id="${p.id}" aria-label="Remove product">✕</button></div>`).join('')
      : '<p class="muted">Nothing yet. Add what you use now, one per step.</p>'}
    <p class="muted">Examples by type (no need to buy anything): a mild gel cleanser · the serum your doctor okayed · your acne treatment · a gel or fluid sun product (ask first) · a lip product with SPF (ask first). The little open-jar sign on a pack (6M, 12M) says how many months it lasts once opened.</p></div>
  <div class="card"><h3>Add a product</h3>
    <label class="field"><b>Name</b><input type="text" id="sp-n" placeholder="e.g. gel cleanser"></label>
    <label class="field"><b>Step</b><select id="sp-s">${steps.map(x => `<option value="${x.id}">${x.f === 'am' ? 'AM' : 'PM'} · ${esc(x.t)}</option>`).join('')}</select></label>
    <label class="field"><b>Date opened</b><input type="date" id="sp-d" value="${TODAY()}"></label>
    <button class="btn" data-act="skprodadd">Add</button></div>`;
}

// ---------- input: chips, note, date, photo, add step ----------
function skSet(k, v) {
  const d = skinDate || TODAY(), e = skin().log[d] ||= {};
  if (SKIN_Q[k][2]) { const L = e[k] || []; e[k] = L.includes(v) ? L.filter(x => x !== v) : [...L, v]; }
  else if (e[k] === v) delete e[k]; else e[k] = v;
}
const skinActs = (id, el) => ({
  skintab: () => { skinTab = id; },
  skq: () => { const [k, v] = id.split('|'); skSet(k, v); },
  skstepdel: () => { if (!confirm('Remove this step? (Products linked to it stay.)')) return true; skin().steps = skin().steps.filter(x => x.id !== id); },
  skphotodel: () => { if (confirm('Delete this photo?')) delete skin().log[skinDate || TODAY()].photo; else return true; },
  skprodadd: () => { const v = x => document.getElementById(x).value.trim(), name = v('sp-n');
    if (!name) { alert('Type the product name (or its type) first.'); return true; }
    skin().products.push({id: uid(), name, step: v('sp-s'), opened: v('sp-d')}); },
  skproddel: () => { if (confirm('Remove this product?')) skin().products = skin().products.filter(p => p.id !== id); else return true; },
});
function skPhoto(file) { // shrink to 360 px, keep only the last 28 days of photos so the browser storage doesn't fill up
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    const r = Math.min(1, 360 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * r); c.height = Math.round(img.height * r); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    const d = skinDate || TODAY(), cut = addDays(TODAY(), -27);
    for (const [k, e] of Object.entries(skin().log)) if (k < cut) delete e.photo;
    (skin().log[d] ||= {}).photo = c.toDataURL('image/jpeg', 0.6);
    try { save(); } catch { delete skin().log[d].photo; alert('The browser is full, so the photo was not kept. Your check-in is saved.'); save(); }
    render();
  };
  img.onerror = () => { URL.revokeObjectURL(url); alert('That file is not a photo.'); };
  img.src = url;
}
document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.act === 'skinstep') { skToggle(el.dataset.id); save(); render(); }
  if (el.dataset.sk === 'date') { skinDate = el.value && el.value <= TODAY() ? el.value : null; render(); }
  if (el.dataset.sk === 'photo' && el.files[0]) skPhoto(el.files[0]);
});
document.addEventListener('input', e => {
  if (e.target.dataset.sk !== 'note') return;
  const d = skinDate || TODAY(), v = e.target.value;
  if (v) (skin().log[d] ||= {}).note = v; else if (skin().log[d]) delete skin().log[d].note;
  save();
});
document.addEventListener('keydown', e => {
  const el = e.target, f = el.dataset?.skenter; if (e.key !== 'Enter' || !f || !el.value.trim()) return;
  skin().steps.push({id: uid(), f, t: el.value.trim(), note: ''}); save(); render();
  document.querySelector(`[data-skenter="${f}"]`)?.focus();
});

// ---------- self-check (called from the main #selftest) ----------
function skinTest(ok) {
  const S0 = S;
  const old = fromAny({v: 4, goals: [], routines: OLD_SKIN_ROUTINES.map((t, i) => ({id: 'r' + i, f: 'd', t})).concat({id: 'k', f: 'd', t: 'Kitchen reset'}), days: {}, plansAdded: 1});
  ok(old.skin?.steps.length >= 10 && old.routines.length === 1 && old.routines[0].id === 'k', 'skin: old data gets the skin page, old moisturiser routines go, others stay');
  ok(!SKIN_STEPS().some(x => /cream|moisturi[sz]er/i.test(x.t)) && SKIN_STEPS().filter(x => x.ask).length >= 3, 'skin: no creams in the routine, borderline steps say ask first');
  old.skin.log['2026-01-01'] = {n: 'few'}; old.skin.steps = old.skin.steps.slice(0, 2);
  const again = fromAny(JSON.parse(JSON.stringify(old)));
  ok(again.skin.log['2026-01-01'].n === 'few' && again.skin.steps.length === 2, 'skin: backup round-trip keeps check-ins and edited steps');
  S = {...S0, skin: {steps: SKIN_STEPS(), done: {}, log: {}, products: []}, skinAdded: 1};
  const all = skSteps('am').concat(skSteps('pm')), t = TODAY();
  ok(!skDayDone(t) && skStreak() === 0, 'skin: nothing ticked = not done, streak 0');
  all.forEach(x => skToggle(x.id, addDays(t, -1))); all.slice(0, Math.ceil(all.length * 0.75)).forEach(x => skToggle(x.id, addDays(t, -2)));
  ok(skDayDone(addDays(t, -1)) && skDayDone(addDays(t, -2)) && skStreak() === 2, 'skin: 3 in 4 steps counts, streak starts yesterday');
  all.forEach(x => skToggle(x.id, t)); ok(skStreak() === 3, 'skin: today counts once done');
  skToggle(all[0].id, t); skToggle(all[0].id, t); ok(skDone(all[0], t), 'skin: tick toggles back');
  const w = skSteps('w')[0]; skToggle(w.id, t); ok(skDone(w, addDays(periodKey('w', t), 6)), 'skin: weekly tick lasts the whole week');
  const L = S.skin.log; L[addDays(t, -10)] = {nw: 'yes'}; L[addDays(t, -9)] = {nw: 'yes'}; L[addDays(t, -6)] = {nw: 'no'}; L[addDays(t, -2)] = {nw: 'yes'};
  const F = skFlares(); ok(F.length === 2 && F[0].calm === 4 && F[1].calm === null, 'skin: flare-ups found, days to calm counted, open flare stays open');
  S.skin = {steps: SKIN_STEPS(), done: {}, log: {}, products: []};
  const am = skSteps('am').concat(skSteps('pm'));
  for (let i = 1; i <= 14; i++) { const d = addDays(t, -i), on = i % 2 === 0;
    if (on) am.forEach(x => skToggle(x.id, d)); S.skin.log[addDays(d, 1)] = {n: on ? 'none' : 'many'}; }
  const H = skHelped(); ok(H.routine && H.routine[0] === 0 && H.routine[1] === 2 && H.sun === null, 'skin: what helped compares the next day, needs 3+ days a side');
  skinDate = null; skSet('where', 'chin'); skSet('where', 'nose'); skSet('where', 'chin'); skSet('n', 'few'); skSet('n', 'few');
  ok(S.skin.log[t].where.join() === 'nose' && !('n' in S.skin.log[t]), 'skin: chips toggle (many + single)');
  S = S0;
}
