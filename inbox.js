// v7 (8 Dec 2026, from a product review): Quick capture (+) and Inbox (task / waiting for / idea / learning / note),
// a small Today card, a 10-minute weekly review, search, and a backup nudge. No new toolbar tab: Inbox + review are pop-up sheets.
// Loaded before the main script; everything here runs only when called.
// PRIVACY: inbox items, learning notes and reviews live only in this browser (S.inbox, S.reviews), like the diary.
const IB_TYPES = {task: ['☐', 'Task'], wait: ['⏳', 'Waiting for'], idea: ['💡', 'Idea'], learn: ['📚', 'Learning'], note: ['🗒', 'Note'], ev: ['🌱', 'Evidence']};
const IB_C = {task: 'var(--study)', wait: 'var(--life)', idea: 'var(--cook)', learn: 'var(--skills)', note: 'var(--main)', ev: 'var(--accent)'};
// Evidence of becoming: moments that show growth. Kept out of the Inbox list (nothing to sort); its own sheet from Diary.
const EV_Q = ['Competence', 'Independence', 'Leadership', 'Emotional maturity', 'Resilience', 'Other'];
function addInbox(s) { // migration, once per journal
  if (s.inboxAdded) return s;
  s.inbox ||= []; s.reviews ||= {}; s.inboxAdded = 1;
  return s;
}
let capType = 'task', cap = {}, ibq = '', ibOpenId = null;

// ---------- what needs attention ----------
const ibOpen = () => (S.inbox || []).filter(x => !x.done && x.type !== 'ev');
const evList = (wk) => (S.inbox || []).filter(x => x.type === 'ev' && (!wk || periodKey('w', x.at) === wk));
const ibUrgent = (t = TODAY()) => ibOpen().filter(x => x.type === 'task' && x.due && x.due <= t).sort((a, b) => a.due.localeCompare(b.due));
const ibStale = (t = TODAY()) => ibOpen().filter(x => x.type === 'wait' && addDays(x.at, 7) <= t);
const ibReviews = (t = TODAY()) => ibOpen().filter(x => x.type === 'learn' && x.rev && x.rev <= t);
const backupDue = (t = TODAY()) => !S.lastBackup || addDays(S.lastBackup, 14) < t;
const rvWeek = (t = TODAY()) => wday(t) === 0 ? addDays(periodKey('w', t), -7) : periodKey('w', t); // Monday reviews last week
const rvDue = (t = TODAY()) => [0, 6].includes(wday(t)) && !S.reviews?.[rvWeek(t)]?.at; // Sunday or Monday

function ibToggle(id) { const x = S.inbox.find(x => x.id === id); if (x.done) delete x.done; else x.done = TODAY(); }
function capSave(t = TODAY()) { // capture first, sort later: one line + a type is enough
  const txt = (cap.t || '').trim(); if (!txt) return false;
  const x = {id: uid(), type: capType, t: txt, at: t};
  if (capType === 'learn') { for (const k of ['src', 'take', 'use', 'goal', 'rev']) if (cap[k]) x[k] = cap[k]; }
  else if (capType === 'ev') x.q = cap.q || EV_Q[0];
  else if (cap.due) x.due = cap.due;
  (S.inbox ||= []).unshift(x);
  cap = capType === 'learn' ? {rev: addDays(t, 7)} : capType === 'ev' ? {q: x.q} : {};
  return true;
}
function ibMove(x, gid) { // becomes a step in the stage the track is working on now
  const g = S.goals.find(g => g.id === gid); if (!g) return;
  const s = nextStep(g)?.stage || g.stages[g.stages.length - 1] || (g.stages.push(st('From my inbox', '', [])), g.stages[0]);
  s.steps.push({id: uid(), t: x.t, done: false});
  S.inbox = S.inbox.filter(y => y !== x); ibOpenId = null;
}

