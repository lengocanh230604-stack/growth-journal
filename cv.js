// CV + cover letter editor: a pop-up from the job boards (never from Today).
// PRIVACY: this site is public. The master CV + letter (phone, email, referees) live ONLY in this browser (S.cv):
// pasted once, restored from a backup, or copied in from the git-ignored notes/cv-master.js on the laptop.
// Never put them in a pushed file. Master texts never change when you tailor; each job gets its own copy (S.docs[job]).
const PAGE = 1123; // one A4 page at 96 dpi
// a newer master file on the laptop (CV_MASTER_VER) replaces the old master once; tailored job copies (S.docs) stay
if (window.CV_MASTER_CV && (!S.cv || (window.CV_MASTER_VER && S.cvVer !== window.CV_MASTER_VER))) { S.cv = {cv: window.CV_MASTER_CV, cl: window.CV_MASTER_CL || ''}; S.cvVer = window.CV_MASTER_VER; save(); }

// which words make an experience line relevant to a job (by the job's own words)
const KW = [[/youth|young|child|school|tutor|teach|OSHC|vacation care|IELTS|marking|invigilat/i, ['young', 'children', 'child', 'tutor', 'school', 'primary', 'student', 'wellbeing', 'group']],
  [/research|evaluation|survey|data|interview|panel|study|studies|Prolific|participant/i, ['research', 'evaluation', 'data', 'codebook', 'dashboard', 'participants', 'documentation', 'accurate']],
  [/hospital|health|simulated|patient|mental|warmline|AOD|alcohol|drug|rehab|recovery/i, ['hospital', 'patients', 'emotional', 'distress', 'mental', 'trauma-informed', 'recovery', 'harm']],
  [/case|child protection|justice|family|families|housing|homeless|crisis|refugee|migra/i, ['case', 'plans', 'families', 'risk', 'safety', 'trauma-informed', 'culturally', 'housing', 'referral']],
  [/support work|disab|NDIS|care|residential|behaviour/i, ['support', 'disability', 'behaviour', 'de-escalation', 'person-centred', 'daily', 'routines', 'notes']],
  [/retail|customer|event|shop|delivery|election|mystery|assistant|admin|data entry/i, ['communication', 'customer', 'community', 'diverse', 'accurate', 'reliable', 'information']]];
function cvWords(j) {
  const t = [j.job, j.notes, j.needs, j.stretch, j.how, (j.tags || []).join(' ')].join(' ');
  const w = KW.flatMap(([r, k]) => r.test(t) ? k : []);
  return w.length ? w : ['support', 'communication'];
}
const cvScore = (s, w) => w.reduce((n, k) => n + (s.toLowerCase().split(k).length - 1), 0);
const roleOf = j => j.job.split(/, | — | – /)[0].replace(/\s*\(.*?\)\s*/g, ' ').trim();
const orgOf = j => { const p = j.job.split(/, | — | – /); return p.length > 1 ? p[p.length - 1].replace(/\s*\(.*?\)\s*/g, ' ').trim() : 'your team'; };

