/* NIS Lab Companion: activity types, micro-project list and groups, AI declaration, marksheets (PDF and print).
   Loaded before lms.js; functions here run only after sign-in, so they may use lms.js globals. */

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
const mpShort = (n, len = 70) => { const m = mpItem(n); return m ? 'MP ' + m.n + ': ' + (m.title.length > len ? m.title.slice(0, len) + '…' : m.title) : 'Not allotted'; };
const groupMpText = (g, len = 90) => !g ? 'Not in a group' : g.mp === 'custom' ? (g.mpTitle || 'Custom micro project') : mpShort(g.mp, len);

/* Three kinds of activity the teacher allots. */
const KINDS = {
  microproject: {label: 'Micro-project', who: 'Group activity', code: 'MP', marks: 25, title: 'Micro-project', task: 'Submit your group\'s micro-project: the report, the program or demonstration, and your GitHub repository link. Each group works on the micro project allotted to it.'},
  assignment: {label: 'Assignment', who: 'Individual activity', code: 'A', marks: 10, title: '', task: ''},
  course: {label: 'Online course', who: 'Individual activity', code: 'C', marks: 10, title: 'Online course related to Network and Information Security', task: 'Complete any course related to Network and Information Security on Infosys Springboard, NPTEL/SWAYAM or a similar platform. Submit the course name, platform, completion date and a link to your certificate.'}
};
const kindOf = a => a.kind || (a.group ? 'microproject' : a.taskId === 'courses' ? 'course' : 'assignment');
const kindChip = a => `<span class="chip kind-${kindOf(a)}">${esc(KINDS[kindOf(a)].label)}</span>`;
const AI_TOOLS = ['GitHub Copilot', 'ChatGPT', 'Claude', 'Google Gemini', 'Microsoft Copilot', 'Other AI tool'];
const PLATFORMS = ['Infosys Springboard', 'NPTEL / SWAYAM', 'Cisco Networking Academy', 'Coursera', 'Other'];
const isoLocal = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const isLate = (a, s) => !!(s?.submittedAt && a.due && isoLocal(new Date(s.submittedAt)) > a.due);
const aiText = s => !s ? '-' : s.aiNone ? 'No AI used' : (s.aiTools || []).length ? s.aiTools.join(', ') : '-';

/* ---------- Groups: student view ---------- */
async function myGroupView(main) {
  loading(main, 'your group'); await refreshGroups();
  const g = myGroup(ME);
  if (!g) { main.innerHTML = `<div class="wrap"><header class="vhead"><div class="eyebrow"><span>My group</span></div><h1>No group yet</h1><p class="lede">Your teacher forms the micro-project groups and allots a micro project to each one. You will see your group here once you are added.</p></header></div>`; return; }
  await groupDetail(main, g, false);
}
async function groupDetail(main, g, staff) {
  const [as, subs] = await Promise.all([API.listAssignments(), API.listSubmissions(staff ? {} : {member: ME.uid})]);
  const mp = mpItem(g.mp); const mine = as.filter(a => a.group && groupTargeted(a, g));
  main.innerHTML = `<div class="wrap">
    <header class="vhead"><div class="eyebrow">${staff ? '<a href="#groups">Groups</a><span>›</span>' : '<span>My group</span>'}${mp ? coChips(mp.co) : ''}<span class="chip">${esc(g.batch || 'No batch')}</span></div>
      <h1>${esc(g.name)}</h1>
      <p class="task">${mp ? `<b>Micro project ${mp.n}:</b> ${esc(mp.title)}` : esc(g.mp === 'custom' ? (g.mpTitle || '') : 'Micro project not allotted yet.')}</p>
      <div class="row small muted"><span>Guide: <b>${esc(g.guideName || '—')}</b></span></div>
      <div class="row">${mp?.lab ? `<a class="btn" href="#${esc(mp.lab)}">Open the related lab and notes</a>` : ''}${staff ? '<button class="btn" id="gdEdit">Edit group</button>' : ''}</div></header>
    ${sec('Members', 'Group members', `<div class="tw"><table class="t"><thead><tr><th>Roll</th><th>Name</th>${staff ? '<th></th>' : ''}</tr></thead><tbody>${(g.memberInfo || []).map(m => `<tr><td class="mono">${esc(m.roll || '')}</td><td>${esc(m.name || '')}${m.uid === ME.uid ? ' <span class="small muted">(you)</span>' : ''}</td>${staff ? `<td><a class="btn sm" href="#marksheet-${esc(m.uid)}">Marksheet</a></td>` : ''}</tr>`).join('')}</tbody></table></div>`)}
    ${sec('Group activity', 'Micro-project submissions', mine.length ? `<div class="tw"><table class="t"><thead><tr><th>Activity</th><th>Deadline</th><th>Status</th><th class="num">Marks</th><th></th></tr></thead><tbody>${mine.map(a => { const s = subs.find(x => x.id === a.id + '_' + g.id), st = subState(a, s); return `<tr><td>${esc(a.title)}</td><td class="small">${esc(fmtDate(a.due))}</td><td><span class="chip ${st.chip}">${esc(st.label)}</span>${isLate(a, s) ? ' <span class="chip bad">Late</span>' : ''}</td><td class="num">${s?.status === 'graded' ? esc(s.marks + '/' + a.maxMarks) : '—'}</td><td><a class="btn sm" href="#${staff ? 'review-' : 'work-'}${esc(a.id)}"${staff ? ` data-pickg="${esc(g.id)}"` : ''}>${staff ? 'Review' : 'Open'}</a></td></tr>`; }).join('')}</tbody></table></div>` : '<div class="empty">No micro-project activity allotted to this group yet.</div>')}
  </div>`;
  $$('[data-pickg]').forEach(b => b.addEventListener('click', () => { pickStudent = b.dataset.pickg; }));
  if (staff) $('#gdEdit').onclick = () => { editGroupId = g.id; location.hash = '#groups'; };
}

