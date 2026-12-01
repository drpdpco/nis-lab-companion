/* NIS Lab Companion: 15-week plan, micro-project groups, weekly progress log and PDF report cards.
   Loaded before lms.js; everything here runs only after sign-in, so it may use lms.js globals. */

const TOTAL_WEEKS = 15;

/* The department's micro-project list (lab = a matching lab page in this app, if any). */
const MP_LIST = [
  {n: 1, co: ['CO3', 'CO4'], lab: 'mp-audio', title: 'Implement communication system using steganography. Encrypt audio file and message using any cryptography technique.'},
  {n: 2, co: ['CO3', 'CO4'], lab: 'mp-image', title: 'Implement communication system using steganography. Encrypt image and message using any cryptography technique.'},
  {n: 3, co: ['CO3', 'CO5'], lab: 'mp-clientserver', title: 'Implement Client/Server communication using cryptography tools in laboratory.'},
  {n: 4, co: ['CO3'], lab: 'mp-twotech', title: 'User A wants to send message to user B securely on network. (i) Select any two techniques to encrypt message and implement both. (ii) Evaluate result of implementation and compare complexity of both techniques. (iii) Prepare report.'},
  {n: 5, co: ['CO1', 'CO2'], lab: 'mp-mfa', title: 'Prepare admin level report of company who wants to allocate fixed system to each employee for authentic access to maintain security. (i) Explain various single level authentication methods. (ii) Apply the weakness and security threats to this problem. (iii) Suggest multi-factor authentication. (iv) Compare impact of single and multi-factor authentication.'},
  {n: 6, co: ['CO3'], lab: 'a-signature', title: 'Explain the role of digital signatures in verifying authenticity and integrity in a communication system.'},
  {n: 7, co: ['CO3', 'CO5'], lab: 'a-email', title: 'Illustrate the use of cryptography in securing email communication.'},
  {n: 8, co: ['CO3'], lab: 'a-caesar', title: 'Encrypt the message "HELLO PDPOLY" using a Caesar cipher with a shift of 3. Write a C program to implement Caesar cipher technique to perform encryption and decryption of text.'},
  {n: 9, co: ['CO3'], lab: 'a-algos', title: 'Describe algorithms for symmetric and asymmetric cryptography.'},
  {n: 10, co: ['CO1', 'CO4'], lab: 'a-attacks', title: 'Explain the difference between active and passive security attacks. Provide examples of each.'},
  {n: 11, co: ['CO2'], lab: 'a-access', title: 'Compare and contrast DAC, MAC, and RBAC in terms of security, flexibility, and ease of use.'},
  {n: 12, co: ['CO3', 'CO5'], lab: 'mp-cert', title: 'Create Digital Certificate using any suitable application.'},
  {n: 13, co: ['CO3'], lab: 'a-caesar', title: 'Prepare a report on substitution cipher techniques.'},
  {n: 14, co: ['CO3'], lab: 'mp-twotech', title: 'Performance evaluation of Transposition techniques (Simple columnar and Rail Fence technique). Implement simple columnar transposition encryption technique to perform encryption of text using C.'},
  {n: 15, co: ['CO1', 'CO5'], lab: '', title: 'Report on Cloud security: essential characteristics, service model, deployment model, cloud specific security threats.'},
  {n: 16, co: ['CO1', 'CO3'], lab: 'a-algos', title: 'Write a detailed report on Diffie-Hellman key exchange algorithm, implementation, application in cryptography, and man-in-the-middle attack. Write a C program to implement Diffie-Hellman key exchange algorithm to perform encryption of text.'},
  {n: 17, co: ['CO4', 'CO5'], lab: 'a-email', title: 'Write a detailed report on network security and email security.'},
  {n: 18, co: ['CO2'], lab: '', title: 'Write a utility using C/Shell programming to create strong password authentication (password should be more than 8 characters, and a combination of digits, letters and special characters #, %, &, @).'},
  {n: 19, co: ['CO3'], lab: 'mp-twotech', title: 'Implement Rail Fence encryption technique to perform encryption of text using C.'},
  {n: 20, co: ['CO3'], lab: '', title: 'Implement Vernam cipher encryption technique to perform encryption of text using C.'}
];
const mpItem = n => MP_LIST.find(m => m.n === +n);
const mpShort = (n, len = 70) => { const m = mpItem(n); return m ? 'MP ' + m.n + ': ' + (m.title.length > len ? m.title.slice(0, len) + '…' : m.title) : 'Not allocated'; };

/* Starting 15-week plan. Teachers edit it in the app; this is only the default. */
const DEFAULT_PLAN = [
  {title: 'Introduction to information security', co: ['CO1'], topics: 'Need for security, CIA triad, assets, threats, vulnerabilities and risk.', activities: 'Read the course overview. Explore the attack simulator.', milestone: 'Form micro-project groups (3–4 students) and shortlist topics from the micro-project list.'},
  {title: 'Types of cyber attacks and threats', co: ['CO1'], topics: 'Active and passive attacks, malware, phishing, DoS/DDoS, social engineering.', activities: 'Assignment: active vs passive attacks.', milestone: 'Micro project allocated. Write the proposal: aim, plan of work, resources required.'},
  {title: 'Threat management and security policy', co: ['CO1', 'CO4'], topics: 'Threat modelling, security policies, backups, physical security.', activities: 'Assignment bank: CO1 tasks.', milestone: 'Literature survey and information collection.'},
  {title: 'User authentication', co: ['CO2'], topics: 'Passwords, PINs, tokens, smart cards, biometrics, single and multi-factor authentication.', activities: 'Study the MFA admin report lab.', milestone: 'Finalise approach, tools and methodology. Submit literature summary.'},
  {title: 'Access control', co: ['CO2'], topics: 'DAC, MAC, RBAC, access control lists, least privilege.', activities: 'Assignment: DAC, MAC and RBAC.', milestone: 'Design: algorithm, flowchart or report outline.'},
  {title: 'Cryptography basics and substitution ciphers', co: ['CO3'], topics: 'Terminology, Caesar, monoalphabetic, Vigenère, Playfair, Vernam.', activities: 'Assignment: Caesar cipher.', milestone: 'Implementation / drafting – part 1.'},
  {title: 'Transposition ciphers and steganography', co: ['CO3'], topics: 'Rail fence, simple columnar transposition, steganography.', activities: 'Try the image and audio steganography labs.', milestone: 'Implementation / drafting – part 2.'},
  {title: 'Symmetric key algorithms', co: ['CO3'], topics: 'Block and stream ciphers, DES, 3DES, AES.', activities: 'Assignment: symmetric and asymmetric algorithms.', milestone: 'Implementation – part 3. Mid-term progress review with guide.'},
  {title: 'Asymmetric key algorithms', co: ['CO3'], topics: 'RSA, Diffie–Hellman key exchange, man-in-the-middle attack.', activities: 'Assignment: RSA key generation.', milestone: 'Complete implementation or first full draft.'},
  {title: 'Hashing, digital signatures and certificates', co: ['CO3'], topics: 'Hash functions, digital signatures, PKI, X.509 certificates.', activities: 'Assignment: digital signatures. Create a digital certificate.', milestone: 'Testing and evaluation: collect results and screenshots.'},
  {title: 'Firewalls', co: ['CO4'], topics: 'Packet filter, stateful, application gateway, DMZ, firewall policies.', activities: 'Assignment bank: Windows Defender Firewall rule.', milestone: 'Fix issues; analyse and compare results.'},
  {title: 'Intrusion detection and security tools', co: ['CO4'], topics: 'IDS/IPS, honeypots, antivirus, vulnerability scanning.', activities: 'Assignment bank: IDS vs IPS, Nmap on lab VM.', milestone: 'Write the report: introduction, method, results, conclusion.'},
  {title: 'Network and email security', co: ['CO5'], topics: 'IPsec, VPN, TLS/SSL, PGP, S/MIME.', activities: 'Assignment: securing email.', milestone: 'Report review with guide; make corrections.'},
  {title: 'Database, cloud security and cyber law', co: ['CO5'], topics: 'Database security, SQL injection, cloud security, IT Act 2000.', activities: 'Assignment bank: SQL injection and database roles.', milestone: 'Prepare presentation and demonstration.'},
  {title: 'Revision and assessment', co: ['CO1', 'CO2', 'CO3', 'CO4', 'CO5'], topics: 'Revision of all units.', activities: 'Submit online course certificate (Infosys Springboard / NPTEL).', milestone: 'Final report submission, demonstration and viva.'}
];