function cvHTML(j, text) { // master text → tailored HTML: most relevant roles first (purple edge = fits this job)
  // Works with both layouts: "- Role, Org, date: what I did" lines, or a role line followed by "- " bullets (resume v6).
  const w = cvWords(j), L = text.split('\n').map(x => x.trim().replace(/^[•*–]\s*/, '- ')).filter(Boolean);
  let out = `<h2>${esc(L[0])}</h2>${L[1] ? `<p>${esc(L[1])}</p>` : ''}`, blocks = [], sec = '';
  const flush = () => { const sc = b => cvScore(b.join(' '), w);
    blocks.sort((a, b) => sc(b) - sc(a)); // stable: equal scores keep the master order
    out += blocks.map((b, k) => { const f = k < 3 && sc(b) ? 'fit' : ''; return b.map(l => { const bul = l.startsWith('- '), s = bul ? l.slice(2) : l, c = s.indexOf(':');
      return `<p class="${f}">${!bul ? `<b>${esc(s)}</b>` : c > 0 && c < 140 ? `<b>${esc(s.slice(0, c))}</b>${esc(s.slice(c))}` : '• ' + esc(s)}</p>`; }).join(''); }).join('');
    blocks = []; };
  const skills = (h, b) => { const sk = b.replace(/\.$/, '').split(/\s*[;•]\s*/).map(x => x.trim()).filter(Boolean).sort((a, z) => cvScore(z, w) - cvScore(a, w));
    out += `${h ? `<h3>${esc(h)}</h3>` : ''}<ul>${sk.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`; };
  const rest = L.slice(2);
  rest.forEach((l, i) => {
    if (l.startsWith('- ')) { const last = blocks[blocks.length - 1]; if (last && !last[0].startsWith('- ') && !last.loose) last.push(l); else blocks.push(Object.assign([l], {loose: 1})); return; }
    if (rest[i + 1]?.startsWith('- ') && !/^[A-Za-z &]+:?$/.test(l)) { blocks.push([l]); return; } // a role line with its bullets
    flush();
    const c = l.indexOf(':'), h = c > 0 && c < 40 ? l.slice(0, c) : '', b = h ? l.slice(c + 1).trim() : l;
    if (/skills/i.test(h) && b) return skills(h, b);
    if (/skills/i.test(sec) && /[;•]/.test(l) && !h) return skills('', l);
    if (h) { sec = h; out += `<h3>${esc(h)}</h3>${b ? `<p>${esc(b)}</p>` : ''}`; }
    else if (l.length < 40 && !/[.,]$/.test(l)) { sec = l; out += `<h3>${esc(l)}</h3>`; } // a heading line on its own, e.g. Experience
    else out += `<p>${esc(l)}</p>`;
  });
  flush();
  return out;
}
const OLDJOB = /Life Without Barriers|\bLWB\b|residential|in the home/i; // what the master letter (LWB v4) says about its old job
function clHTML(j, text) { // yellow = still talks about the old job: rewrite it in your words and the yellow goes away
  const org = orgOf(j), date = new Date().toLocaleDateString('en-AU', {day: 'numeric', month: 'long', year: 'numeric'});
  return text.split('\n').filter(x => x.trim()).map((p, k) => {
    const q = p.replace(/\b\d{1,2} [A-Z][a-z]+ 20\d\d\b/, date).replace(/Life Without Barriers Recruitment Team/g, 'Hiring Team')
      .replace(/the Youth Worker \(Residential Care\) position in Darwin/, `the ${roleOf(j)} role`).replace(/Life Without Barriers/g, org);
    return `<p class="${k > 2 && !/^Dear |Team$|^Yours/.test(p) && OLDJOB.test(p) ? 'rw' : ''}">${esc(q)}</p>`;
  }).join('');
}

