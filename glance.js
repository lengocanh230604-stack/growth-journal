// v9 (8 Dec 2026): "At a glance": one read-only page of tiles (month, my day, next steps, focus, inbox, practice + skin,
// a start timer, well done, kitchen). Tap a tile to go to the editable place. Opens as a wide pop-up from ▦ (header) or Today.
// No new toolbar tab. Job steps stay private here too ("🔒 Personal check-in"), like on Today.
const glTile = (act, id, html, cls = '') => `<div class="tile ${cls}" data-act="${act}" data-id="${id}" role="button" tabindex="0">${html}</div>`;
const glRing = (p, c, label) => `<div class="ring" style="--p:${p};--c:${c}"><b>${label}</b></div>`;
const glRow = (act, id, left, right = '') => `<button class="glrow" data-act="${act}" data-id="${esc(id)}"><span class="grow">${left}</span>${right ? `<span class="muted">${right}</span>` : ''}</button>`;
const isJobG = g => g.area === 'main' || g.area === 'side';

function glCal() { // this month, Monday first; • = a deadline (focus tracks, dated tasks); green = diary written
  const t = TODAY(), ym = t.slice(0, 7), first = ym + '-01', start = addDays(first, -wday(first));
  const dl = new Set([...S.goals.filter(g => g.focus).flatMap(g => [g.by, ...g.stages.filter(s => s.steps.some(x => !x.done)).map(s => s.by)]), ...ibOpen().map(x => x.due)].filter(Boolean));
  const cells = [...Array(42)].map((_, i) => addDays(start, i)).filter((d, i) => i < 35 || d.startsWith(ym));
  return glTile('go', 'diary', `<div class="row"><h3 class="grow">${new Date(t + 'T12:00').toLocaleDateString(undefined, {month: 'long', year: 'numeric'})}</h3><span class="muted"><span style="color:#e58a9a">●</span> deadline</span></div>
    <div class="cal">${DAYN.map(n => `<span class="muted">${n[0]}</span>`).join('')}${cells.map(d => `<button data-act="ibgo" data-id="d:${d}" class="${d.startsWith(ym) ? '' : 'out'} ${S.days[d]?.text ? 'wr' : ''} ${d === t ? 'now' : ''}" aria-label="Diary ${nice(d)}${dl.has(d) ? ', deadline' : ''}">${+d.slice(8)}${dl.has(d) ? '<i></i>' : ''}</button>`).join('')}</div>`);
}
function glDay() {
  const t = TODAY(), day = S.days[t] || {}, daily = S.routines.filter(r => r.f === 'd'), dd = daily.filter(isDone).length, ws = weekStats(periodKey('w', t));
  return glTile('go', 'today', `<h3>My day</h3><div class="row">${glRing(pct(dd, daily.length), 'var(--skills)', `${dd}/${daily.length}`)}
    <div class="grow"><div>${day.mood != null ? MOODS[day.mood].join(' ') : 'Mood: not yet'}</div><div class="muted">${day.energy != null ? ENERGY[day.energy] : 'Energy: not yet'}</div><div class="muted">daily routine</div></div></div>
    <div class="glnums"><span><b>${ws.steps}</b>steps this week</span><span><b>${ws.practice}</b>practice days</span><span><b>${ibOpen().filter(x => x.type === 'task').length}</b>open tasks</span></div>`);
}
function glNext() {
  const ns = S.goals.filter(g => g.focus).map(nextStep).filter(Boolean), job = ns.filter(n => isJobG(n.g) && daysTo(due(n)) <= 7);
  const rows = [...ns.filter(n => !isJobG(n.g)).map(n => [due(n), glRow('ibgo', 'g:' + n.g.id, esc(n.step.t), when(due(n)))]),
    ...ibOpen().filter(x => x.type === 'task' && x.due).map(x => [x.due, glRow('ibgo', 'i:' + x.id, '☐ ' + esc(x.t), when(x.due))]),
    ...(job.length ? [[due(job[0]), glRow('jobopen', job[0].g.tool || 'main', '🔒 Personal check-in', when(due(job[0])))]] : [])].sort((a, b) => a[0].localeCompare(b[0])).slice(0, 6);
  return glTile('go', 'tracks', `<h3>Next steps</h3>${rows.map(r => r[1]).join('') || '<p class="muted">Nothing waiting. Enjoy it.</p>'}`);
}
function glFocus() {
  const f = Object.entries(S.reviews || {}).filter(([, r]) => r.focus).sort((a, b) => b[0].localeCompare(a[0]))[0];
  return glTile('go', 'tracks', `<h3>Focus</h3>${S.goals.filter(g => g.focus).map(g => `<div style="margin:6px 0"><div class="row"><span class="grow">${isJobG(g) ? '🔒 Job track' : esc(g.title.slice(0, 48))}</span><span class="muted">${goalPct(g)}%</span></div>${bar('gl-' + g.id, goalPct(g), col(g.area))}</div>`).join('') || '<p class="muted">No focus tracks yet.</p>'}
    ${f ? `<p class="muted" style="margin:8px 0 0">This week I said: ${esc(f[1].focus.slice(0, 120))}</p>` : ''}`);
}
function glInbox() {
  const o = ibOpen(), n = k => o.filter(x => x.type === k).length;
  return glTile('sheet', 'inbox', `<h3>📥 Inbox</h3><div class="glnums">${['task', 'wait', 'idea', 'learn'].map(k => `<span><b>${n(k)}</b>${IB_TYPES[k][1].toLowerCase()}</span>`).join('')}</div>
    ${ibUrgent().length ? `<p class="muted" style="margin:8px 0 0">${ibUrgent().length} due today or overdue</p>` : ''}${rvDue() ? glRow('sheet', 'review', '🌿 Weekly review · 10 min', 'start ›') : ''}`);
}
function glPractice() {
  const A = skSteps('am'), P = skSteps('pm'), a = A.filter(x => skDone(x)).length, p = P.filter(x => skDone(x)).length, n = skStreak();
  return glTile('go', 'today', `<h3>Practice + skin</h3>${practices().map(g => glRow('sheet', 'plan:' + g.id, `${planOf(g).icon} ${esc(planOf(g).short)}`, planTask(g) ? (planDone(g, TODAY()) ? 'done ✓' : 'to do') : 'rest day')).join('')}
    ${glRow('sheet', 'skin', '🧴 Skin', `AM ${a}/${A.length} · PM ${p}/${P.length}${n ? ` · ${n}-day streak` : ''}`)}`);
}
function glTimer() {
  const n = S.goals.filter(g => g.focus && !isJobG(g)).map(nextStep).filter(Boolean).sort((a, b) => due(a).localeCompare(due(b)))[0];
  return glTile('go', 'today', `<span class="muted" style="color:inherit">Start timer</span><p class="dish" style="margin:4px 0 10px">${n ? esc(n.step.t) : 'Pick one small thing'}</p>
    <button class="btn" data-act="timer" data-id="next" data-min="10">${tm.key === 'next' ? fmtT() : 'Start 10 min'}</button>`, 'dark');
}
function glWell() {
  const t = TODAY(), daily = S.routines.filter(r => r.f === 'd'), all = daily.length && daily.every(isDone), ev = evList()[0], glad = S.days[t]?.glad;
  return glTile('sheet', 'evidence', all ? '<h3>Well done 🌸</h3><p>Daily routine done today.</p>' : glad ? `<h3>Glad I did</h3><p>${esc(glad)}</p>`
    : ev ? `<h3>🌱 Latest evidence</h3><p>${esc(ev.t)}</p><span class="muted">${esc(ev.q)} · ${nice(ev.at)}</span>` : `<h3>🌱 Evidence</h3><p class="cheer">${CHEERS[new Date().getDate() % CHEERS.length]}</p>`);
}
const glKitchen = () => glTile('sheet', 'kitchen', `<h3>Kitchen</h3><div class="row">${glRing(Math.min(100, pct(cookedMonth(), S.cookGoal)), 'var(--cook)', `${cookedMonth()}/${S.cookGoal}`)}<span class="muted grow">different dishes this month. Tap for what to cook.</span></div>`);
const vGlance = () => `<p class="muted">Everything at a glance. Tap a tile to open it and change things.</p>
  <div class="glance">${[glCal, glDay, glNext, glFocus, glInbox, glPractice, glWell, glTimer, glKitchen].map(f => f()).join('')}</div>`;
IB_SHEETS.glance = ['▦ At a glance', () => vGlance()];
addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches?.('.tile[role=button]')) { e.preventDefault(); e.target.click(); } });

function glanceTest(ok) {
  const S0 = S;
  S = addInbox({...S0, goals: [{id: 'j', area: 'main', tool: 'main', focus: true, title: 'Secret job', stages: [{id: 's', t: 'x', by: TODAY(), steps: [{id: 'a', t: 'Email the secret employer', done: false}]}]},
    {id: 'k', area: 'skills', focus: true, title: 'Swim', stages: [{id: 's2', t: 'y', by: TODAY(), steps: [{id: 'b', t: 'Float 10 s', done: false}]}]}], inboxAdded: 0, inbox: [], reviews: {}});
  const h = vGlance();
  ok((h.match(/class="tile/g) || []).length === 9, 'glance: 9 tiles');
  ok(h.includes(`data-id="d:${TODAY()}"`) && /class="[^"]*now/.test(h) && /<i><\/i>/.test(h), 'glance: calendar has today + a deadline dot');
  ok(h.includes('Float 10 s') && !h.includes('secret employer') && !h.includes('Secret job') && h.includes('Personal check-in'), 'glance: job steps stay private');
  S = S0;
}