/* ---------- plan and dates ---------- */
let PLAN = null;
async function ensurePlan(force) {
  if (!PLAN || force) {
    let p = null; try { p = await API.getPlan(); } catch {}
    PLAN = {start: p?.start || null, weeks: (p?.weeks?.length === TOTAL_WEEKS ? p.weeks : DEFAULT_PLAN).map(w => ({...w, co: [...(w.co || [])]}))};
  }
  return PLAN;
}
const isoLocal = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const addDays = (iso, n) => { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return isoLocal(d); };
const dayDiff = (a, b) => Math.round((new Date(a + 'T00:00:00') - new Date(b + 'T00:00:00')) / 864e5);
function weekRange(n) { if (!PLAN?.start) return null; const from = addDays(PLAN.start, (n - 1) * 7); return {from, to: addDays(from, 6)}; }
function currentWeek() { if (!PLAN?.start) return null; return Math.floor(dayDiff(today(), PLAN.start) / 7) + 1; }
function weekOfAssignment(a) {
  if (a.week) return +a.week;
  if (!PLAN?.start || !a.due) return null;
  return Math.min(TOTAL_WEEKS, Math.max(1, Math.floor(dayDiff(a.due, PLAN.start) / 7) + 1));
}
const fmtShort = iso => new Date(iso + 'T00:00:00').toLocaleDateString(undefined, {day: 'numeric', month: 'short'});
const rangeLabel = n => { const r = weekRange(n); return r ? fmtShort(r.from) + ' – ' + fmtShort(r.to) : 'Dates not set'; };
const progId = (gid, n) => gid + '_w' + n;
const PSTATE = {approved: ['Approved', 'ok'], submitted: ['Waiting for review', 'key'], returned: ['Returned', 'bad']};
const progChip = p => p ? `<span class="chip ${PSTATE[p.status]?.[1] || ''}">${PSTATE[p.status]?.[0] || esc(p.status)}</span>` : '<span class="chip">Not written</span>';
function weekStrip(prog, gid) {
  const cw = currentWeek();
  return `<span class="wkstrip" aria-label="Weekly progress">${Array.from({length: TOTAL_WEEKS}, (_, i) => { const p = prog.find(x => x.groupId === gid && +x.week === i + 1); const c = p ? {approved: 'a', submitted: 's', returned: 'r'}[p.status] || '' : ''; return `<i class="${c}${cw === i + 1 ? ' now' : ''}" title="Week ${i + 1}: ${p ? (PSTATE[p.status]?.[0] || p.status) : 'not written'}"></i>`; }).join('')}</span>`;
}

/* ---------- Weekly plan (everyone) ---------- */
async function weeksView(main) {
  loading(main, 'the weekly plan');
  await ensurePlan(true);
  const staff = isStaff(ME); const as = await API.listAssignments();
  let mine = as, sm = {}, prog = [], g = null;
  if (staff) prog = await API.listProgress();
  else { mine = as.filter(a => targets(a, ME)); sm = await mySubMap(mine); g = myGroup(ME); prog = g ? await API.listProgress({member: ME.uid}) : []; }
  const cw = currentWeek(); const inSem = cw >= 1 && cw <= TOTAL_WEEKS;
  main.innerHTML = `<div class="wrap">
    <header class="vhead"><div class="eyebrow"><span>15-week plan</span>${inSem ? `<span class="chip key">This is week ${cw}</span>` : ''}</div><h1>Week by week</h1>
      <p class="lede">${PLAN.start ? `Semester runs ${esc(fmtDate(PLAN.start))} to ${esc(fmtDate(weekRange(TOTAL_WEEKS).to))}.` : 'The semester start date has not been set yet, so weeks have no dates.'} Each week lists the topics, your tasks and the micro-project milestone${staff ? '' : ' your group should report on'}.</p>
      <div class="row">${inSem ? '<button class="btn" id="wkJump">Jump to this week</button>' : ''}${staff ? '<a class="btn primary" href="#plan-edit">Edit the plan</a>' : (g ? '<a class="btn primary" href="#mygroup">Open my group\'s progress log</a>' : '')}</div>
      ${staff && !PLAN.start ? '<div class="verdict bad">Set the semester start date in <a href="#plan-edit">Edit the plan</a> so weeks get dates and tasks fall into the right week.</div>' : ''}
      ${!staff && !g ? '<div class="verdict idle">You are not in a micro-project group yet. Your teacher will add you.</div>' : ''}</header>
    <div class="weeks">${PLAN.weeks.map((w, i) => { const n = i + 1; const tasks = mine.filter(a => weekOfAssignment(a) === n); const p = g && prog.find(x => x.groupId === g.id && +x.week === n);
      return `<section class="weekcard${n === cw ? ' now' : ''}${cw && n < cw ? ' past' : ''}" id="wk${n}">
        <div class="wkhead"><span class="wknum">W${n}</span><div class="stack" style="gap:2px;min-width:0"><b>${esc(w.title || 'Week ' + n)}</b><span class="small muted">${esc(rangeLabel(n))}${n === cw ? ' · this week' : ''}</span></div><span class="row" style="gap:4px">${coChips(w.co)}</span></div>
        ${w.topics ? `<p class="small"><b>Topics:</b> ${esc(w.topics)}</p>` : ''}${w.activities ? `<p class="small"><b>Activities:</b> ${esc(w.activities)}</p>` : ''}
        ${tasks.length ? `<div class="stack" style="gap:6px">${tasks.map(a => { if (staff) return `<div class="row small"><span class="chip">${a.group ? 'Group' : 'Individual'}</span><a href="#review-${esc(a.id)}">${esc(a.title)}</a><span class="muted">due ${esc(fmtDate(a.due))}</span></div>`; const st = subState(a, sm[a.id]); return `<div class="row small"><span class="chip ${st.chip}">${esc(st.label)}</span><a href="#work-${esc(a.id)}">${esc(a.title)}</a><span class="muted">due ${esc(fmtDate(a.due))}</span></div>`; }).join('')}</div>` : ''}
        <div class="milestone"><span class="small"><b>Micro-project:</b> ${esc(w.milestone || '—')}</span>${staff ? `<span class="small muted">${prog.filter(x => +x.week === n).length} of ${GROUPS.length} groups reported</span>` : (g ? `<span class="row" style="gap:6px">${progChip(p)}<a class="btn sm" href="#mygroup" data-wk="${n}">${p ? 'Open' : 'Write progress'}</a></span>` : '')}</div>
      </section>`; }).join('')}</div></div>`;
  $('#wkJump')?.addEventListener('click', () => $('#wk' + cw)?.scrollIntoView({behavior: 'smooth', block: 'start'}));
  $$('[data-wk]').forEach(b => b.addEventListener('click', () => { openWeek = +b.dataset.wk; }));
}