// ---------- Today: max 3 lines + gentle nudges ----------
function inboxToday() {
  const t = TODAY(), go = (txt, right, act = 'sheet', id = 'inbox') => `<button class="frow" data-act="${act}" data-id="${id}"><span class="grow">${txt}</span><span class="muted">${right} ›</span></button>`;
  const lines = [...ibUrgent(t).map(x => tick('ibdone', x.id, false, x.t, IB_C.task, `<span class="muted">${x.due < t ? 'overdue' : 'today'}</span>`)),
    ...ibStale(t).map(x => go(`⏳ ${esc(x.t)}`, 'check in?')), ...ibReviews(t).map(x => go(`📚 ${esc(x.t)}`, 'review'))];
  const nudges = (rvDue(t) ? go('🌿 Weekly review · 10 min', 'start', 'sheet', 'review') : '')
    + (backupDue(t) ? go(`⇩ ${S.lastBackup ? 'Last backup ' + nice(S.lastBackup) : 'No backup yet'}: save one?`, 'backup', 'go', 'backup') : '');
  if (!lines.length && !nudges) return '';
  return `<div class="card">${lines.length ? `<div class="row"><h3 class="grow">Tasks + waiting</h3><button class="linkbtn" data-act="sheet" data-id="inbox">Inbox (${ibOpen().length}) ›</button></div>${lines.slice(0, 3).join('')}
    ${lines.length > 3 ? `<button class="linkbtn" data-act="sheet" data-id="inbox">+${lines.length - 3} more in the Inbox</button>` : ''}` : ''}${nudges}</div>`;
}

const awayDays = (last, t = TODAY()) => last ? Math.max(0, Math.round((new Date(t + 'T12:00') - new Date(last + 'T12:00')) / 864e5)) : 0;
const clearOld = (t = TODAY()) => ibUrgent(t).filter(x => x.due < t).forEach(x => delete x.due); // they stay in the Inbox, undated
let welcomeOff = false;
function welcomeCard(n) {
  if (n < 4 || welcomeOff) return '';
  const old = ibUrgent().filter(x => x.due < TODAY()).length;
  return `<div class="card" style="background:color-mix(in srgb,var(--skills) 35%,var(--card))"><h3>Welcome back 🌿</h3><p style="margin:0">You were away ${n} days. That's okay. Pick one thing for today; the rest can wait.</p>
    <div class="btns">${old ? `<button class="btn ghost" data-act="clearold">Clear ${old} old date${old > 1 ? 's' : ''} (tasks stay in the Inbox)</button>` : ''}<button class="btn" data-act="welcomeok">Okay</button></div></div>`;
}
const ENERGY = ['🪫 Low', '🔋 OK', '⚡ Good'];
const lowDay = (d = TODAY()) => S.days[d]?.energy === 0;
// ---------- Inbox sheet: capture, search, the list ----------
const goalSelect = (f, id, v, first) => `<select data-f="${f}" data-id="${id}" aria-label="${first}"><option value="">${first}</option>${S.goals.map(g => `<option value="${g.id}" ${g.id === v ? 'selected' : ''}>${esc(g.title.slice(0, 60))}</option>`).join('')}</select>`;
const learnFields = (x, p, id) => [['use', 'How I\'ll use it ★ (the important one)'], ['take', 'Key takeaway'], ['src', 'Source (book, video, person)']].map(([k, n]) =>
  `<div class="field"><b>${n}</b><input type="text" data-f="${p}:${k}" data-id="${id}" value="${esc(x[k])}"></div>`).join('')
  + `<div class="field"><b>Linked track (optional)</b>${goalSelect(p + ':goal', id, x.goal, 'No track')}</div>
  <div class="field"><b>Review on</b><input type="date" data-f="${p}:rev" data-id="${id}" value="${esc(x.rev)}"></div>`;