/* ---------- Groups: teacher forms groups and allots micro projects ---------- */
let editGroupId = null;
async function groupsView(main) {
  loading(main, 'groups'); await refreshGroups();
  const [users, as, subs] = await Promise.all([API.listUsers(), API.listAssignments(), API.listSubmissions()]);
  const studs = users.filter(u => u.role === 'student').sort(byRoll); const staffUsers = users.filter(u => isStaff(u));
  const batches = [...new Set([...studs.map(s => (s.batch || '').trim()), ...GROUPS.map(g => (g.batch || '').trim())].filter(Boolean))].sort();
  const fb = store.get('groupBatch', ''); const shown = GROUPS.filter(g => !fb || (g.batch || '').trim() === fb);
  const ungrouped = studs.filter(s => (!fb || (s.batch || '').trim() === fb) && !GROUPS.some(g => (g.members || []).includes(s.uid)));
  let editing = GROUPS.find(g => g.id === editGroupId) ? {...GROUPS.find(g => g.id === editGroupId)} : null; editGroupId = null;
  const mpStatus = g => { const ts = as.filter(a => a.group && groupTargeted(a, g)); if (!ts.length) return '<span class="muted small">No activity allotted</span>'; return ts.map(a => { const s = subs.find(x => x.id === a.id + '_' + g.id), st = subState(a, s); return `<span class="chip ${st.chip}" title="${esc(a.title)}">${esc(s?.status === 'graded' ? s.marks + '/' + a.maxMarks : st.label)}</span>`; }).join(' '); };
  const render = () => {
    main.innerHTML = `<div class="wrap"><header class="vhead"><div class="eyebrow"><span>Teaching</span><span>›</span><span>Groups</span></div><h1>Groups and micro projects</h1>
      <p class="lede">Form the micro-project groups and allot one of the ${MP_LIST.length} micro projects to each group. Then allot a micro-project activity with a deadline from <a href="#assign">Allot an activity</a>; each group submits once.</p>
      <div class="row"><label class="f" style="flex-direction:row;align-items:center;gap:8px">Batch<select id="gbBatch"><option value="">All batches</option>${batches.map(b => `<option${b === fb ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select></label><button class="btn primary" id="gbNew">New group</button><a class="btn ghost" href="#mplist">Micro-project list</a></div>
      ${ungrouped.length ? `<div class="verdict idle">${ungrouped.length} student${ungrouped.length === 1 ? ' is' : 's are'} not in a group yet${fb ? ' in ' + esc(fb) : ''}: ${esc(ungrouped.slice(0, 8).map(s => (s.roll ? s.roll + ' ' : '') + s.name).join(', '))}${ungrouped.length > 8 ? '…' : ''}</div>` : ''}</header>
      ${editing ? editorHtml() : ''}
      ${shown.length ? `<div class="tw"><table class="t"><thead><tr><th>Group</th><th>Batch</th><th>Members</th><th>Micro project</th><th>Submission</th><th></th></tr></thead><tbody>${shown.map(g => `<tr><td><b>${esc(g.name)}</b><br><span class="small muted">Guide: ${esc(g.guideName || '—')}</span></td><td>${esc(g.batch || '')}</td><td class="small">${esc((g.memberInfo || []).map(m => (m.roll ? m.roll + ' ' : '') + m.name).join(', '))}</td><td class="small">${esc(groupMpText(g, 60))}</td><td>${mpStatus(g)}</td>
        <td><div class="row" style="flex-wrap:nowrap"><a class="btn sm primary" href="#group-${esc(g.id)}">Open</a><button class="btn sm" data-edit="${esc(g.id)}">Edit</button><button class="btn sm ghost" data-delg="${esc(g.id)}">Delete</button></div></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">No groups yet. Choose <b>New group</b> to form the first one.</div>'}</div>`;
    $('#gbBatch').onchange = e => { store.set('groupBatch', e.target.value); route(); };
    $('#gbNew').onclick = () => { editing = {id: null, name: 'Group ' + (GROUPS.length + 1), batch: fb, members: [], mp: '', mpTitle: '', guide: ME.uid}; render(); $('#geForm')?.scrollIntoView({block: 'start'}); };
    $$('[data-edit]').forEach(b => b.onclick = () => { editing = {...GROUPS.find(g => g.id === b.dataset.edit)}; render(); $('#geForm')?.scrollIntoView({block: 'start'}); });
    $$('[data-delg]').forEach(b => b.onclick = async () => {
      if (b.dataset.c !== '1') { b.dataset.c = '1'; b.textContent = 'Confirm delete'; b.classList.add('primary'); setTimeout(() => { if (b.isConnected) { b.dataset.c = ''; b.textContent = 'Delete'; b.classList.remove('primary'); } }, 4000); return; }
      b.disabled = true; try { await API.deleteGroup(b.dataset.delg); await refreshGroups(); toast('Group and its micro-project submissions deleted.'); route(); } catch (e) { toast(errMsg(e)); b.disabled = false; }
    });
    if (editing) wireEditor();
  };
  const inOther = uid => GROUPS.find(g => g.id !== editing?.id && (g.members || []).includes(uid));
  const editorHtml = () => { const eb = (editing.batch || '').trim(); const pool = studs.filter(s => !eb || (s.batch || '').trim() === eb || editing.members.includes(s.uid));
    return `<form class="card stack" id="geForm" novalidate><h2>${editing.id ? 'Edit group' : 'New group'}</h2>
      <div class="grid3"><label class="f"><span class="req">Group name</span><input type="text" id="geName" value="${esc(editing.name)}" maxlength="60"></label><label class="f">Batch<input type="text" id="geBatch" list="geBatches" value="${esc(editing.batch || '')}" placeholder="e.g. CO5I-A"><datalist id="geBatches">${batches.map(b => `<option value="${esc(b)}">`).join('')}</datalist></label><label class="f">Guide<select id="geGuide">${staffUsers.map(u => `<option value="${esc(u.uid)}"${u.uid === editing.guide ? ' selected' : ''}>${esc(u.name || u.email)}</option>`).join('')}</select></label></div>
      <label class="f">Micro project allotted<select id="geMp"><option value="">Not allotted yet</option>${MP_LIST.map(m => `<option value="${m.n}"${+editing.mp === m.n ? ' selected' : ''}>${esc(mpShort(m.n, 95))}${GROUPS.some(g => g.id !== editing.id && +g.mp === m.n) ? ' (already allotted)' : ''}</option>`).join('')}<option value="custom"${editing.mp === 'custom' ? ' selected' : ''}>Other (type below)</option></select></label>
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
      try { await API.saveGroup(editing.id, data); await refreshGroups(); toast('Group saved.'); editing = null; route(); } catch (er) { fail(errMsg(er)); b.disabled = false; }
    });
  };
  render();
}
async function groupView(main, id) {
  loading(main, 'the group'); await refreshGroups();
  const g = GROUPS.find(x => x.id === id);
  if (!g) { main.innerHTML = `<div class="wrap"><div class="empty">This group no longer exists. <a href="#groups">Back to groups</a></div></div>`; return; }
  await groupDetail(main, g, true);
}

/* ---------- Micro-project list (everyone) ---------- */
async function mpListView(main) {
  await refreshGroups(); const staff = isStaff(ME);
  main.innerHTML = `<div class="wrap"><header class="vhead"><div class="eyebrow"><span>Micro projects</span></div><h1>Micro-project list</h1><p class="lede">The teacher allots one of these ${MP_LIST.length} micro projects to each group. Micro projects are group activities; assignments and online courses are individual.</p></header>
    <div class="tw"><table class="t"><thead><tr><th class="num">No.</th><th>Micro project</th><th>COs</th>${staff ? '<th>Allotted to</th>' : ''}<th></th></tr></thead><tbody>${MP_LIST.map(m => { const gs = GROUPS.filter(g => +g.mp === m.n); return `<tr><td class="num mono">${m.n}</td><td>${esc(m.title)}</td><td>${coChips(m.co)}</td>${staff ? `<td class="small">${gs.length ? esc(gs.map(g => g.name).join(', ')) : '<span class="muted">—</span>'}</td>` : ''}<td>${m.lab ? `<a class="btn sm" href="#${m.lab}">Related lab</a>` : ''}</td></tr>`; }).join('')}</tbody></table></div></div>`;
}

/* ---------- Marksheet data ---------- */
/* the activities allotted to student u, with u's submission (own, or the group's for a micro-project) */
function marksheetFor(u, as, subs) {
  const g = myGroup(u);
  const items = as.filter(a => targets(a, u)).map(a => {
    const s = kindOf(a) === 'microproject' ? (g ? subs.find(x => x.id === a.id + '_' + g.id) : null) : subs.find(x => x.assignmentId === a.id && x.studentId === u.uid);
    return {a, s, kind: kindOf(a), graded: s?.status === 'graded', marks: s?.status === 'graded' ? +s.marks : null, max: +a.maxMarks || 0, late: isLate(a, s)};
  }).sort((x, y) => String(x.a.due).localeCompare(String(y.a.due)) || x.a.createdAt - y.a.createdAt);
  const by = k => items.filter(i => i.kind === k);
  const sum = list => ({count: list.length, submitted: list.filter(i => i.s && i.s.status !== 'returned').length, graded: list.filter(i => i.graded).length, max: list.reduce((n, i) => n + i.max, 0), got: list.reduce((n, i) => n + (i.graded ? i.marks : 0), 0)});
  const tools = {}; items.forEach(i => (i.s?.aiTools || []).forEach(t => tools[t] = (tools[t] || 0) + 1));
  return {u, g, items, mp: by('microproject'), asg: by('assignment'), crs: by('course'), totals: {microproject: sum(by('microproject')), assignment: sum(by('assignment')), course: sum(by('course')), all: sum(items)}, tools};
}
const statusWord = i => i.graded ? 'Evaluated' : i.s?.status === 'returned' ? 'Returned' : i.s?.status === 'submitted' ? 'Submitted' : (i.a.due && i.a.due < today() ? 'Not submitted' : 'Pending');
const marksCell = i => i.graded ? `${i.marks}/${i.max}` : `-/${i.max}`;
const pct = t => t.max ? Math.round(t.got / t.max * 1000) / 10 : null;
async function loadMarkData() {
  await refreshGroups();
  if (isStaff(ME)) { const [as, subs, users] = await Promise.all([API.listAssignments(), API.listSubmissions(), API.listUsers()]); return {as, subs, users}; }
  const [as, ind, grp] = await Promise.all([API.listAssignments(), API.listSubmissions({studentId: ME.uid}), API.listSubmissions({member: ME.uid})]);
  return {as, subs: [...ind, ...grp], users: [ME]};
}

/* ---------- Marksheet page (student's own, or any student for staff) ---------- */
async function marksheetView(main, uid) {
  loading(main, 'the marksheet'); const D = await loadMarkData();
  const u = uid ? D.users.find(x => x.uid === uid) : ME;
  if (!u) { main.innerHTML = `<div class="wrap"><div class="empty">Student not found. <a href="#students">Back to students</a></div></div>`; return; }
  const M = marksheetFor(u, D.as, D.subs); const T = M.totals;
  const tbl = (list, cols, row) => list.length ? `<div class="tw"><table class="t"><thead><tr>${cols.map(c => `<th${/Marks/.test(c) ? ' class="num"' : ''}>${c}</th>`).join('')}</tr></thead><tbody>${list.map(row).join('')}</tbody></table></div>` : '<div class="empty">None allotted.</div>';
  const st = i => `<span class="chip ${i.graded ? 'ok' : i.s?.status === 'returned' || statusWord(i) === 'Not submitted' ? 'bad' : i.s ? 'key' : ''}">${statusWord(i)}</span>${i.late ? ' <span class="chip bad">Late</span>' : ''}`;
  main.innerHTML = `<div class="wrap">
    <header class="vhead"><div class="eyebrow">${uid ? '<a href="#students">Students and marksheets</a><span>›</span>' : '<span>My marksheet</span>'}${roleChip('student')}</div><h1>${esc(u.name || '')}</h1>
      <p class="lede">${u.roll ? 'Roll ' + esc(u.roll) + ' · ' : ''}${u.batch ? 'Batch ' + esc(u.batch) + ' · ' : ''}${M.g ? esc(M.g.name) : 'Not in a group'}</p>
      <div class="row"><button class="btn primary" id="msPrint">Print marksheet</button><button class="btn" id="msPdf">Download PDF</button></div></header>
    <div class="stats"><div class="stat"><b>${T.all.got}/${T.all.max}</b><span>Total marks</span></div><div class="stat"><b>${pct(T.all) ?? '—'}${pct(T.all) !== null ? '%' : ''}</b><span>Percentage</span></div><div class="stat"><b>${T.all.submitted}/${T.all.count}</b><span>Activities submitted</span></div><div class="stat"><b>${T.all.submitted - T.all.graded}</b><span>Awaiting evaluation</span></div></div>
    ${sec('Group activity', 'Micro-project', `${M.g ? `<p class="small">${esc(M.g.name)} · ${esc(groupMpText(M.g, 140))}</p>` : ''}${tbl(M.mp, ['Activity', 'Deadline', 'Submitted', 'Status', 'AI used', 'Marks'], i => `<tr><td>${esc(i.a.title)}</td><td class="small">${esc(fmtDate(i.a.due))}</td><td class="small">${i.s ? esc(fmtTime(i.s.submittedAt)) : '—'}</td><td>${st(i)}</td><td class="small">${esc(aiText(i.s))}</td><td class="num">${marksCell(i)}</td></tr>`)}`)}
    ${sec('Individual activity', 'Assignments', tbl(M.asg, ['Assignment', 'COs', 'Deadline', 'Status', 'AI used', 'Marks'], i => `<tr><td>${esc(i.a.title)}</td><td>${coChips(i.a.co)}</td><td class="small">${esc(fmtDate(i.a.due))}</td><td>${st(i)}</td><td class="small">${esc(aiText(i.s))}</td><td class="num">${marksCell(i)}</td></tr>`))}
    ${sec('Individual activity', 'Online courses', tbl(M.crs, ['Activity', 'Course and platform', 'Certificate', 'Status', 'Marks'], i => `<tr><td>${esc(i.a.title)}</td><td class="small">${i.s ? esc((i.s.courseName || '') + (i.s.platform ? ' · ' + i.s.platform : '')) : '—'}</td><td class="small">${i.s && safeUrl(i.s.certUrl) ? `<a href="${esc(safeUrl(i.s.certUrl))}" target="_blank" rel="noopener noreferrer">View</a>` : esc(i.s?.certId || '—')}</td><td>${st(i)}</td><td class="num">${marksCell(i)}</td></tr>`))}
    ${sec('Summary', 'Marks by category', `<div class="tw"><table class="t"><thead><tr><th>Category</th><th class="num">Activities</th><th class="num">Evaluated</th><th class="num">Maximum</th><th class="num">Obtained</th></tr></thead><tbody>${['microproject', 'assignment', 'course'].map(k => `<tr><td>${KINDS[k].label} <span class="small muted">(${KINDS[k].who.toLowerCase()})</span></td><td class="num">${T[k].count}</td><td class="num">${T[k].graded}</td><td class="num">${T[k].max}</td><td class="num">${T[k].got}</td></tr>`).join('')}<tr><td><b>Total</b></td><td class="num"><b>${T.all.count}</b></td><td class="num"><b>${T.all.graded}</b></td><td class="num"><b>${T.all.max}</b></td><td class="num"><b>${T.all.got}</b></td></tr></tbody></table></div>
      <p class="small muted">AI tools declared in submissions: ${Object.keys(M.tools).length ? esc(Object.entries(M.tools).map(([t, n]) => t + ' (' + n + ')').join(', ')) : 'none'}.</p>`)}
  </div>`;
  $('#msPrint').onclick = () => marksheetPDF('student', [u], 'print', D);
  $('#msPdf').onclick = () => marksheetPDF('student', [u], 'download', D);
}

/* ---------- PDF: student marksheets and class marksheet ---------- */
const PDFX = s => String(s ?? '').replace(/[–—]/g, '-').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/…/g, '...').replace(/→/g, '->').replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, '');
const clip = (s, n) => { s = PDFX(s); return s.length > n ? s.slice(0, n - 3) + '...' : s; };
/* mode: 'download' saves a file; 'print' opens the PDF ready to print. Call from a click so the print tab is allowed. */
async function marksheetPDF(kind, list, mode, data) {
  if (!list.length) return toast('Nothing to include.');
  const J = window.jspdf?.jsPDF; if (!J || !J.API?.autoTable) return toast('The PDF library did not load. Check your internet connection and reload the page.');
  const w = mode === 'print' ? window.open('', '_blank') : null;
  if (w) { try { w.document.write('<p style="font:16px system-ui;padding:24px">Preparing the marksheet…</p>'); } catch {} }
  try {
    const D = data || await loadMarkData();
    const doc = new J({unit: 'mm', format: 'a4', orientation: kind === 'class' ? 'landscape' : 'portrait'});
    if (kind === 'class') classSheet(doc, list, D); else list.forEach((u, i) => { if (i) doc.addPage(); studentSheet(doc, marksheetFor(u, D.as, D.subs)); });
    const pages = doc.getNumberOfPages(), W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight();
    for (let p = 1; p <= pages; p++) { doc.setPage(p); doc.setFontSize(7.5); doc.setTextColor(120); doc.text(PDFX(`Generated ${new Date().toLocaleString()} by ${ME.name || ME.email} · NIS Lab Companion`), 14, H - 7); doc.text(`Page ${p} of ${pages}`, W - 14, H - 7, {align: 'right'}); }
    const one = kind === 'class' ? 'class-' + (store.get('batchFilter', '') || 'all') : list.length === 1 ? (list[0].roll ? list[0].roll + '-' : '') + list[0].name : 'students-' + list.length;
    const fname = ('NIS-marksheet-' + one).replace(/[^\w.-]+/g, '-').slice(0, 80) + '.pdf';
    if (mode === 'print') {
      doc.autoPrint(); const url = doc.output('bloburl');
      if (w && !w.closed) w.location.href = url; else if (!window.open(url, '_blank')) { toast('Your browser blocked the print tab, so the PDF was downloaded instead. Open it and print.'); await saveFile(fname, doc.output('blob')); }
    } else await saveFile(fname, doc.output('blob'));
  } catch (e) { console.error(e); if (w && !w.closed) w.close(); toast(errMsg(e)); }
}
function pdfHeader(doc, title) {
  const W = doc.internal.pageSize.getWidth(), C = W / 2;
  doc.setTextColor(20); doc.setFont('helvetica', 'bold'); doc.setFontSize(13);
  doc.text(PDFX(CFG.institute || 'Network and Information Security'), C, 15, {align: 'center'});
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
  doc.text(PDFX((CFG.institute ? 'Course: Network and Information Security · ' : '') + 'Self Learning Assessment (SLA)'), C, 21, {align: 'center'});
  doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text(PDFX(title), C, 29, {align: 'center'});
  doc.setDrawColor(14, 107, 120); doc.setLineWidth(0.6); doc.line(14, 32, W - 14, 32);
  return 36;
}
const TBL = {styles: {fontSize: 8.5, cellPadding: 1.6, overflow: 'linebreak', textColor: 20, lineColor: [208, 217, 216], lineWidth: 0.1}, headStyles: {fillColor: [14, 107, 120], textColor: 255, fontStyle: 'bold'}, alternateRowStyles: {fillColor: [241, 244, 243]}, margin: {left: 14, right: 14}};
function pdfSection(doc, y, label) { if (y > doc.internal.pageSize.getHeight() - 35) { doc.addPage(); y = 18; } doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor(14, 107, 120); doc.text(PDFX(label), 14, y + 5); doc.setTextColor(20); return y + 7; }
function pdfInfo(doc, y, pairs) { doc.autoTable({startY: y, body: pairs.map(([k, v]) => [PDFX(k), PDFX(v)]), theme: 'plain', styles: {fontSize: 9, cellPadding: 1.2}, columnStyles: {0: {fontStyle: 'bold', cellWidth: 36}}, margin: {left: 14, right: 14}}); return doc.lastAutoTable.finalY + 2; }
function pdfTable(doc, y, head, body, colStyles = {}, extra = {}) {
  if (!body.length) { doc.setFontSize(9); doc.setTextColor(110); doc.text('None allotted.', 14, y + 4); doc.setTextColor(20); return y + 8; }
  doc.autoTable({...TBL, ...extra, startY: y, head: [head.map(PDFX)], body: body.map(r => r.map(c => typeof c === 'object' && c ? {...c, content: PDFX(c.content)} : PDFX(c))), columnStyles: colStyles});
  return doc.lastAutoTable.finalY + 3;
}
function pdfSignatures(doc, y, labels) {
  const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight();
  if (y > H - 40) { doc.addPage(); y = 30; } y = Math.max(y + 18, H - 32);
  const w = (W - 28) / labels.length; doc.setFontSize(9); doc.setDrawColor(80); doc.setLineWidth(0.2);
  labels.forEach((l, i) => { const x = 14 + i * w; doc.line(x + 6, y, x + w - 10, y); doc.text(PDFX(l), x + (w - 4) / 2, y + 5, {align: 'center'}); });
}
const subDate = i => i.s?.submittedAt ? fmtDate(isoLocal(new Date(i.s.submittedAt))) + (i.late ? ' (late)' : '') : '-';
function studentSheet(doc, M) {
  const u = M.u, T = M.totals; let y = pdfHeader(doc, 'Marksheet');
  y = pdfInfo(doc, y, [['Student name', u.name || ''], ['Roll number', u.roll || '-'], ['Class / batch', u.batch || '-'], ['Email', u.email || '-'], ['Micro-project group', M.g ? M.g.name + (M.g.memberInfo?.length ? ' (' + M.g.memberInfo.map(m => m.name).join(', ') + ')' : '') : 'Not in a group'], ['Micro project', M.g ? clip(groupMpText(M.g, 400), 220) : '-'], ['Guide', M.g?.guideName || '-']]);
  y = pdfSection(doc, y, 'A. Micro-project (group activity)');
  y = pdfTable(doc, y, ['#', 'Activity', 'Deadline', 'Submitted', 'Status', 'AI tools used', 'Marks'], M.mp.map((i, n) => [n + 1, clip(i.a.title, 80), fmtDate(i.a.due), subDate(i), statusWord(i), clip(aiText(i.s), 50), marksCell(i)]), {0: {cellWidth: 7}, 2: {cellWidth: 22}, 3: {cellWidth: 24}, 4: {cellWidth: 22}, 5: {cellWidth: 32}, 6: {cellWidth: 15, halign: 'right'}});
  y = pdfSection(doc, y, 'B. Assignments (individual activity)');
  y = pdfTable(doc, y, ['#', 'Assignment', 'COs', 'Deadline', 'Submitted', 'Status', 'AI tools used', 'Marks'], M.asg.map((i, n) => [n + 1, clip(i.a.title, 80), (i.a.co || []).join(' '), fmtDate(i.a.due), subDate(i), statusWord(i), clip(aiText(i.s), 45), marksCell(i)]), {0: {cellWidth: 7}, 2: {cellWidth: 15}, 3: {cellWidth: 22}, 4: {cellWidth: 24}, 5: {cellWidth: 20}, 6: {cellWidth: 28}, 7: {cellWidth: 15, halign: 'right'}});
  y = pdfSection(doc, y, 'C. Online courses (individual activity)');
  y = pdfTable(doc, y, ['#', 'Activity', 'Course and platform', 'Completed', 'Certificate', 'Status', 'Marks'], M.crs.map((i, n) => [n + 1, clip(i.a.title, 60), i.s ? clip((i.s.courseName || '') + (i.s.platform ? ' (' + i.s.platform + ')' : ''), 70) : '-', i.s?.completedOn ? fmtDate(i.s.completedOn) : '-', i.s ? clip(i.s.certId || (i.s.certUrl ? 'Link submitted' : '-'), 30) : '-', statusWord(i), marksCell(i)]), {0: {cellWidth: 7}, 3: {cellWidth: 22}, 4: {cellWidth: 26}, 5: {cellWidth: 20}, 6: {cellWidth: 15, halign: 'right'}});
  y = pdfSection(doc, y, 'D. Summary');
  const row = k => [KINDS[k].label + ' (' + KINDS[k].who.toLowerCase() + ')', T[k].count, T[k].graded, T[k].max, T[k].got];
  y = pdfTable(doc, y, ['Category', 'Activities', 'Evaluated', 'Maximum marks', 'Marks obtained'], [row('microproject'), row('assignment'), row('course'), [{content: 'Total', styles: {fontStyle: 'bold'}}, {content: String(T.all.count), styles: {fontStyle: 'bold'}}, {content: String(T.all.graded), styles: {fontStyle: 'bold'}}, {content: String(T.all.max), styles: {fontStyle: 'bold'}}, {content: String(T.all.got), styles: {fontStyle: 'bold'}}]], {1: {halign: 'right'}, 2: {halign: 'right'}, 3: {halign: 'right'}, 4: {halign: 'right'}});
  doc.setFontSize(9); doc.setFont('helvetica', 'bold'); doc.text(PDFX(`Percentage: ${pct(T.all) !== null ? pct(T.all) + '%' : '-'}   (marks obtained out of maximum marks of all allotted activities)`), 14, y + 3); doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5); doc.setTextColor(90);
  const toolsTxt = Object.keys(M.tools).length ? Object.entries(M.tools).map(([t, n]) => `${t} (${n})`).join(', ') : 'No AI tools declared';
  doc.text(doc.splitTextToSize(PDFX(`AI declaration: ${toolsTxt}. Students declare the AI tools they used, and how, in each submission. '-' in marks means not yet evaluated.`), 182), 14, y + 9);
  doc.setTextColor(20);
  pdfSignatures(doc, y + 14, ['Student', 'Subject teacher', 'Head of Department']);
}
function classSheet(doc, studs, D) {
  const batch = store.get('batchFilter', '');
  let y = pdfHeader(doc, 'Class Marksheet' + (batch ? ' - ' + batch : ''));
  const order = ['microproject', 'assignment', 'course'];
  const acts = D.as.filter(a => studs.some(u => targets(a, u))).sort((x, z) => order.indexOf(kindOf(x)) - order.indexOf(kindOf(z)) || String(x.due).localeCompare(String(z.due)));
  const cnt = {}; const codes = acts.map(a => { const k = kindOf(a); cnt[k] = (cnt[k] || 0) + 1; return KINDS[k].code + cnt[k]; });
  const head = ['Sr', 'Roll', 'Name', 'Group', ...acts.map((a, i) => codes[i] + ' (' + a.maxMarks + ')'), 'Total', '%'];
  const body = studs.map((u, n) => { const M = marksheetFor(u, D.as, D.subs); return [n + 1, u.roll || '', clip(u.name, 28), clip(M.g?.name || '-', 32), ...acts.map(a => { const i = M.items.find(x => x.a.id === a.id); if (!i) return 'NA'; return i.graded ? String(i.marks) : i.s?.status === 'returned' ? 'R' : i.s ? 'S' : (a.due && a.due < today() ? 'NS' : '-'); }), `${M.totals.all.got}/${M.totals.all.max}`, pct(M.totals.all) !== null ? String(pct(M.totals.all)) : '-']; });
  const cs = {0: {cellWidth: 8}, 1: {cellWidth: 12}};
  acts.forEach((a, i) => { cs[4 + i] = {halign: 'center'}; }); cs[4 + acts.length] = {halign: 'right', fontStyle: 'bold'}; cs[5 + acts.length] = {halign: 'right'};
  y = pdfTable(doc, y, head, body, cs, {styles: {...TBL.styles, fontSize: acts.length > 10 ? 7 : 8}});
  y = pdfSection(doc, y, 'Activity codes');
  y = pdfTable(doc, y, ['Code', 'Activity', 'Type', 'Deadline', 'Max'], acts.map((a, i) => [codes[i], clip(a.title, 110), KINDS[kindOf(a)].label + ' (' + KINDS[kindOf(a)].who.toLowerCase() + ')', fmtDate(a.due), a.maxMarks]), {0: {cellWidth: 14}, 3: {cellWidth: 26}, 4: {cellWidth: 14, halign: 'right'}});
  doc.setFontSize(8.5); doc.setTextColor(90); doc.text(PDFX('Key: number = marks obtained; S = submitted, not yet evaluated; R = returned for revision; NS = not submitted after deadline; - = pending; NA = not allotted.'), 14, y + 3); doc.setTextColor(20);
  pdfSignatures(doc, y + 8, ['Subject teacher', 'Head of Department']);
}

/* ---------- routes provided by this module ---------- */
async function courseRoute(main, id) {
  const staff = isStaff(ME);
  if (id === 'mplist') {
    if (!staff) { main.innerHTML = `<div class="wrap"><header class="vhead"><div class="eyebrow"><span>Micro project</span></div><h1>Your micro project</h1><p class="lede">Your teacher allots one micro project to your group. You can see it under My group.</p><div class="row"><a class="btn primary" href="#mygroup">Open my group</a></div></header></div>`; return true; }
    currentCtx = 'Micro-project list'; await mpListView(main); return true;
  }
  if (id === 'mygroup') { currentCtx = 'Micro-project group'; await myGroupView(main); return true; }
  if (id === 'marksheet') { currentCtx = 'Student marksheet'; await marksheetView(main, null); return true; }
  if (id === 'groups' || id.startsWith('group-') || id.startsWith('marksheet-')) {
    if (!staff) { main.innerHTML = `<div class="wrap"><div class="empty">This page is for teachers. <a href="#home">Go to my tasks</a></div></div>`; return true; }
    currentCtx = 'Teacher: groups and marksheets';
    if (id === 'groups') await groupsView(main); else if (id.startsWith('group-')) await groupView(main, id.slice(6)); else await marksheetView(main, id.slice(10));
    return true;
  }
  return false;
}