// ---------- the pop-up ----------
let edJob = null, edK = 'cv';
const $ = id => document.getElementById(id);
function buildEd() {
  if ($('ed')) return;
  document.body.insertAdjacentHTML('beforeend', `<div class="ed" id="ed" hidden role="dialog" aria-modal="true" aria-labelledby="edT">
  <div class="edbar"><b id="edT" class="grow" style="font-family:var(--serif);font-weight:500"></b><span class="meter" id="meter"></span><button class="x" id="edX" aria-label="Close">✕</button></div>
  <div class="edbar"><button class="chip small" id="tCV">CV</button><button class="chip small" id="tCL">Cover letter</button>
    <button class="chip small" id="addB">+ Bullet</button><button class="chip small" id="addR">+ Role</button><button class="chip small" id="edReset">Reset</button>
    <button class="chip small" id="edCopy">Copy</button><button class="chip small" id="edPrint">Save as PDF</button><button class="chip small" id="edMaster">Master texts</button></div>
  <div class="tip" id="tip" aria-live="polite"></div>
  <div class="stage" id="stage"><div class="scaler" id="scaler"><div class="paper" id="paper" contenteditable="true" spellcheck="true"></div></div>
    <div id="setup" class="card" hidden style="margin:12px"><h3>Your master CV and cover letter</h3>
      <p class="muted">Paste them once. They are saved only in this browser (never on the website) and go into your backup file. Tailoring a job never changes them. Phone: paste here, or restore a backup from the laptop.</p>
      <div class="field"><b>Master CV (line 1 name, line 2 contact, then "Heading: text" lines; roles start with "- ")</b><textarea id="cvIn" rows="8"></textarea></div>
      <div class="field"><b>Master cover letter (one paragraph per line)</b><textarea id="clIn" rows="8"></textarea></div>
      <div class="btns"><button class="btn" id="cvSave">Save master texts</button><button class="btn ghost" id="cvCancel">Cancel</button></div></div></div>
</div>`);
  $('edX').onclick = closeEd;
  $('tCV').onclick = () => { edK = 'cv'; loadDoc(); };
  $('tCL').onclick = () => { edK = 'cl'; loadDoc(); };
  $('paper').oninput = () => { const n = getSelection().anchorNode, el = n && (n.nodeType === 1 ? n : n.parentElement).closest('.rw'); if (el) el.classList.remove('rw'); keepDoc(); };
  $('addB').onclick = () => insertAtCaret('<li>New point: type here</li>');
  $('addR').onclick = () => insertAtCaret('<p><b>Role, Organisation, Dates</b>: what you did and what changed because of it.</p>');
  $('edReset').onclick = () => { if (confirm('Throw away the edits to this copy and start again from the master?')) { delete docs()[edK]; save(); loadDoc(); } };
  $('edCopy').onclick = async () => { try { await navigator.clipboard.writeText($('paper').innerText); $('edCopy').textContent = 'Copied ✓'; } catch { $('edCopy').textContent = 'Select the text and copy'; } setTimeout(() => $('edCopy').textContent = 'Copy', 1500); };
  $('edPrint').onclick = () => print();
  $('edMaster').onclick = () => showSetup(true);
  $('cvSave').onclick = () => { const cv = $('cvIn').value.trim(), cl = $('clIn').value.trim(); if (!cv) return alert('Paste your master CV first.');
    S.cv = {cv, cl}; save(); showSetup(false); };
  $('cvCancel').onclick = () => S.cv ? showSetup(false) : closeEd();
  addEventListener('resize', () => !$('ed').hidden && fit());
}
const docs = () => (S.docs ||= {})[edJob] ||= {};
function openEd(job) { buildEd(); edJob = job; edK = 'cv'; $('ed').hidden = false; document.body.style.overflow = 'hidden'; S.cv ? loadDoc() : showSetup(true); $('edX').focus(); }
function closeEd() { $('ed').hidden = true; document.body.style.overflow = sheet ? 'hidden' : ''; document.querySelector(`#sheet [data-act="cv"]`)?.focus(); }
function showSetup(on) {
  $('setup').hidden = !on; $('scaler').hidden = on;
  for (const b of ['tCV', 'tCL', 'addB', 'addR', 'edReset', 'edCopy', 'edPrint', 'edMaster']) $(b).hidden = on;
  if (on) { $('cvIn').value = S.cv?.cv || ''; $('clIn').value = S.cv?.cl || ''; $('tip').textContent = ''; $('meter').textContent = ''; $('edT').textContent = 'Master texts'; }
  else loadDoc();
}
function loadDoc() {
  const j = allJobs().find(x => x.job === edJob) || {job: edJob}, d = docs();
  $('edT').textContent = (edK === 'cv' ? 'CV' : 'Cover letter') + ' · ' + roleOf(j);
  $('paper').innerHTML = d[edK] || (edK === 'cv' ? cvHTML(j, S.cv.cv) : clHTML(j, S.cv.cl || 'Paste your master cover letter in Master texts.'));
  $('tCV').classList.toggle('on', edK === 'cv'); $('tCL').classList.toggle('on', edK === 'cl');
  $('tCV').setAttribute('aria-pressed', edK === 'cv'); $('tCL').setAttribute('aria-pressed', edK === 'cl');
  fit();
}
function keepDoc() { docs()[edK] = $('paper').innerHTML; save(); fit(); }
function meter() { // measure at real A4 size, whatever the screen
  const c = $('paper').cloneNode(true); c.removeAttribute('id'); c.classList.add('a4'); document.body.append(c);
  const p = c.scrollHeight / PAGE; c.remove();
  const m = $('meter'); m.textContent = (p > 2.01 ? 'Over! ' : '') + p.toFixed(1) + ' / 2 pages'; m.classList.toggle('over', p > 2.01);
  const rw = $('paper').querySelectorAll('.rw').length;
  $('tip').textContent = edK === 'cv' ? 'Copy for this job: purple-edged roles fit it best and moved up. Tap any text to edit. The red line is the page break. Your master CV never changes.'
    : rw ? `${rw} yellow line${rw > 1 ? 's' : ''} still talk about the old job. Rewrite each in your words; the yellow goes away.` : 'No old-job lines left. Read it once out loud, then save as PDF.';
  return p;
}
function fit() {
  const sc = $('scaler');
  if (innerWidth <= 700) Object.assign(sc.style, {transform: 'none', width: 'auto', marginLeft: '0', height: 'auto'});
  else { const w = Math.min(1, ($('stage').clientWidth - 24) / 794); Object.assign(sc.style, {transform: `scale(${w})`, width: '794px', marginLeft: Math.max(12, ($('stage').clientWidth - 794 * w) / 2) + 'px', height: $('paper').offsetHeight * w + 'px'}); }
  return meter();
}
function insertAtCaret(html) {
  const P = $('paper'), sel = getSelection(); let n = sel.rangeCount && sel.getRangeAt(0).startContainer;
  while (n && n !== P && n.parentNode !== P && n.nodeName !== 'LI') n = n.parentNode;
  if (!P.contains(n) || n === P) n = null;
  const t = document.createElement('div'); t.innerHTML = html; let el = t.firstChild;
  if (el.nodeName === 'LI') { if (n?.nodeName === 'LI') n.after(el); else { const ul = n?.nodeName === 'UL' ? n : [...P.querySelectorAll('ul')].pop(); if (ul) ul.append(el); else { const u = document.createElement('ul'); u.append(el); P.append(u); } } }
  else if (n) (n.nodeName === 'LI' ? n.parentNode : n).after(el); else P.append(el);
  const r = document.createRange(); r.selectNodeContents(el); sel.removeAllRanges(); sel.addRange(r); P.focus(); keepDoc();
}
addEventListener('keydown', e => { if (e.key === 'Escape' && $('ed') && !$('ed').hidden) { e.stopImmediatePropagation(); closeEd(); } }, true); // Esc closes this before the board