const evField = (x, p, id) => `<div class="field"><b>What it shows</b><select data-f="${p}:q" data-id="${id}">${EV_Q.map(q => `<option ${q === (x.q || EV_Q[0]) ? 'selected' : ''}>${q}</option>`).join('')}</select></div>`;
const typeChips = (on, act, pre = '') => `<div class="chips">${Object.entries(IB_TYPES).map(([k, [ic, n]]) => `<button class="chip small ${on === k ? 'on' : ''}" style="--c:${IB_C[k]}" data-act="${act}" data-id="${pre}${k}">${ic} ${n}</button>`).join('')}</div>`;
function ibMeta(x) {
  const t = TODAY();
  return [x.due && (x.due < t && !x.done ? 'overdue · ' : '') + nice(x.due), x.type === 'wait' && !x.done && `waiting ${Math.max(0, -daysTo(x.at))} days`,
    x.type === 'learn' && x.rev && 'review ' + nice(x.rev), x.type === 'ev' && '🌱 ' + x.q + ' · ' + nice(x.at), x.goal && S.goals.find(g => g.id === x.goal) && '❀ ' + S.goals.find(g => g.id === x.goal).title.slice(0, 30)].filter(Boolean).map(esc).join(' · ');
}
function ibItem(x) {
  const m = ibMeta(x), edit = `<button class="x" data-act="ibedit" data-id="${x.id}" aria-label="Edit or sort" aria-expanded="${ibOpenId === x.id}">⋯</button>`;
  const head = x.type === 'task' || x.type === 'wait' ? tick('ibdone', x.id, x.done, x.t, IB_C[x.type], `${m ? `<span class="muted">${m}</span>` : ''}${edit}`)
    : `<div class="row" style="padding:8px 4px;min-height:48px;border-bottom:1px dashed var(--line)"><span aria-hidden="true">${IB_TYPES[x.type][0]}</span><span class="grow">${esc(x.t)}${x.use ? `<span class="muted" style="display:block">→ ${esc(x.use)}</span>` : ''}${m ? `<span class="muted" style="display:block">${m}</span>` : ''}</span>${edit}</div>`;
  return `<div id="ib-${x.id}">${head}${ibOpenId !== x.id ? '' : `<div class="card" style="margin:4px 0 12px;background:var(--bg)">
    <div class="field"><b>Text</b><input type="text" data-f="ib:t" data-id="${x.id}" value="${esc(x.t)}"></div>${typeChips(x.type, 'ibtype', x.id + ':')}
    ${x.type === 'learn' ? learnFields(x, 'ib', x.id) : x.type === 'ev' ? evField(x, 'ib', x.id) : `<div class="field"><b>Date</b><input type="date" data-f="ib:due" data-id="${x.id}" value="${esc(x.due)}"></div>`}
    <div class="field"><b>Move into a track as a step</b>${goalSelect('ib:move', x.id, '', 'Pick a track…')}</div>
    <div class="btns">${x.type === 'wait' && !x.done ? `<button class="btn ghost" data-act="ibnudge" data-id="${x.id}">Checked in · wait 7 more days</button>` : ''}${x.type === 'learn' && x.rev ? `<button class="btn ghost" data-act="ibrev" data-id="${x.id}">Reviewed ✓</button>` : ''}<button class="btn ghost" data-act="ibdel" data-id="${x.id}">Delete</button></div></div>`}</div>`;
}
const snip = (s, q) => { const i = s.toLowerCase().indexOf(q); return (i > 40 ? '…' : '') + s.slice(Math.max(0, i - 40), i + 80) + (s.length > i + 80 ? '…' : ''); };
function ibSearch(q) { // diary pages, inbox + learning, track titles + steps; 2+ letters
  q = q.trim().toLowerCase(); if (q.length < 2) return [];
  const hit = s => String(s || '').toLowerCase().includes(q), out = [];
  for (const [d, v] of Object.entries(S.days).sort((a, b) => b[0].localeCompare(a[0]))) { const f = [v.text, v.glad].find(hit); if (f) out.push(['d:' + d, '✎ Diary ' + nice(d), snip(f, q)]); }
  for (const x of S.inbox || []) { const f = [x.t, x.use, x.take, x.src].find(hit); if (f) out.push(['i:' + x.id, IB_TYPES[x.type].join(' '), snip(f, q)]); }
  for (const g of S.goals) { if (hit(g.title)) out.push(['g:' + g.id, '❀ Track', g.title]); for (const x of steps(g)) if (hit(x.t)) out.push(['g:' + g.id, '❀ ' + g.title.slice(0, 30), x.t]); }
  return out.slice(0, 30);
}
const ibResults = q => q.trim().length < 2 ? '' : ibSearch(q).map(([id, where, txt]) => `<button class="frow" data-act="ibgo" data-id="${esc(id)}"><span class="grow"><span class="muted" style="display:block">${esc(where)}</span>${esc(txt)}</span><span class="muted">›</span></button>`).join('') || '<p class="muted">Nothing found.</p>';