/* ---------- Edit plan (staff) ---------- */
async function planEditView(main) {
  loading(main, 'the plan'); await ensurePlan(true);
  main.innerHTML = `<div class="wrap"><header class="vhead"><div class="eyebrow"><a href="#weeks">Weekly plan</a><span>›</span><span>Edit</span></div><h1>Edit the 15-week plan</h1><p class="lede">Students see this plan week by week. Tasks you assign are placed in the week you choose when assigning.</p></header>
    <form class="stack" id="plForm" novalidate style="gap:16px">
      <div class="card stack"><label class="f">Semester start date (Monday of week 1)<input type="date" id="plStart" value="${esc(PLAN.start || '')}" style="max-width:220px"></label><span class="small muted">Week 15 ends ${PLAN.start ? esc(fmtDate(weekRange(TOTAL_WEEKS).to)) : '—'}.</span></div>
      ${PLAN.weeks.map((w, i) => `<fieldset class="card stack wkedit"><legend>Week ${i + 1} <span class="small muted">${esc(rangeLabel(i + 1))}</span></legend>
        <label class="f">Title<input type="text" data-w="${i}" data-k="title" value="${esc(w.title || '')}" maxlength="120"></label>
        <div class="row">${Object.keys(CO).map(c => `<label class="row small"><input type="checkbox" data-w="${i}" data-co="${c}" ${(w.co || []).includes(c) ? 'checked' : ''}> ${c}</label>`).join('')}</div>
        <div class="grid3"><label class="f">Topics<textarea data-w="${i}" data-k="topics" rows="2">${esc(w.topics || '')}</textarea></label><label class="f">Activities / assignments<textarea data-w="${i}" data-k="activities" rows="2">${esc(w.activities || '')}</textarea></label><label class="f">Micro-project milestone<textarea data-w="${i}" data-k="milestone" rows="2">${esc(w.milestone || '')}</textarea></label></div></fieldset>`).join('')}
      <div class="verdict bad" id="plErr" hidden></div>
      <div class="row sticky-actions"><button class="btn primary" type="submit" id="plSave">Save plan</button><button class="btn" type="button" id="plReset">Reset to the starting plan</button><a class="btn ghost" href="#weeks">Cancel</a></div></form></div>`;
  $('#plReset').onclick = e => { const b = e.currentTarget; if (b.dataset.c !== '1') { b.dataset.c = '1'; b.textContent = 'Confirm reset (your edits are lost)'; return; } PLAN = {start: $('#plStart').value || null, weeks: DEFAULT_PLAN.map(w => ({...w, co: [...w.co]}))}; API.savePlan(PLAN).then(() => { toast('Plan reset.'); route(); }).catch(er => toast(errMsg(er))); };
  $('#plForm').addEventListener('submit', async e => {
    e.preventDefault(); const start = $('#plStart').value || null;
    if (start && new Date(start + 'T00:00:00').getDay() !== 1) { const err = $('#plErr'); err.textContent = 'Pick a Monday as the start date, so every week runs Monday to Sunday.'; err.hidden = false; return; }
    const weeks = PLAN.weeks.map((w, i) => ({title: $(`[data-w="${i}"][data-k="title"]`).value.trim(), co: $$(`[data-w="${i}"][data-co]`).filter(c => c.checked).map(c => c.dataset.co), topics: $(`[data-w="${i}"][data-k="topics"]`).value.trim(), activities: $(`[data-w="${i}"][data-k="activities"]`).value.trim(), milestone: $(`[data-w="${i}"][data-k="milestone"]`).value.trim()}));
    const b = $('#plSave'); b.disabled = true; try { await API.savePlan({start, weeks, updatedAt: Date.now(), updatedBy: ME.uid}); PLAN = {start, weeks}; toast('Plan saved.'); location.hash = '#weeks'; } catch (er) { toast(errMsg(er)); b.disabled = false; }
  });
}