if (location.hash === '#selftest') {
  const ok = (c, m) => c || console.error('FAIL', m);
  const master = 'Sam Lee\nDarwin | 0400 000 000\nProfile: Student.\nKey Skills: Filing; Tutoring children; Data dashboards.\nExperience:\n- Clerk, Shop, 2024: filing.\n- Tutor, School, 2025: tutoring children at a primary school.';
  const h = cvHTML({job: 'Vacation care educator, Camp Australia'}, master);
  ok(h.indexOf('Tutor') < h.indexOf('Clerk') && /class="fit"><b>Tutor/.test(h), 'CV moves the relevant role up');
  ok(h.indexOf('Tutoring children') < h.indexOf('Filing'), 'CV sorts skills by fit');
  const l = clHTML({job: 'Youth Worker, YWCA'}, 'Me\nContact\n25 November 2026\nLife Without Barriers Recruitment Team\nDear Life Without Barriers Recruitment Team,\nI am writing to apply for the Youth Worker (Residential Care) position in Darwin.\nI like the hands-on work in the home.\nThanks.');
  ok(/YWCA|Hiring Team/.test(l) && !/Life Without Barriers/.test(l) && (l.match(/class="rw"/g) || []).length === 2, 'letter swaps the old job and marks 2 old-job lines');
  ok(roleOf({job: 'Residential Youth Worker (casual), Life Without Barriers'}) === 'Residential Youth Worker' && orgOf({job: 'A, B'}) === 'B', 'role + org from the job name');
  ok(!S.cv || !document.documentElement.outerHTML.includes(S.cv.cv.split('\n')[1]), 'no private CV text in the page');
  const v6 = cvHTML({job: 'Vacation care educator, Camp Australia'}, 'Sam Lee\nDarwin | 0400 000 000\nKey Skills\nFiling • Tutoring children • Data dashboards\nExperience\nClerk — Shop, Jan 2024 – Dec 2024\n- Filed papers.\nTutor — SAIL Program, Nov 2024 – Nov 2025\n- Helped primary-school children with homework.\nEducation\nBachelor of Psychology, Monash University');
  ok(v6.indexOf('Tutor —') < v6.indexOf('Clerk —') && /class="fit"><b>Tutor —/.test(v6) && v6.indexOf('Helped') < v6.indexOf('Filed'), 'v6 layout: role + its bullets move up together');
  ok(v6.indexOf('<li>Tutoring children') < v6.indexOf('<li>Filing') && /<h3>Education<\/h3>/.test(v6), 'v6 layout: skills list sorted, headings kept');
  console.log('cv selftest done');
}