function vInbox() {
  const L = capType === 'learn', open = ibOpen(), rev = ibReviews(), done = (S.inbox || []).filter(x => x.done).slice(0, 20);
  const groups = Object.keys(IB_TYPES).map(k => [k, open.filter(x => x.type === k && !rev.includes(x)).sort((a, b) => (a.due || '9').localeCompare(b.due || '9'))]).filter(([, xs]) => xs.length);
  return `<div class="card"><h3>Capture</h3><p class="muted">Capture first, sort later.</p>
    <input type="text" id="cap-t" data-f="cap:t" data-id="cap" data-enter="capture" value="${esc(cap.t)}" placeholder="${L ? 'Topic: what did I learn about?' : capType === 'ev' ? 'What did I do that shows I am growing?' : 'One line…'}" aria-label="What to capture">
    ${typeChips(capType, 'captype')}${L ? learnFields(cap, 'cap', 'cap') : capType === 'ev' ? evField(cap, 'cap', 'cap') : ''}
    <div class="row wrap" style="align-items:end">${L || capType === 'ev' ? '' : `<label class="grow muted">Date (optional)<input type="date" data-f="cap:due" data-id="cap" value="${esc(cap.due)}"></label>`}<button class="btn" data-act="capsave">Save</button></div></div>
  <div class="card"><input type="search" id="ibq" value="${esc(ibq)}" placeholder="🔍 Search diary, inbox, learning, tracks" aria-label="Search"><div id="ibres" aria-live="polite">${ibResults(ibq)}</div></div>
  ${rev.length ? `<div class="card"><h3>📚 Time to review</h3><p class="muted">Read it again. Did you use it?</p>${rev.map(ibItem).join('')}</div>` : ''}
  ${groups.map(([k, xs]) => `<div class="card"><h3>${IB_TYPES[k].join(' ')} <span class="muted">${xs.length}</span></h3>${xs.map(ibItem).join('')}</div>`).join('') || (rev.length ? '' : '<p class="muted" style="text-align:center">Inbox is empty. Nice.</p>')}
  ${done.length ? `<details class="card"><summary class="row" style="cursor:pointer;min-height:44px;list-style:none"><h3 class="grow" style="margin:0">Done (${done.length})</h3><span class="muted">tap</span></summary>${done.map(ibItem).join('')}</details>` : ''}`;
}