/* ---------- Group detail: student's own group, or any group for staff ---------- */
let openWeek = null;
async function myGroupView(main) {
  loading(main, 'your group'); await ensurePlan();
  const g = myGroup(ME);
  if (!g) { main.innerHTML = `<div class="wrap"><header class="vhead"><div class="eyebrow"><span>My group</span></div><h1>No group yet</h1><p class="lede">Your teacher has not added you to a micro-project group. Groups are usually formed in week 1 and 2. You can still see the <a href="#weeks">weekly plan</a>.</p></header></div>`; return; }
  await groupDetail(main, g, false);
}
async function groupDetail(main, g, staff) {
  const [prog, as, subs] = await Promise.all([API.listProgress(staff ? {groupId: g.id} : {member: ME.uid}), API.listAssignments(), API.listSubmissions(staff ? {} : {member: ME.uid})]);
  const gp = prog.filter(p => p.groupId === g.id); const mp = mpItem(g.mp); const cw = currentWeek();
  const groupAs = as.filter(a => a.group && groupTargeted(a, g));
  let open = openWeek; openWeek = null;
  const render = () => {
    main.innerHTML = `<div class="wrap">
      <header class="vhead"><div class="eyebrow">${staff ? '<a href="#groups">Groups</a><span>›</span>' : '<span>My group</span>'}${mp ? coChips(mp.co) : ''}<span class="chip">${esc(g.batch || 'No batch')}</span></div>
        <h1>${esc(g.name)}</h1>
        <p class="task">${mp ? `<b>Micro project ${mp.n}:</b> ${esc(mp.title)}` : esc(g.mpTitle || 'Micro project not allocated yet.')}</p>
        <div class="row small muted"><span>Guide: <b>${esc(g.guideName || '—')}</b></span><span>· Members: ${esc((g.memberInfo || []).map(m => (m.roll ? m.roll + ' ' : '') + m.name).join(', ') || '—')}</span></div>
        <div class="row">${mp?.lab ? `<a class="btn" href="#${esc(mp.lab)}">Open the related lab and notes</a>` : ''}${staff ? `<button class="btn" id="gdEdit">Edit group</button><button class="btn primary" id="gdPdf">Report card (PDF)</button>` : ''}</div></header>
      ${sec('Weekly progress', 'Micro-project progress log', `<p class="small muted">${staff ? 'Approve each week\'s entry or return it with a remark.' : 'Any member can write the group\'s entry for a week. Entries can be edited until the teacher approves them.'}</p>
        <div class="tw"><table class="t"><thead><tr><th>Week</th><th>Dates</th><th>Milestone</th><th>Status</th><th></th></tr></thead><tbody>${PLAN.weeks.map((w, i) => { const n = i + 1, p = gp.find(x => +x.week === n);
          return `<tr class="${open === n ? 'sel' : ''}${n === cw ? ' nowrow' : ''}"><td class="mono">W${n}</td><td class="small">${esc(rangeLabel(n))}</td><td class="small">${esc(w.milestone || '')}</td><td>${progChip(p)}${p?.remark ? '<br><span class="small muted">Remark given</span>' : ''}</td><td><button class="btn sm${open === n ? ' primary' : ''}" data-open="${n}">${staff ? (p ? (p.status === 'submitted' ? 'Review' : 'Open') : 'View') : (!p ? 'Write' : p.status === 'approved' ? 'View' : 'Edit')}</button></td></tr>${open === n ? `<tr><td colspan="5">${weekPanel(n, p, staff)}</td></tr>` : ''}`; }).join('')}</tbody></table></div>`)}
      ${sec('Group work', 'Group tasks and submissions', groupAs.length ? `<div class="tw"><table class="t"><thead><tr><th>Task</th><th>Week</th><th>Due</th><th>Status</th><th></th></tr></thead><tbody>${groupAs.map(a => { const s = subs.find(x => x.id === a.id + '_' + g.id), st = subState(a, s); return `<tr><td>${esc(a.title)}</td><td class="mono">${weekOfAssignment(a) ? 'W' + weekOfAssignment(a) : '—'}</td><td class="small">${esc(fmtDate(a.due))}</td><td><span class="chip ${st.chip}">${esc(st.label)}</span></td><td><a class="btn sm" href="#${staff ? 'review-' : 'work-'}${esc(a.id)}"${staff ? ` data-pickg="${esc(g.id)}"` : ''}>${staff ? 'Review' : 'Open'}</a></td></tr>`; }).join('')}</tbody></table></div>` : '<div class="empty">No group tasks assigned yet.</div>')}
    </div>`;
    $$('[data-open]').forEach(b => b.onclick = () => { open = open === +b.dataset.open ? null : +b.dataset.open; render(); });
    $$('[data-pickg]').forEach(b => b.addEventListener('click', () => { pickStudent = b.dataset.pickg; }));
    if (staff) { $('#gdEdit').onclick = () => { editGroupId = g.id; location.hash = '#groups'; }; $('#gdPdf').onclick = () => reportCards('group', [g]); }
    if (open) wirePanel(open, gp.find(x => +x.week === open));
  };
  const weekPanel = (n, p, staffView) => {
    const locked = !staffView && p?.status === 'approved'; const w = PLAN.weeks[n - 1];
    return `<div class="stack" style="gap:10px;padding:6px 0">
      <div class="small"><b>Week ${n} milestone:</b> ${esc(w.milestone || '—')}</div>
      ${p?.remark ? `<div class="feedback${p.status === 'returned' ? ' ret' : ''}"><b>Teacher's remark</b><div style="white-space:pre-wrap">${esc(p.remark)}</div><span class="small muted">${esc(p.reviewedByName || '')} · ${esc(fmtTime(p.reviewedAt))}</span></div>` : ''}
      ${staffView ? (p ? `<div class="answer"><b>Work done:</b>\n${esc(p.done || '')}${p.next ? `\n\n<b>Plan for next week:</b>\n${esc(p.next)}` : ''}${p.hours ? `\n\n<b>Hours spent:</b> ${esc(String(p.hours))}` : ''}</div><span class="small muted">Written by ${esc(p.submittedByName || '')} · ${esc(fmtTime(p.submittedAt))}</span>
          <label class="f">Remark to the group<textarea id="pgRemark" rows="2">${esc(p.remark || '')}</textarea></label><div class="verdict bad" id="pgErr" hidden></div>
          <div class="row"><button class="btn primary" id="pgApprove">Approve</button><button class="btn" id="pgReturn">Return for changes</button></div>` : '<div class="muted small">The group has not written this week\'s entry yet.</div>')
        : `<label class="f"><span class="req">Work done this week</span><textarea id="pgDone" rows="4" ${locked ? 'readonly' : ''} placeholder="What did the group do? Who did which part? Problems faced?">${esc(p?.done || '')}</textarea></label>
          <div class="grid2"><label class="f">Plan for next week<textarea id="pgNext" rows="2" ${locked ? 'readonly' : ''}>${esc(p?.next || '')}</textarea></label><label class="f">Hours spent (group total)<input type="number" id="pgHours" min="0" max="200" ${locked ? 'readonly' : ''} value="${esc(p?.hours ?? '')}"></label></div>
          ${locked ? '<div class="verdict ok">Approved by your teacher. This entry is locked.</div>' : '<div class="verdict bad" id="pgErr" hidden></div><div class="row"><button class="btn primary" id="pgSave">' + (p ? 'Save changes' : 'Submit progress') + '</button></div>'}`}
    </div>`;
  };
  const wirePanel = (n, p) => {
    const fail = m => { const e = $('#pgErr'); if (e) { e.textContent = m; e.hidden = false; } };
    $('#pgSave')?.addEventListener('click', async () => {
      const done = $('#pgDone').value.trim(); if (!done) return fail('Describe the work done this week.');
      const hours = $('#pgHours').value === '' ? null : +$('#pgHours').value;
      const data = {groupId: g.id, groupName: g.name, week: n, members: g.members, done, next: $('#pgNext').value.trim(), hours, status: 'submitted', submittedBy: ME.uid, submittedByName: ME.name || ME.email, submittedAt: Date.now()};
      try { await API.saveProgress(progId(g.id, n), data); const ix = gp.findIndex(x => +x.week === n); const merged = {...(gp[ix] || {}), ...data, id: progId(g.id, n)}; ix >= 0 ? gp[ix] = merged : gp.push(merged); toast('Week ' + n + ' progress saved.'); render(); } catch (e) { fail(errMsg(e)); }
    });
    const review = async status => {
      const remark = $('#pgRemark').value.trim(); if (status === 'returned' && !remark) return fail('Write a remark that tells the group what to change.');
      const patch = {status, remark, reviewedAt: Date.now(), reviewedBy: ME.uid, reviewedByName: ME.name || ME.email};
      try { await API.reviewProgress(p.id || progId(g.id, n), patch); Object.assign(p, patch); toast(status === 'approved' ? 'Week ' + n + ' approved.' : 'Returned to the group.'); const nxt = gp.find(x => x.status === 'submitted'); open = nxt ? +nxt.week : null; render(); } catch (e) { fail(errMsg(e)); }
    };
    $('#pgApprove')?.addEventListener('click', () => review('approved'));
    $('#pgReturn')?.addEventListener('click', () => review('returned'));
  };
  render();
}

/* ---------- Groups (staff) ---------- */
let editGroupId = null;
async function groupsView(main) {
  loading(main, 'groups');
  await ensurePlan(); await refreshGroups();
  const [users, prog] = await Promise.all([API.listUsers(), API.listProgress()]);
  const studs = users.filter(u => u.role === 'student').sort(byRoll); const staffUsers = users.filter(u => isStaff(u));
  const batches = [...new Set([...studs.map(s => (s.batch || '').trim()), ...GROUPS.map(g => (g.batch || '').trim())].filter(Boolean))].sort();
  const fb = store.get('groupBatch', ''); const shown = GROUPS.filter(g => !fb || (g.batch || '').trim() === fb);
  let editing = editGroupId === 'new' ? {id: null, name: '', batch: fb, members: [], mp: '', mpTitle: '', guide: ME.uid} : GROUPS.find(g => g.id === editGroupId) || null; editGroupId = null;
  const render = () => {
    main.innerHTML = `<div class="wrap"><header class="vhead"><div class="eyebrow"><span>Teaching</span><span>›</span><span>Groups</span></div><h1>Groups and micro projects</h1>
      <p class="lede">Create micro-project groups, allocate one of the ${MP_LIST.length} micro projects, and follow each group's weekly progress. The strip shows weeks 1 to 15: green approved, amber waiting, red returned.</p>
      <div class="row"><label class="f" style="flex-direction:row;align-items:center;gap:8px">Batch<select id="gbBatch"><option value="">All batches</option>${batches.map(b => `<option${b === fb ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select></label><button class="btn primary" id="gbNew">New group</button><button class="btn" id="gbPdf" ${shown.length ? '' : 'disabled'}>Report cards for these groups (PDF)</button><a class="btn ghost" href="#mplist">Micro-project list</a></div></header>
      ${editing ? editorHtml() : ''}
      ${shown.length ? `<div class="tw"><table class="t"><thead><tr><th>Group</th><th>Batch</th><th>Members</th><th>Micro project</th><th>Weeks 1–15</th><th></th></tr></thead><tbody>${shown.map(g => `<tr><td><b>${esc(g.name)}</b><br><span class="small muted">Guide: ${esc(g.guideName || '—')}</span></td><td>${esc(g.batch || '')}</td><td class="small">${esc((g.memberInfo || []).map(m => (m.roll ? m.roll + ' ' : '') + m.name).join(', '))}</td><td class="small">${esc(mpShort(g.mp, 50) === 'Not allocated' && g.mpTitle ? g.mpTitle : mpShort(g.mp, 50))}</td><td>${weekStrip(prog, g.id)}<br><span class="small muted">${prog.filter(p => p.groupId === g.id && p.status === 'submitted').length} waiting</span></td>
        <td><div class="row" style="flex-wrap:nowrap"><a class="btn sm primary" href="#group-${esc(g.id)}">Open</a><button class="btn sm" data-edit="${esc(g.id)}">Edit</button><button class="btn sm" data-pdf="${esc(g.id)}">PDF</button><button class="btn sm ghost" data-delg="${esc(g.id)}">Delete</button></div></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">No groups yet. Choose <b>New group</b> to create the first one.</div>'}</div>`;
    $('#gbBatch').onchange = e => { store.set('groupBatch', e.target.value); route(); };
    $('#gbNew').onclick = () => { editing = {id: null, name: 'Group ' + (GROUPS.length + 1), batch: fb, members: [], mp: '', mpTitle: '', guide: ME.uid}; render(); $('#geForm')?.scrollIntoView({block: 'start'}); };
    $('#gbPdf').onclick = () => reportCards('group', shown);
    $$('[data-edit]').forEach(b => b.onclick = () => { editing = {...GROUPS.find(g => g.id === b.dataset.edit)}; render(); $('#geForm')?.scrollIntoView({block: 'start'}); });
    $$('[data-pdf]').forEach(b => b.onclick = () => reportCards('group', [GROUPS.find(g => g.id === b.dataset.pdf)]));
    $$('[data-delg]').forEach(b => b.onclick = async () => {
      if (b.dataset.c !== '1') { b.dataset.c = '1'; b.textContent = 'Confirm delete'; b.classList.add('primary'); setTimeout(() => { if (b.isConnected) { b.dataset.c = ''; b.textContent = 'Delete'; b.classList.remove('primary'); } }, 4000); return; }
      b.disabled = true; try { await API.deleteGroup(b.dataset.delg); await refreshGroups(); toast('Group, its progress log and group submissions deleted.'); route(); } catch (e) { toast(errMsg(e)); b.disabled = false; }
    });
    if (editing) wireEditor();
  };
  const inOther = uid => GROUPS.find(g => g.id !== editing?.id && (g.members || []).includes(uid));
  const editorHtml = () => { const eb = (editing.batch || '').trim(); const pool = studs.filter(s => !eb || (s.batch || '').trim() === eb || editing.members.includes(s.uid));
    return `<form class="card stack" id="geForm" novalidate><h2>${editing.id ? 'Edit group' : 'New group'}</h2>
      <div class="grid3"><label class="f"><span class="req">Group name</span><input type="text" id="geName" value="${esc(editing.name)}" maxlength="60"></label><label class="f">Batch<input type="text" id="geBatch" list="geBatches" value="${esc(editing.batch || '')}" placeholder="e.g. CO5I-A"><datalist id="geBatches">${batches.map(b => `<option value="${esc(b)}">`).join('')}</datalist></label><label class="f">Guide<select id="geGuide">${staffUsers.map(u => `<option value="${esc(u.uid)}"${u.uid === editing.guide ? ' selected' : ''}>${esc(u.name || u.email)}</option>`).join('')}</select></label></div>
      <label class="f">Micro project<select id="geMp"><option value="">Not allocated yet</option>${MP_LIST.map(m => `<option value="${m.n}"${+editing.mp === m.n ? ' selected' : ''}>${esc(mpShort(m.n, 95))}${GROUPS.some(g => g.id !== editing.id && +g.mp === m.n) ? ' (already taken)' : ''}</option>`).join('')}<option value="custom"${editing.mp === 'custom' ? ' selected' : ''}>Other (type below)</option></select></label>
      <label class="f" id="geCustomBox" ${editing.mp === 'custom' ? '' : 'hidden'}>Custom micro-project title<input type="text" id="geCustom" value="${esc(editing.mpTitle || '')}" maxlength="300"></label>
      <div class="stack" style="gap:6px"><span class="small" style="font-weight:600;color:var(--muted)"><span class="req">Members</span> (${eb ? 'students in batch ' + esc(eb) : 'all students; type a batch above to narrow the list'})</span>
        <div class="card" style="max-height:240px;overflow:auto;padding:10px">${pool.length ? pool.map(s => { const o = inOther(s.uid); return `<label class="row small" style="padding:3px 0"><input type="checkbox" data-mem="${esc(s.uid)}" ${editing.members.includes(s.uid) ? 'checked' : ''} ${o ? 'disabled' : ''}> ${esc(s.roll ? s.roll + ' · ' : '')}${esc(s.name)} <span class="muted">${esc(s.batch || '')}${o ? ' · in ' + esc(o.name) : ''}</span></label>`; }).join('') : '<span class="small muted">No students found for this batch.</span>'}</div></div>
      <div class="verdict bad" id="geErr" hidden></div>
      <div class="row"><button class="btn primary" type="submit" id="geSave">Save group</button><button class="btn ghost" type="button" id="geCancel">Cancel</button></div></form>`; };
  const wireEditor = () => {
    const keep = () => { editing.name = $('#geName').value; editing.batch = $('#geBatch').value; editing.guide = $('#geGuide').value; editing.mp = $('#geMp').value; editing.mpTitle = $('#geCustom').value; editing.members = $$('[data-mem]').filter(c => c.checked).map(c => c.dataset.mem); };
    $('#geBatch').addEventListener('change', () => { keep(); render(); });
    $('#geMp').onchange = () => { $('#geCustomBox').hidden = $('#geMp').value !== 'custom'; };
    $('#geCancel').onclick = () => { editing = null; render(); };
    $('#geForm').addEventListener('submit', async e => {
      e.preventDefault(); keep(); const err = $('#geErr'); const fail = m => { err.textContent = m; err.hidden = false; };
      if (!editing.name.trim()) return fail('Enter a group name.');
      if (!editing.members.length) return fail('Tick at least one member.');
      if (editing.mp === 'custom' && !editing.mpTitle.trim()) return fail('Type the custom micro-project title.');
      const info = editing.members.map(uid => { const s = studs.find(x => x.uid === uid) || {}; return {uid, name: s.name || '', roll: s.roll || ''}; });
      const guide = staffUsers.find(u => u.uid === editing.guide);
      const data = {name: editing.name.trim(), batch: editing.batch.trim(), members: editing.members, memberInfo: info, mp: editing.mp === 'custom' ? 'custom' : (editing.mp ? +editing.mp : ''), mpTitle: editing.mp === 'custom' ? editing.mpTitle.trim() : '', guide: editing.guide || '', guideName: guide ? (guide.name || guide.email) : '', updatedAt: Date.now(), createdAt: editing.createdAt || Date.now()};
      const b = $('#geSave'); b.disabled = true;
      try { await API.saveGroup(editing.id, data); await refreshGroups(); toast('Group saved.'); editing = null; render(); } catch (er) { fail(errMsg(er)); b.disabled = false; }
    });
  };
  render();
}
async function groupView(main, id) {
  loading(main, 'the group'); await ensurePlan(); await refreshGroups();
  const g = GROUPS.find(x => x.id === id);
  if (!g) { main.innerHTML = `<div class="wrap"><div class="empty">This group no longer exists. <a href="#groups">Back to groups</a></div></div>`; return; }
  await groupDetail(main, g, true);
}

/* ---------- Micro-project list (everyone) ---------- */
async function mpListView(main) {
  await refreshGroups();
  const staff = isStaff(ME);
  main.innerHTML = `<div class="wrap"><header class="vhead"><div class="eyebrow"><span>Micro projects</span></div><h1>Micro-project list</h1><p class="lede">Each group works on one of these ${MP_LIST.length} micro projects. Micro projects are group activities assessed through the weekly progress log, the report and the demonstration.</p></header>
    <div class="tw"><table class="t"><thead><tr><th class="num">No.</th><th>Micro project</th><th>COs</th>${staff ? '<th>Allocated to</th>' : ''}<th></th></tr></thead><tbody>${MP_LIST.map(m => { const gs = GROUPS.filter(g => +g.mp === m.n); return `<tr><td class="num mono">${m.n}</td><td>${esc(m.title)}</td><td>${coChips(m.co)}</td>${staff ? `<td class="small">${gs.length ? esc(gs.map(g => g.name).join(', ')) : '<span class="muted">—</span>'}</td>` : ''}<td>${m.lab ? `<a class="btn sm" href="#${m.lab}">Related lab</a>` : ''}</td></tr>`; }).join('')}</tbody></table></div></div>`;
}

/* ---------- PDF report cards ---------- */
const PDFX = s => String(s ?? '').replace(/[–—]/g, '-').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/…/g, '...').replace(/→/g, '->').replace(/✓/g, 'Yes').replace(/✗/g, 'No').replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, '');
const clip = (s, n) => { s = PDFX(s); return s.length > n ? s.slice(0, n - 3) + '...' : s; };
async function reportCards(kind, list) {
  if (!list.length) return toast('Nothing to include.');
  const J = window.jspdf?.jsPDF; if (!J || !J.API?.autoTable) return toast('The PDF library did not load. Check your internet connection and reload the page.');
  toast('Preparing ' + list.length + ' report card' + (list.length === 1 ? '' : 's') + '…');
  try {
    await ensurePlan(true); await refreshGroups();
    const [as, subs, users, prog] = await Promise.all([API.listAssignments(), API.listSubmissions(), API.listUsers(), API.listProgress()]);
    const D = {as, subs, users, prog}; const doc = new J({unit: 'mm', format: 'a4'});
    list.forEach((x, i) => { if (i) doc.addPage(); kind === 'group' ? groupCard(doc, x, D) : studentCard(doc, x, D); });
    const pages = doc.getNumberOfPages();
    for (let p = 1; p <= pages; p++) { doc.setPage(p); doc.setFontSize(8); doc.setTextColor(120); doc.text(PDFX(`Generated ${new Date().toLocaleString()} by ${ME.name || ME.email} · NIS Lab Companion`), 14, 290); doc.text(`Page ${p} of ${pages}`, 196, 290, {align: 'right'}); }
    const one = list.length === 1 ? (kind === 'group' ? list[0].name : (list[0].roll ? list[0].roll + '-' : '') + list[0].name) : (kind === 'group' ? 'groups' : 'students') + '-' + list.length;
    const fname = ('NIS-report-card-' + one).replace(/[^\w.-]+/g, '-').slice(0, 80) + '.pdf';
    await saveFile(fname, doc.output('blob'));
  } catch (e) { console.error(e); toast(errMsg(e)); }
}
function pdfHeader(doc, title) {
  doc.setTextColor(20); doc.setFont('helvetica', 'bold'); doc.setFontSize(13);
  doc.text(PDFX(CFG.institute || 'Network and Information Security'), 105, 15, {align: 'center'});
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
  doc.text(PDFX((CFG.institute ? 'Network and Information Security · ' : '') + 'Self Learning Assessment (SLA)'), 105, 21, {align: 'center'});
  doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text(PDFX(title), 105, 29, {align: 'center'});
  doc.setDrawColor(14, 107, 120); doc.setLineWidth(0.6); doc.line(14, 32, 196, 32);
  return 36;
}
const TBL = {styles: {fontSize: 8.5, cellPadding: 1.6, overflow: 'linebreak', textColor: 20}, headStyles: {fillColor: [14, 107, 120], textColor: 255, fontStyle: 'bold'}, alternateRowStyles: {fillColor: [241, 244, 243]}, margin: {left: 14, right: 14}};
function pdfSection(doc, y, label) { if (y > 262) { doc.addPage(); y = 18; } doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor(14, 107, 120); doc.text(PDFX(label), 14, y + 5); doc.setTextColor(20); return y + 7; }
function pdfInfo(doc, y, pairs) {
  doc.autoTable({startY: y, body: pairs.map(([k, v]) => [PDFX(k), PDFX(v)]), theme: 'plain', styles: {fontSize: 9, cellPadding: 1.2}, columnStyles: {0: {fontStyle: 'bold', cellWidth: 38}}, margin: {left: 14, right: 14}});
  return doc.lastAutoTable.finalY + 2;
}
function pdfTable(doc, y, head, body, colStyles = {}) {
  if (!body.length) { doc.setFontSize(9); doc.setTextColor(110); doc.text('None.', 14, y + 4); doc.setTextColor(20); return y + 8; }
  doc.autoTable({...TBL, startY: y, head: [head.map(PDFX)], body: body.map(r => r.map(c => PDFX(c))), columnStyles: colStyles});
  return doc.lastAutoTable.finalY + 3;
}
function pdfSignatures(doc, y, labels) {
  if (y > 255) { doc.addPage(); y = 30; } y = Math.max(y + 16, 262);
  const w = 182 / labels.length; doc.setFontSize(9); doc.setDrawColor(80); doc.setLineWidth(0.2);
  labels.forEach((l, i) => { const x = 14 + i * w; doc.line(x + 4, y, x + w - 8, y); doc.text(PDFX(l), x + (w - 4) / 2, y + 5, {align: 'center'}); });
}
const statusText = (a, s) => s?.status === 'graded' ? 'Graded' : s?.status === 'returned' ? 'Returned' : s?.status === 'submitted' ? 'Submitted' : (a.due && a.due < today() ? 'Not submitted (overdue)' : 'Not submitted');
function taskRows(list, subOf) {
  return list.sort((a, b) => (weekOfAssignment(a) || 99) - (weekOfAssignment(b) || 99) || String(a.due).localeCompare(String(b.due))).map((a, i) => { const s = subOf(a); return [i + 1, weekOfAssignment(a) ? 'W' + weekOfAssignment(a) : '-', clip(a.title, 90), (a.co || []).join(' '), fmtDate(a.due), s?.submittedAt ? fmtDate(isoLocal(new Date(s.submittedAt))) : '-', statusText(a, s), s?.status === 'graded' ? `${s.marks}/${a.maxMarks}` : `-/${a.maxMarks}`]; });
}
const TASK_HEAD = ['#', 'Week', 'Activity', 'COs', 'Due', 'Submitted', 'Status', 'Marks'];
const TASK_COLS = {0: {cellWidth: 7}, 1: {cellWidth: 11}, 3: {cellWidth: 16}, 4: {cellWidth: 22}, 5: {cellWidth: 20}, 6: {cellWidth: 24}, 7: {cellWidth: 14, halign: 'right'}};
function marksSummary(pairs) { let got = 0, max = 0, done = 0, total = pairs.length; pairs.forEach(([a, s]) => { if (s && s.status !== 'returned') done++; if (s?.status === 'graded') { got += +s.marks || 0; max += +a.maxMarks || 0; } }); return {got, max, done, total, pct: max ? Math.round(got / max * 100) : null}; }
function progressRows(gp) { return PLAN.weeks.map((w, i) => { const p = gp.find(x => +x.week === i + 1); return ['W' + (i + 1), weekRange(i + 1) ? fmtShort(weekRange(i + 1).from) + ' - ' + fmtShort(weekRange(i + 1).to) : '-', clip(w.milestone, 70), p ? clip(p.done, 160) : '-', p ? (PSTATE[p.status]?.[0] || p.status) : 'Not written', p?.remark ? clip(p.remark, 80) : '-']; }); }
const PROG_HEAD = ['Week', 'Dates', 'Milestone', 'Work done (group entry)', 'Status', 'Teacher remark'];
const PROG_COLS = {0: {cellWidth: 11}, 1: {cellWidth: 22}, 2: {cellWidth: 38}, 4: {cellWidth: 20}, 5: {cellWidth: 32}};
function studentCard(doc, u, D) {
  let y = pdfHeader(doc, 'Student Report Card');
  const g = myGroup(u); const mp = g && mpItem(g.mp);
  y = pdfInfo(doc, y, [['Student', u.name || ''], ['Roll number', u.roll || '-'], ['Batch / class', u.batch || '-'], ['Email', u.email || ''], ['Group', g ? g.name : 'Not in a group'], ['Micro project', g ? (mp ? `${mp.n}. ${clip(mp.title, 150)}` : (g.mpTitle || 'Not allocated')) : '-'], ['Guide', g?.guideName || '-'], ['Semester', PLAN.start ? `${fmtDate(PLAN.start)} to ${fmtDate(weekRange(TOTAL_WEEKS).to)} (15 weeks)` : '15 weeks']]);
  const ind = D.as.filter(a => !a.group && targets(a, u)); const subI = a => D.subs.find(s => s.assignmentId === a.id && s.studentId === u.uid);
  y = pdfSection(doc, y, 'A. Individual activities'); y = pdfTable(doc, y, TASK_HEAD, taskRows(ind, subI), TASK_COLS);
  const grp = g ? D.as.filter(a => a.group && groupTargeted(a, g)) : []; const subG = a => g && D.subs.find(s => s.id === a.id + '_' + g.id);
  y = pdfSection(doc, y, 'B. Group activities' + (g ? ' (' + g.name + ')' : '')); y = pdfTable(doc, y, TASK_HEAD, taskRows(grp, subG), TASK_COLS);
  if (g) { y = pdfSection(doc, y, 'C. Micro-project weekly progress (group log)'); y = pdfTable(doc, y, PROG_HEAD, progressRows(D.prog.filter(p => p.groupId === g.id)), PROG_COLS); }
  const pairs = [...ind.map(a => [a, subI(a)]), ...grp.map(a => [a, subG(a)])]; const m = marksSummary(pairs);
  const gp = g ? D.prog.filter(p => p.groupId === g.id) : [];
  const covered = Object.keys(CO).map(c => { const t = pairs.filter(([a]) => (a.co || []).includes(c)); const gr = t.filter(([, s]) => s?.status === 'graded').length; return `${c}: ${gr}/${t.length}`; }).join('   ');
  y = pdfSection(doc, y, (g ? 'D' : 'C') + '. Summary');
  y = pdfInfo(doc, y, [['Activities submitted', `${m.done} of ${m.total}`], ['Marks (graded work)', m.max ? `${m.got} / ${m.max}  (${m.pct}%)` : 'No graded work yet'], ['Weekly progress', g ? `${gp.filter(p => p.status === 'approved').length} of ${TOTAL_WEEKS} weeks approved, ${gp.length} written` : '-'], ['CO coverage (graded/assigned)', covered]]);
  pdfSignatures(doc, y, ['Student', 'Subject teacher / Guide', 'Head of Department']);
}
function groupCard(doc, g, D) {
  let y = pdfHeader(doc, 'Micro-project Group Report Card'); const mp = mpItem(g.mp);
  y = pdfInfo(doc, y, [['Group', g.name], ['Batch / class', g.batch || '-'], ['Micro project', mp ? `${mp.n}. ${clip(mp.title, 180)}` : (g.mpTitle || 'Not allocated')], ['COs', mp ? mp.co.join(', ') : '-'], ['Guide', g.guideName || '-'], ['Semester', PLAN.start ? `${fmtDate(PLAN.start)} to ${fmtDate(weekRange(TOTAL_WEEKS).to)} (15 weeks)` : '15 weeks']]);
  const grp = D.as.filter(a => a.group && groupTargeted(a, g)); const subG = a => D.subs.find(s => s.id === a.id + '_' + g.id);
  y = pdfSection(doc, y, 'A. Members');
  y = pdfTable(doc, y, ['Roll', 'Name', 'Email', 'Individual tasks submitted', 'Individual marks'], (g.memberInfo || []).map(mi => { const u = D.users.find(x => x.uid === mi.uid) || mi; const ind = D.as.filter(a => !a.group && targets(a, u)); const m = marksSummary(ind.map(a => [a, D.subs.find(s => s.assignmentId === a.id && s.studentId === mi.uid)])); return [mi.roll || '-', mi.name || u.name || '', u.email || '-', `${m.done} of ${m.total}`, m.max ? `${m.got}/${m.max}` : '-']; }), {0: {cellWidth: 14}});
  y = pdfSection(doc, y, 'B. Weekly progress log'); const gp = D.prog.filter(p => p.groupId === g.id);
  y = pdfTable(doc, y, PROG_HEAD, progressRows(gp), PROG_COLS);
  y = pdfSection(doc, y, 'C. Group activities'); y = pdfTable(doc, y, TASK_HEAD, taskRows(grp, subG), TASK_COLS);
  const m = marksSummary(grp.map(a => [a, subG(a)])); const hours = gp.reduce((n, p) => n + (+p.hours || 0), 0);
  y = pdfSection(doc, y, 'D. Summary');
  y = pdfInfo(doc, y, [['Weekly entries', `${gp.length} of ${TOTAL_WEEKS} written, ${gp.filter(p => p.status === 'approved').length} approved, ${gp.filter(p => p.status === 'returned').length} returned`], ['Hours reported', hours ? String(hours) : '-'], ['Group activities submitted', `${m.done} of ${m.total}`], ['Group marks (graded work)', m.max ? `${m.got} / ${m.max}  (${m.pct}%)` : 'No graded work yet']]);
  pdfSignatures(doc, y, ['Group members', 'Guide', 'Head of Department']);
}

/* ---------- routes provided by this module ---------- */
async function courseRoute(main, id) {
  const staff = isStaff(ME);
  if (id === 'weeks') { currentCtx = 'The 15-week course plan'; await weeksView(main); return true; }
  if (id === 'mplist') { currentCtx = 'Micro-project list'; await mpListView(main); return true; }
  if (id === 'mygroup') { currentCtx = 'Micro-project group progress log'; await myGroupView(main); return true; }
  if (id === 'plan-edit' || id === 'groups' || id.startsWith('group-')) {
    if (!staff) { main.innerHTML = `<div class="wrap"><div class="empty">This page is for teachers. <a href="#home">Go to my tasks</a></div></div>`; return true; }
    currentCtx = 'Teacher: groups and weekly plan';
    if (id === 'plan-edit') await planEditView(main); else if (id === 'groups') await groupsView(main); else await groupView(main, id.slice(6));
    return true;
  }
  return false;
}
