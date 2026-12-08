// v6 (8 Dec 2026): Skin: routine (AM / PM / weekly), a 30-second daily check-in, 4-week progress, products.
// PRIVACY: S.skin (check-ins, photos, products) lives only in this browser and in backups you download. Never in git or Notion.
// General skin care, not medical advice. Defaults follow a no-cream plan (serum + acne treatment); borderline steps say "ask".
const SKIN_ASK = 'Check with your doctor or pharmacist first.';
const SKIN_STEPS = () => [ // [when, step, note, ask first?]
  ['am', 'Gentle cleanse: lukewarm water + a mild gel cleanser, 30 seconds, pat dry', 'Oily skin still wants gentle: scrubbing and hot water make more oil and more irritation.'],
  ['am', 'Serum', 'The one your doctor okayed. A thin layer.'],
  ['am', 'Acne treatment, the way your doctor said', 'Only the amount, order and time of day your doctor gave you.'],
  ['am', 'Sunscreen on the face before the car', 'A light gel or fluid sunscreen suits oily skin. Plus a hat, sunglasses and a windscreen shade.'],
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
  ['Keep it clean', 'Clean skin is less oily: cleanse morning and night, and rinse with water or blot with a tissue after a hot, sweaty drive. Don\'t scrub.'],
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
// possible triggers, ticked in the check-in; [key, label, how to avoid it]
const SKIN_TRIG = [
  ['sleep', 'Slept badly', 'Poor sleep raises stress hormones that make skin oilier. Aim for the same bedtime, and do the night routine before you get too tired.'],
  ['stress', 'Stressed', 'Stress can make breakouts worse. Keep the routine short on busy days (cleanse + treatment), and a 10-minute walk or breathing break helps more than extra products.'],
  ['period', 'Period week', 'Many people break out on the chin and jaw the week before a period. Note it, keep the routine steady, and don\'t start new products that week.'],
  ['sweat', 'Hot or sweaty', 'Sweat + oil + heat can block pores. Rinse or cleanse gently after sweating, and change out of sweaty clothes soon.'],
  ['touch', 'Touched or picked face', 'Hands carry oil and germs; picking pushes spots deeper and leaves marks. Keep hands busy, and wipe the phone screen.'],
  ['newprod', 'New product', 'A new product can break you out or irritate. Add one at a time, test it on a small spot for a few days, ask your doctor or pharmacist first.'],
  ['nocleanse', 'Skipped night cleanse', 'Oil, sweat and sun product sit on the skin all night. Even 30 seconds of cleansing counts.'],
  ['food', 'Lots of sugary or dairy food', 'Research is mixed: for some people sugary foods or milk seem to go with breakouts. Your own log here is the best guide; no need to cut foods without a reason.'],
  ['makeup', 'Heavy makeup', 'Take it off fully at night. Look for "non-comedogenic" (doesn\'t block pores) on the label.'],
  ['rub', 'Mask, helmet or phone on cheek', 'Rubbing and heat on the cheeks can cause spots there. Clean the mask or phone, and use speaker or earphones for long calls.'],
];
const SKIN_TRIG_IG = {sleep: ['😴', 'Same bedtime; night routine early'], stress: ['😣', 'Short routine: cleanse + treatment'], period: ['🩸', 'No new products that week'],
  sweat: ['🥵', 'Rinse soon after sweating'], touch: ['✋', 'Hands off; wipe your phone'], newprod: ['🧪', 'One at a time, ask first'], nocleanse: ['🌙', '30 seconds still counts'],
  food: ['🍰', 'Watch your log; no need to cut'], makeup: ['💄', 'Off fully every night'], rub: ['😷', 'Clean mask/phone; use earphones']};
const SKIN_TIPS_IG = [['🙌', 'Hands off', 'Picking = deeper spots + marks.'], ['📈', 'Spots come and go', 'Judge 4 weeks, not one morning.'], ['1️⃣', 'One new product at a time', 'Give it 2 weeks.'],
  ['🚗', 'Sun in the car', 'Windows let UVA in: shade + hat.'], ['🎨', 'Uneven colour', 'Sun makes marks darker.'], ['🧼', 'Keep it clean', 'Rinse or blot after sweaty drives.']];
const SKIN_GUIDE_IC = ['🫧', '💧', '🎯', '☀️', '🌵'];
const SKIN_GUIDE_SHORT = ['Gentle twice a day; over-washing = more oil.', 'Light hydration, no clogging.', 'Works over 6–12 weeks.', 'Stops marks darkening.', 'Treat gently, don\'t skip.'];
const SKIN_FLOW = [[/cleanse|wash/i, '🫧', 'Cleanse'], [/lip/i, '👄', 'Lips'], [/dry spot/i, '🌵', 'Dry spots'], [/pillow/i, '🛏', 'Pillowcase'], [/phone/i, '📱', 'Wipe phone'],
  [/towel/i, '🧺', 'Towel + brushes'], [/exfol/i, '✨', 'Exfoliate'], [/sun/i, '☀️', 'Sunscreen'], [/serum/i, '💧', 'Serum'], [/acne|treat/i, '🎯', 'Acne treatment']];
const SKIN_FLOW_IC = t => (SKIN_FLOW.find(([r]) => r.test(t)) || [0, '•'])[1];
const skShort = t => (SKIN_FLOW.find(([r]) => r.test(t)) || [0, 0, t.split(/[:(,]/)[0].trim()])[2];
SKIN_Q.tr = ['Anything today? (optional)', SKIN_TRIG.map(([k, n]) => [k, n]), 1];
const SKIN_GUIDE = [ // recommended routine: [step, why, product type to look for, ask first?]
  ['Gentle cleanse, morning and night', 'Removes oil, sweat and sun product without stripping. Over-washing makes oily skin oilier and dry spots drier.', 'Mild gel cleanser, fragrance-free, "non-comedogenic".'],
  ['Serum', 'Light hydration that doesn\'t clog pores; fits a no-cream plan.', 'The serum your doctor okayed (hydrating types are often water-based).'],
  ['Acne treatment', 'Works on closed spots under the skin over weeks, not days. Most need 6–12 weeks to show.', 'Exactly what your doctor gave you, morning and night.'],
  ['Sunscreen (face)', 'Your doctor\'s advice. Sun darkens marks (uneven colour) and can irritate skin on treatment. Car windows don\'t block all UV.', 'A light gel or fluid sunscreen for oily skin, "non-comedogenic"; plus hat, sunglasses, windscreen shade.'],
  ['Dry spots (chin, eyes, lips)', 'Dry spots can sit next to oily areas. Treat them gently instead of skipping cleansing.', 'An extra thin layer of serum; ask about a lip product and what is safe near the eyes.', 1],
];

const OLD_SKIN_ROUTINES = ['Morning skin: cleanser → moisturiser → SPF 50+ (edit me: my products)', 'Night skin: wash off sunscreen → moisturiser (edit me)'];
// migration (once per journal): add the skin section; drop the two old seed routines that said "moisturiser"
function addSkin(s) {
  if (s.skinAdded) return s;
  s.routines = (s.routines || []).filter(r => !OLD_SKIN_ROUTINES.includes(r.t));
  s.skin ||= {steps: SKIN_STEPS(), done: {}, log: {}, products: []};
  s.skinAdded = 1;
  return s;
}
function skinPatch(s) { // 8 Dec: doctor okayed face sunscreen → that step no longer needs "ask first" (saved data too)
  if (!s.skin || s.skin.v >= 2) return s;
  const x = s.skin.steps.find(x => x.t === 'Sun protection before the car');
  if (x) { Object.assign(x, {t: 'Sunscreen on the face before the car', note: 'A light gel or fluid sunscreen suits oily skin. Plus a hat, sunglasses and a windscreen shade.'}); delete x.ask; }
  s.skin.v = 2; return s;
}
const skin = () => (skinPatch(addSkin(S)), S.skin);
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
function skFlares(days = skDays()) { // a flare = days in a row with new spots; it has calmed on the first check-in after with no new spots
  const out = []; let cur = null;
  for (const d of days) {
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

// triggers: was there a flare (new spots, or many) in the 2 days after a trigger day, vs other days? Last 8 weeks, 3+ trigger days.
const skBad = d => [1, 2].map(i => skin().log[addDays(d, i)]).filter(e => e?.n || e?.nw);
function skTriggers() {
  const out = [], days = skDays(56).map(d => [d, skBad(d)]).filter(([, nx]) => nx.length);
  const flare = nx => nx.some(e => e.nw === 'yes' || e.n === 'many');
  const has = (d, k) => k === 'sun' ? skin().log[d]?.sun === 'lots' : (skin().log[d]?.tr || []).includes(k);
  for (const [k, n, tip] of SKIN_TRIG.concat([['sun', 'Lots of sun', SKIN_TIPS[3][1]]])) {
    const w = days.filter(([d]) => has(d, k)), wo = days.filter(([d]) => !has(d, k));
    if (w.length < 3) continue;
    const a = w.filter(([, nx]) => flare(nx)).length, b = wo.filter(([, nx]) => flare(nx)).length;
    out.push({k, n, tip, a, w: w.length, b, wo: wo.length, diff: a / w.length - (wo.length ? b / wo.length : 0)});
  }
  return out.sort((x, y) => y.diff - x.diff);
}
// monthly review: this month vs last month, from the check-ins; suggestions come from simple rules on the data
const skMonthDays = ym => { const out = []; for (let d = ym + '-01'; d.startsWith(ym) && d <= TODAY(); d = addDays(d, 1)) out.push(d); return out; };
function skMonthStats(ym) {
  const days = skMonthDays(ym), L = days.map(d => skin().log[d]).filter(Boolean), sc = L.filter(e => e.n in SKIN_SCORE);
  const cnt = f => L.filter(f).length;
  return {ym, checks: sc.length, score: sc.length ? sc.reduce((s, e) => s + SKIN_SCORE[e.n], 0) / sc.length : null, flares: skFlares(days).length,
    routine: days.filter(skDayDone).length, days: days.length, dry: cnt(e => e.dry?.length), sun: cnt(e => e.sun === 'lots'),
    irr: cnt(e => e.irr && e.irr !== 'none'), oily: cnt(e => e.oil === 'high'), sore: cnt(e => e.irr === 'sore')};
}
function skMonthTips(m, prev, top) {
  const t = [];
  if (m.days >= 7 && m.checks < m.days * 0.4) t.push(['Check in more', `Only ${m.checks} check-in${m.checks === 1 ? '' : 's'} this month. 3 or 4 a week is enough to see patterns.`]);
  if (prev?.score != null && m.score != null) t.push(m.score < prev.score - 0.2 ? ['Better than last month', 'Breakouts went down. Keep the routine as it is: changing things now makes it hard to know what worked.']
    : m.score > prev.score + 0.2 ? ['Worse than last month', 'Breakouts went up. Look at Triggers, and don\'t add new products this month. If it keeps getting worse, tell your doctor.'] : ['About the same as last month', 'Acne treatments often take 6–12 weeks. Stay steady unless your doctor says otherwise.']);
  if (top) t.push([`Watch: ${top.n.toLowerCase()}`, top.tip]);
  if (m.days && m.routine / m.days < 0.5) t.push(['Make the routine easier', `Done ${m.routine} of ${m.days} days. On hard days do just two: night cleanse + acne treatment.`]);
  if (m.irr >= 4) t.push(['Calm it down', `Irritated ${m.irr} days. Go back to basics for a week (cleanse, serum, treatment), pause exfoliation and new products, and ask your doctor if the treatment is too strong.`]);
  if (m.dry >= 4) t.push(['Dry spots', `Dry spots on ${m.dry} days. A thin extra layer of serum there, lukewarm water, and ask a pharmacist about a non-cream option for lips and around the eyes.`]);
  if (m.oily >= 8) t.push(['Very oily days', `Very oily on ${m.oily} days. Twice-a-day cleansing is enough (more makes it worse); blotting paper at midday helps.`]);
  if (m.sun >= 6) t.push(['Lots of sun', `Lots of sun on ${m.sun} days. Sun protection before driving, a windscreen shade, and re-apply on long days (ask which product).`]);
  if (m.sore) t.push(['See your doctor', 'Red or sore days were logged. Painful, deep or scarring spots are worth a doctor visit.']);
  return t;
}
const skYm = (d = TODAY()) => d.slice(0, 7), skPrevYm = ym => addDays(ym + '-01', -1).slice(0, 7);
const skReviewDue = () => !!Object.keys(skin().log).some(d => d.startsWith(skPrevYm(skYm()))) && skin().reviewed !== skYm();

// ---------- views ----------
function skinToday() { // Today: one card, one line
  const A = skSteps('am'), P = skSteps('pm'), a = A.filter(x => skDone(x)).length, p = P.filter(x => skDone(x)).length, n = skStreak();
  return `<div class="card" style="padding:6px 12px"><button class="frow" data-act="sheet" data-id="skin" style="border:0">
    <span class="grow"><b>🧴 Skin</b><span class="muted" style="display:block">AM ${a}/${A.length} · PM ${p}/${P.length} · ${skin().log[TODAY()]?.n ? 'checked in ✓' : 'check-in: 30 sec'}${n ? ` · ${n}-day streak` : ''}${skReviewDue() ? ' · monthly review ready' : ''}</span></span><span class="muted">open ›</span></button></div>`;
}
function vSkin() {
  const tabs = [['routine', 'Routine'], ['check', 'Check-in'], ['progress', 'Progress'], ['triggers', 'Triggers'], ['month', 'Monthly' + (skReviewDue() ? ' •' : '')], ['guide', 'Guide'], ['products', 'Products']];
  return `<div class="chips">${tabs.map(([k, n]) => `<button class="chip ${skinTab === k ? 'on' : ''}" style="--c:var(--cook)" data-act="skintab" data-id="${k}">${n}</button>`).join('')}</div>
  ${({routine: skRoutine, check: skCheck, progress: skProgress, triggers: skTrigView, month: skMonth, guide: skGuide, products: skProducts}[skinTab] || skRoutine)()}
  <p class="muted" style="margin:14px 4px">General skin care, not medical advice. Your doctor's plan comes first. Everything here stays only in this browser.</p>`;
}
function skRoutine() {
  const NAMES = {am: ['☀︎ Morning', 'resets every day'], pm: ['☾ Night', 'resets every day'], w: ['Weekly', 'resets every Monday']};
  const row = x => tick('skinstep', x.id, skDone(x), x.t, 'var(--cook)', `<button class="x" data-act="skstepdel" data-id="${x.id}" aria-label="Remove step">✕</button>`)
    + (x.ask ? `<div style="margin:-4px 0 8px 38px"><span class="tag" style="--c:var(--life)">ask doctor / pharmacist first</span></div>` : '');
  return `<div class="card row wrap"><span class="grow">🚫🧴 <b>No-cream plan</b>: cleanse · serum · treatment as your doctor said.</span><button class="linkbtn" data-act="skintab" data-id="guide">Why each step ›</button></div>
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
function skTrigView() {
  const T = skTriggers(), likely = T.filter(x => x.diff >= 0.25);
  const row = x => `<div class="wk" style="display:block"><b style="width:auto">${esc(x.n)}</b>: new spots or many within 2 days after <b style="width:auto">${x.a} of ${x.w}</b> times <span class="muted">(other days: ${x.b} of ${x.wo})</span>
    ${x.diff >= 0.25 ? `<div class="muted">${esc(x.tip)}</div>` : ''}</div>`;
  return `<div class="card"><h3>What seems to set off a breakout?</h3>
    <p class="muted">Tick "Anything today?" in the check-in. Last 8 weeks · 3+ days each.</p>
    ${T.length ? `${likely.length ? `<p><b>Most likely for you:</b> ${likely.slice(0, 3).map(x => esc(x.n.toLowerCase())).join(', ')}.</p>` : '<p>No clear trigger yet: they all look about the same as other days.</p>'}${T.map(row).join('')}
      <p class="muted">A hint, not proof. Two things that often happen together (stress + bad sleep) can look the same here.</p>`
      : '<p class="muted" style="margin:0">Not enough data yet. Tick "Anything today?" in the check-in for 2–3 weeks.</p>'}</div>
  ${poster('Breakout triggers', '10 triggers & how to dodge them', igTiles(SKIN_TRIG.map(([k, n, tip]) => [SKIN_TRIG_IG[k][0], n, SKIN_TRIG_IG[k][1], tip])), 'var(--cook)', 'Tap a panel for the reason.')}`;
}
function skMonth() {
  const ym = skYm(), prevYm = skPrevYm(ym), m = skMonthStats(ym), p = skMonthStats(prevYm), top = skTriggers().find(x => x.diff >= 0.25);
  const name = y => new Date(y + '-15T12:00').toLocaleDateString(undefined, {month: 'long'});
  const word = x => x == null ? '–' : skWord(x);
  const old = skin().products.filter(x => x.opened && -daysTo(x.opened) > 180);
  const tips = skMonthTips(m, p.checks ? p : null, top);
  const col = (x, label) => `<div class="grow"><b class="muted">${label}</b><div>${x.checks} check-ins</div><div>Breakouts: ${word(x.score)}</div><div>${x.flares} flare-up${x.flares === 1 ? '' : 's'}</div><div>Routine: ${x.routine}/${x.days} days</div></div>`;
  return `<div class="card"><h3>Monthly review</h3><p class="muted">From your own check-ins. A new review is ready on the 1st of each month.</p>
    <div class="row" style="align-items:flex-start">${p.checks ? col(p, name(prevYm)) : ''}${col(m, name(ym) + ' so far')}</div></div>
  <div class="card"><h3>This month: what to change</h3>${tips.map(([b, t]) => `<p><b>${esc(b)}.</b> ${esc(t)}</p>`).join('')}</div>
  <div class="card"><h3>Products check</h3>${old.length ? old.map(x => `<p>${esc(x.name)}: opened ${nice(x.opened)}. Check the open-jar sign (6M, 12M); replace it if it's past that.</p>`).join('') : '<p class="muted" style="margin:0">Nothing opened more than 6 months ago.</p>'}
    <p class="muted">Thinking about a new product? Ask your doctor or pharmacist, add only one, and give it 2 weeks before judging.</p></div>
  <div class="btns"><button class="btn" data-act="skreviewed">Done for ${name(ym)} ✓</button><button class="btn ghost" data-act="skcopy">Copy for Muse / doctor</button></div>`;
}
function skFace() { // simple face map: where Hoai's skin is oily, spotty or dry
  const z = (x, y, rx, ry, c) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity=".55"/>`;
  const lab = (x1, y1, x2, y2, t, anchor) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="var(--soft)" stroke-width="1.2"/><text x="${x2 + (anchor === 'end' ? -4 : 4)}" y="${y2 + 4}" font-size="12.5" fill="var(--ink)" text-anchor="${anchor}">${t}</text>`;
  return `<svg viewBox="-30 0 400 290" role="img" aria-label="Face map: oily forehead and nose with blackheads, closed spots on the cheeks, dry chin, dry around the eyes and lips" style="width:100%;max-width:420px;display:block;margin:0 auto">
    <path d="M120 70 Q170 10 220 70" fill="none" stroke="var(--ink)" stroke-width="2" opacity=".35"/>
    <ellipse cx="170" cy="150" rx="78" ry="104" fill="color-mix(in srgb,var(--side) 40%,var(--card))" stroke="var(--ink)" stroke-opacity=".35" stroke-width="2"/>
    ${z(170, 82, 52, 20, '#f6c76a')}${z(170, 150, 14, 30, '#f6c76a')}${z(125, 170, 24, 22, '#f29aac')}${z(215, 170, 24, 22, '#f29aac')}${z(170, 232, 26, 14, '#9cc8ec')}
    ${z(142, 132, 17, 9, '#9cc8ec')}${z(198, 132, 17, 9, '#9cc8ec')}${z(170, 206, 20, 8, '#9cc8ec')}
    <circle cx="142" cy="130" r="4" fill="var(--ink)" opacity=".6"/><circle cx="198" cy="130" r="4" fill="var(--ink)" opacity=".6"/>
    <path d="M170 136 L164 166 Q170 170 176 166" fill="none" stroke="var(--ink)" stroke-opacity=".45" stroke-width="1.6"/>
    <path d="M156 206 Q170 214 184 206" fill="none" stroke="#c9707f" stroke-width="3" stroke-linecap="round"/>
    ${[[118, 165], [128, 176], [132, 162], [210, 166], [222, 176], [214, 180]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#d96b80"/>`).join('')}
    ${[[166, 158], [174, 160], [170, 164]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="var(--ink)"/>`).join('')}
    ${lab(205, 74, 255, 40, 'Oily forehead', 'start')}${lab(178, 158, 262, 118, 'Oily nose', 'start')}${lab(232, 180, 262, 206, 'Cheek spots', 'start')}
    ${lab(128, 128, 82, 100, 'Dry eyes', 'end')}${lab(156, 208, 82, 214, 'Dry lips', 'end')}${lab(160, 238, 92, 262, 'Dry chin', 'end')}
  </svg><div class="flw" style="justify-content:center"><span class="fst" style="--c:#f6c76a">oily</span><span class="fst" style="--c:#f29aac">spots</span><span class="fst" style="--c:#9cc8ec">dry</span></div>`;
}
function skGuide() {
  const flow = f => skSteps(f).map(x => [SKIN_FLOW_IC(x.t), skShort(x.t), x.ask]);
  return poster('My skin plan', 'Your skin, mapped', skFace(), 'var(--cook)')
  + poster('No-cream plan', 'Your daily routine', `${igFlow('☀︎ Morning', flow('am'))}${igFlow('☾ Night', flow('pm'))}${igFlow('Every week', flow('w'), '·')}`, 'var(--study)', '<span class="fst ask" style="display:inline-flex">yellow</span> = ask your doctor or pharmacist first')
  + poster('Why it works', 'Each step, in one line', igTiles(SKIN_GUIDE.map(([t, why, type, ask], i) => [SKIN_GUIDE_IC[i], t + (ask ? ' ⚠︎' : ''), SKIN_GUIDE_SHORT[i], why + ' Look for: ' + type])), 'var(--skills)', 'Tap a panel for what to look for.')
  + poster('Good habits', 'Avoid trouble', igTiles(SKIN_TIPS_IG.map((x, i) => [...x, SKIN_TIPS[i][1]])), 'var(--life)',
    '🩺 <b>See your doctor</b> if spots get painful, deep or scar, the treatment burns, or nothing changes after 3 months.');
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
  skreviewed: () => { skin().reviewed = skYm(); },
  skcopy: () => { const m = skMonthStats(skYm()), T = skTriggers().filter(x => x.diff >= 0.25).map(x => x.n.toLowerCase());
    const txt = `My skin this month: ${m.checks} check-ins, breakouts ${m.score == null ? 'not logged' : skWord(m.score)}, ${m.flares} flare-ups, routine done ${m.routine}/${m.days} days, dry spots ${m.dry} days, irritated ${m.irr} days, lots of sun ${m.sun} days.${T.length ? ' Possible triggers: ' + T.join(', ') + '.' : ''} What should I change?`;
    navigator.clipboard?.writeText(txt).then(() => { el.textContent = 'Copied ✓'; }, () => prompt('Copy this:', txt)); return true; },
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
  S.skin = {steps: SKIN_STEPS(), done: {}, log: {}, products: []};
  for (let i = 2; i <= 40; i++) { const d = addDays(t, -i), bad = i % 4 === 0; S.skin.log[d] = {...S.skin.log[d], n: 'few', nw: 'no', ...(bad && {tr: ['sleep']}), sun: 'none'};
    if (bad) S.skin.log[addDays(d, 1)] = {n: 'many', nw: 'yes'}; }
  const TR = skTriggers(); ok(TR[0]?.k === 'sleep' && TR[0].diff > 0.5 && !TR.some(x => x.k === 'stress'), 'skin: bad sleep found as the likely trigger; unticked triggers not shown');
  const ms = skMonthStats(skPrevYm(skYm())); ok(ms.checks > 20 && ms.score > 1 && ms.score < 2, 'skin: monthly stats from check-ins');
  const tips = skMonthTips({...ms, irr: 5, dry: 0, oily: 0, sun: 0, sore: 0, routine: 1, days: 30}, {...ms, score: 0.2}, TR[0]);
  ok(tips.some(x => /Worse/.test(x[0])) && tips.some(x => /slept/.test(x[0])) && tips.some(x => /Calm/.test(x[0])) && tips.some(x => /easier/.test(x[0])), 'skin: monthly tips follow the data');
  ok(skReviewDue() && (S.skin.reviewed = skYm(), !skReviewDue()), 'skin: monthly review due until marked done');
  ok(!SKIN_GUIDE.concat(SKIN_TRIG).some(x => /\bcream\b(?! plan)/i.test(x.join(' ').replace(/no-cream|non-cream/g, ''))), 'skin: guide + trigger tips suggest no creams');
  ok(SKIN_TRIG.every(([k]) => SKIN_TRIG_IG[k]) && SKIN_GUIDE.length === SKIN_GUIDE_IC.length && SKIN_GUIDE.length === SKIN_GUIDE_SHORT.length && SKIN_TIPS.length === SKIN_TIPS_IG.length, 'skin: every tip has its infographic tile');
  ok(SKIN_STEPS().every(x => SKIN_FLOW_IC(x.t) !== '•') && SKIN_FLOW_IC(SKIN_STEPS()[0].t) === '🫧' && SKIN_FLOW_IC(SKIN_STEPS()[4].t) === '👄', 'skin: every default step has the right icon');
  const sp = skinPatch({skin: {steps: [{id: 'a', f: 'am', t: 'Sun protection before the car', ask: 1}]}}); ok(sp.skin.steps[0].t.startsWith('Sunscreen') && !sp.skin.steps[0].ask && sp.skin.v === 2, 'skin: old sun step updated (doctor okayed face sunscreen)');
  S = S0;
}