// ---------- weekly review (10 min) ----------
const RV_Q = [['wins', '3 wins (small ones count)'], ['avoided', 'What I avoided'], ['learned', 'What I learned about myself'], ['focus', 'Next week\'s focus (3 at most)'], ['stop', 'What to stop']];
function weekStats(wk, t = TODAY()) {
  const days = [...Array(7)].map((_, i) => addDays(wk, i)).filter(d => d <= t), daily = S.routines.filter(r => r.f === 'd');
  const rDone = days.reduce((n, d) => n + daily.filter(r => S.done['d:' + d + ':' + r.id]).length, 0);
  return {steps: S.goals.flatMap(steps).filter(x => x.done && x.at && periodKey('w', x.at) === wk).length, routines: pct(rDone, daily.length * days.length),
    practice: S.goals.filter(g => g.plan).reduce((n, g) => n + weekCount(g, wk), 0), skin: Object.keys(S.skin?.log || {}).filter(d => periodKey('w', d) === wk).length,
    overdue: ibOpen().filter(x => x.type === 'task' && x.due && x.due < t).length, hours: weekHrs(wk), diary: days.filter(d => S.days[d]?.text).length};
}
const rvNums = s => [['❀', s.steps, 'track steps done'], ['↻', s.routines + '%', 'daily routine'], ['✎', s.practice, 'practice days'], ['🧴', s.skin, 'skin check-ins'], ['☐', s.overdue, 'overdue tasks'], ['⏱', s.hours, 'work hours']];
function rvText(wk) {
  const r = S.reviews?.[wk] || {};
  return `Weekly review, week of ${nice(wk)}\nNumbers: ${rvNums(weekStats(wk)).map(([, n, l]) => n + ' ' + l).join(', ')}\n`
    + RV_Q.map(([k, n]) => `${n}: ${(r[k] || '-').trim()}`).join('\n') + (evList(wk).length ? '\nEvidence: ' + evList(wk).map(x => `${x.t} (${x.q})`).join('; ') : '');
}
function vReview() {
  const wk = rvWeek(), r = S.reviews?.[wk] || {}, past = Object.keys(S.reviews || {}).filter(k => k !== wk && S.reviews[k].at).sort().reverse().slice(0, 4);
  return `<p class="muted">10 minutes. Week of ${nice(wk)} to ${nice(addDays(wk, 6))}.</p>
  <div class="card"><h3>Your week in numbers</h3><div class="ig">${rvNums(weekStats(wk)).map(([ic, n, l]) => `<div class="igt" style="justify-items:center;text-align:center"><span class="igi" aria-hidden="true">${ic}</span><b style="font-size:1.3rem">${n}</b><span class="igm">${l}</span></div>`).join('')}</div>
    <p class="cheer" style="text-align:center">A good week can just mean you got through it.</p></div>
  <div class="card"><h3>🌱 This week's evidence</h3>${evList(wk).map(x => `<p style="margin:6px 0">${esc(x.t)} <span class="muted">· ${esc(x.q)}</span></p>`).join('') || '<p class="muted">None saved this week. Any small moment you handled well? <button class="linkbtn" data-act="evnew">Add one</button></p>'}</div>
  <div class="card">${RV_Q.map(([k, n]) => `<div class="field"><b>${n}</b><textarea data-f="rv:${k}" data-id="${wk}" rows="2">${esc(r[k])}</textarea></div>`).join('')}
    <p class="muted">Saves as you type.</p><div class="btns"><button class="btn" data-act="rvdone" data-id="${wk}">${r.at ? 'Saved ✓ close' : 'Done ✓'}</button><button class="btn ghost" data-act="rvcopy" data-id="${wk}">Copy for Muse</button></div></div>
  ${past.length ? `<h3 style="margin:14px 4px 0">Earlier weeks</h3>${past.map(w => `<details class="card"><summary class="row" style="cursor:pointer;min-height:44px;list-style:none"><b class="grow">Week of ${nice(w)}</b><span class="muted">tap</span></summary>
    ${RV_Q.filter(([k]) => S.reviews[w][k]).map(([k, n]) => `<p><b class="muted">${n}</b><br>${esc(S.reviews[w][k])}</p>`).join('')}</details>`).join('')}` : ''}`;
}
function vEvidence() { // newest first; a count per quality, no scores
  const xs = evList(), n = q => xs.filter(x => x.q === q).length;
  return `<p class="muted">Moments that show who you are becoming: something you handled, learned, said or did on your own. Add one with the + button (type 🌱 Evidence).</p>
  <div class="btns" style="margin-bottom:8px"><button class="btn" data-act="evnew">+ Add a moment</button></div>
  ${xs.length ? `<div class="chips">${EV_Q.filter(n).map(q => `<span class="tag" style="--c:var(--accent)">${q} · ${n(q)}</span>`).join('')}</div>
  <div class="card">${xs.map(ibItem).join('')}</div>` : '<div class="card"><p class="cheer">Nothing yet. Think of one thing this week you did a little better than before. That counts.</p></div>'}`;
}
const IB_SHEETS = {inbox: ['📥 Inbox', () => vInbox()], review: ['🌿 Weekly review', () => vReview()], evidence: ['🌱 Evidence of becoming', () => vEvidence()]};

// ---------- typing + clicks (merged into the main handlers) ----------
function ibInput(el, f) { // returns true when the page should re-render
  const [p, k] = f.split(':'), id = el.dataset.id, v = el.value;
  if (p === 'cap') { cap[k] = v; return false; }
  if (p === 'rv') { ((S.reviews ||= {})[id] ||= {})[k] = v; return false; }
  const x = (S.inbox || []).find(x => x.id === id); if (!x) return false;
  if (k === 'move') { if (v) ibMove(x, v); return !!v; }
  if (v || k === 't') x[k] = v; else delete x[k];
  return false;
}
addEventListener('input', e => { if (e.target.id === 'ibq') { ibq = e.target.value; document.getElementById('ibres').innerHTML = ibResults(ibq); } });
const ibFocus = sel => requestAnimationFrame(() => document.querySelector(sel)?.focus());
const ibActs = (id, el) => ({
  ibnew: () => { sheetFrom = el; sheet = 'inbox'; ibFocus('#cap-t'); },
  evnew: () => { capType = 'ev'; cap = {q: EV_Q[0]}; sheetFrom = el; sheet = 'inbox'; ibFocus('#cap-t'); },
  ibsearch: () => { sheetFrom = el; sheet = 'inbox'; ibFocus('#ibq'); },
  captype: () => { capType = id; if (id === 'learn') cap.rev ||= addDays(TODAY(), 7); ibFocus('#cap-t'); },
  capsave: () => { if (!capSave()) { ibFocus('#cap-t'); return true; } ibFocus('#cap-t'); },
  ibedit: () => { ibOpenId = ibOpenId === id ? null : id; },
  ibtype: () => { const [i, k] = id.split(':'), x = S.inbox.find(x => x.id === i); x.type = k; if (k === 'learn') x.rev ||= addDays(TODAY(), 7); },
  ibnudge: () => { S.inbox.find(x => x.id === id).at = TODAY(); },
  ibrev: () => { delete S.inbox.find(x => x.id === id).rev; },
  ibdel: () => { if (!confirm('Delete this?')) return true; S.inbox = S.inbox.filter(x => x.id !== id); ibOpenId = null; },
  ibgo: () => { const [k, v] = [id[0], id.slice(2)];
    if (k === 'd') { view = 'diary'; diaryDate = v; sheet = null; window.scrollTo(0, 0); }
    if (k === 'g') { view = 'tracks'; areaFilter = 'all'; openGoal = v; sheet = null; window.scrollTo(0, 0); }
    if (k === 'i') { sheet = 'inbox'; ibOpenId = v; ibq = ''; setTimeout(() => document.getElementById('ib-' + v)?.scrollIntoView({block: 'center'}), 0); } },
  clearold: () => { clearOld(); },
  welcomeok: () => { welcomeOff = true; },
  energy: () => { const d = S.days[TODAY()] || {}; setDay(TODAY(), {energy: d.energy === +id ? undefined : +id}); },
  rvdone: () => { ((S.reviews ||= {})[id] ||= {}).at = TODAY(); sheet = null; },
  rvcopy: () => { const txt = rvText(id); (navigator.clipboard?.writeText(txt) || Promise.reject()).then(() => { el.textContent = 'Copied ✓'; }, () => prompt('Copy this:', txt)); return true; },
});

// ---------- self-check (called from #selftest) ----------
function inboxTest(ok) {
  const S0 = S, t = '2026-12-08', c0 = [capType, cap];
  S = addInbox({goals: [{id: 'g1', title: 'Swim', area: 'skills', stages: [{id: 's1', t: 'Stage', steps: [{id: 'x1', t: 'Float 10 s', done: true, at: t}, {id: 'x2', t: 'Kick 10 m', done: false}]}]}],
    routines: [{id: 'r', f: 'd', t: 'water'}], done: {'d:2026-12-07:r': 1, 'd:2026-12-08:r': 1}, days: {'2026-12-02': {text: 'Felt calm at the pool today'}}, hours: {'2026-12-07': {A: 5}}, skin: {log: {'2026-12-07': {n: 'few'}}}});
  ok(S.inboxAdded && Array.isArray(S.inbox) && S.reviews && addInbox(S) === S, 'inbox: migration adds inbox + reviews once');
  capType = 'task'; cap = {t: '  Email the landlord ', due: '2026-12-07'};
  ok(capSave(t) && S.inbox[0].t === 'Email the landlord' && S.inbox[0].type === 'task' && S.inbox[0].due === '2026-12-07' && !cap.t, 'capture: one line + type + date');
  cap = {t: '  '}; ok(!capSave(t) && S.inbox.length === 1, 'capture: empty line is ignored');
  capType = 'learn'; cap = {t: 'Spaced repetition', use: 'Flashcards every Sunday', rev: t, due: 'x'};
  ok(capSave(t) && S.inbox[0].use === 'Flashcards every Sunday' && !S.inbox[0].due && cap.rev === '2026-12-15', 'learning: fields kept, next one gets a review date');
  S.inbox.push({id: 'w1', type: 'wait', t: 'Reply from the agent', at: '2026-11-30'}, {id: 'w2', type: 'wait', t: 'New', at: '2026-12-06'},
    {id: 't2', type: 'task', t: 'Later', due: '2026-12-20', at: t}, {id: 't3', type: 'task', t: 'Today one', due: t, at: t});
  ok(ibUrgent(t).map(x => x.t).join() === 'Email the landlord,Today one', 'Today: overdue + due today, oldest first');
  ok(ibStale(t).map(x => x.id).join() === 'w1', 'waiting for: only after 7 days');
  ok(ibReviews(t).length === 1 && ibReviews('2026-12-07').length === 0, 'learning: review shows when due');
  const ll = S.inbox.find(x => x.t === 'Email the landlord'); ibToggle(ll.id); ok(ibUrgent(t).length === 1 && ll.done === TODAY(), 'ticked task leaves Today');
  ok(ibSearch('POOL').some(r => r[0] === 'd:2026-12-02') && ibSearch('flashcards').some(r => r[0] === 'i:' + S.inbox.find(x => x.type === 'learn').id)
    && ibSearch('kick').some(r => r[0] === 'g:g1') && !ibSearch('k').length, 'search: diary, learning, track steps; 2+ letters');
  ibMove(S.inbox.find(x => x.id === 't2'), 'g1'); ok(S.goals[0].stages[0].steps.at(-1).t === 'Later' && !S.inbox.some(x => x.id === 't2'), 'inbox item moves into a track as a step');
  const ws = weekStats('2026-12-07', t); ok(ws.steps === 1 && ws.hours === 5 && ws.skin === 1 && ws.routines === 100 && ws.overdue === 0, 'weekly review numbers');
  ok(rvWeek('2026-12-07') === '2026-11-30' && rvWeek('2026-12-13') === '2026-12-07' && rvWeek('2026-12-10') === '2026-12-07', 'review: Monday = last week, Sunday = this week');
  ok(rvDue('2026-12-13') && !rvDue('2026-12-10'), 'review nudge on Sunday/Monday only');
  S.reviews['2026-12-07'] = {wins: 'swam', at: t}; ok(!rvDue('2026-12-13') && /wins.*: swam/.test(rvText('2026-12-07')), 'saved review stops the nudge; copy text has answers');
  ok(backupDue(t), 'backup nudge: never backed up'); S.lastBackup = '2026-11-30'; ok(!backupDue(t), 'no nudge within 14 days');
  S.lastBackup = '2026-11-20'; ok(backupDue(t), 'nudge after 14 days');
  const old = fromAny({v: 4, goals: [{id: 'k', title: 'kept', area: 'life', stages: []}], routines: [], days: {}, plansAdded: 1, skinAdded: 1});
  ok(old.inboxAdded && Array.isArray(old.inbox) && old.goals.some(x => x.title === 'kept'), 'old journals get an empty inbox, data kept');
  ok(!/banyan|ruby gaea|visa|oshc|cdu|hoai|placement/i.test(JSON.stringify(SEED_GOALS())), 'public seed has no personal details');
  capType = 'ev'; cap = {t: 'Stayed calm when a client shouted', q: 'Resilience'};
  ok(capSave(t) && S.inbox[0].q === 'Resilience' && cap.q === 'Resilience' && !ibOpen().some(x => x.type === 'ev'), 'evidence: saved with its quality, not in the to-sort Inbox');
  ok(evList('2026-12-07').length === 1 && /Evidence: Stayed calm.*Resilience/.test(rvText('2026-12-07')), 'evidence shows in that week\'s review');
  ok(awayDays('2026-12-01', t) === 7 && awayDays('', t) === 0 && awayDays(t, t) === 0, 'days away');
  S.inbox.push({id: 'o1', type: 'task', t: 'Old', due: '2026-12-01', at: '2026-12-01'}, {id: 'o2', type: 'task', t: 'Now', due: t, at: t});
  clearOld(t); ok(!S.inbox.find(x => x.id === 'o1').due && S.inbox.find(x => x.id === 'o1') && S.inbox.find(x => x.id === 'o2').due === t, 'welcome back: old dates cleared, tasks kept, today kept');
  S.days[t] = {energy: 0}; ok(lowDay(t) && !lowDay('2026-12-07'), 'low-energy day');
  S = S0; [capType, cap] = c0;
}
