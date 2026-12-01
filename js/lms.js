/* NIS Lab Companion: accounts, roles, task assignment, submission and grading.
   Backend: Firebase (Auth + Firestore) when firebase-config.js is filled in,
   otherwise a demo backend that keeps everything in this browser's localStorage. */

const CFG = window.NIS_CONFIG || {};
const FB_OK = !!(CFG.firebase && CFG.firebase.apiKey && !/^PASTE/.test(CFG.firebase.apiKey) && window.firebase);
const ADMIN_EMAILS = (CFG.adminEmails || []).map(e => String(e).trim().toLowerCase());
const ROLES = ['student', 'teacher', 'admin'];
const isStaff = u => u && (u.role === 'teacher' || u.role === 'admin');
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const byRoll = (a, b) => String(a.batch || '').localeCompare(String(b.batch || '')) || String(a.roll || '').localeCompare(String(b.roll || ''), undefined, {numeric: true}) || String(a.name || '').localeCompare(String(b.name || ''));
const fmtDate = d => d ? new Date(d + 'T00:00:00').toLocaleDateString(undefined, {day: 'numeric', month: 'short', year: 'numeric'}) : 'No due date';
const fmtTime = t => t ? new Date(t).toLocaleString(undefined, {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'}) : '—';
const safeUrl = u => /^https:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';
const ERR = {
  'auth/invalid-credential': 'Email or password is incorrect.', 'auth/wrong-password': 'Email or password is incorrect.', 'auth/user-not-found': 'Email or password is incorrect.',
  'auth/invalid-login-credentials': 'Email or password is incorrect.', 'auth/email-already-in-use': 'An account with this email already exists. Sign in instead.',
  'auth/weak-password': 'Use a password of at least 6 characters.', 'auth/invalid-email': 'Enter a valid email address.', 'auth/too-many-requests': 'Too many attempts. Wait a few minutes and try again.',
  'auth/network-request-failed': 'No connection to the server. Check your internet and try again.', 'permission-denied': 'You do not have permission to do that. Ask the admin to check your role.',
  'unavailable': 'The database is unreachable. Check your internet and try again.',
  'app/removed': 'This account was removed by the admin and can no longer use the app. Contact your teacher if you think this is a mistake.'
};
const errMsg = e => ERR[e?.code] || e?.message || 'Something went wrong. Try again.';

/* ---------- demo backend (localStorage) ---------- */
async function pwHash(email, pw) {
  const s = email.toLowerCase() + '|' + pw;
  if (window.crypto?.subtle) return hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return 'f' + (h >>> 0).toString(16);
}
const rid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const Demo = {
  mode: 'demo', KEY: 'nis-demo-db', SKEY: 'nis-demo-session',
  read() { try { return JSON.parse(localStorage.getItem(this.KEY)); } catch { return null; } },
  write() { try { localStorage.setItem(this.KEY, JSON.stringify(this.d)); } catch { toast('This browser blocked local storage, so demo data will not be kept.'); } },
  async init() {
    this.d = this.read();
    if (!this.d) {
      const day = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10), now = Date.now();
      const mk = async (uid, name, email, role, roll, batch) => ({uid, name, email, role, roll, batch, createdAt: now, pw: await pwHash(email, 'demo1234')});
      const users = [
        await mk('admin1', 'Admin (HOD)', 'admin@demo.nis', 'admin', '', ''),
        await mk('teach1', 'Prof. S. Kulkarni', 'teacher@demo.nis', 'teacher', '', ''),
        await mk('stu1', 'Aarav Shinde', 'aarav@demo.nis', 'student', '01', 'CO5I-A'),
        await mk('stu2', 'Sneha Pawar', 'sneha@demo.nis', 'student', '02', 'CO5I-A'),
        await mk('stu3', 'Omkar Jadhav', 'omkar@demo.nis', 'student', '03', 'CO5I-B')];
      const A = [
        {id: 'demoA1', taskId: 'a-caesar', title: 'Caesar cipher: HELLO with a shift of 3', instructions: 'Encrypt HELLO with shift 3. Show the formula and the working for every letter, then explain two weaknesses of the Caesar cipher.', co: ['CO3'], due: day(5), maxMarks: 10, group: false, target: {type: 'all'}, createdBy: 'teach1', createdByName: 'Prof. S. Kulkarni', createdAt: now - 3e5},
        {id: 'demoA2', taskId: 'mp-image', title: 'Micro project: image steganography with encryption', instructions: 'Work in your group. Build the image steganography system, test it with three images, measure PSNR, and submit a link to your report and code.', co: ['CO3', 'CO4'], due: day(14), maxMarks: 25, group: true, target: {type: 'batch', batch: 'CO5I-A'}, createdBy: 'teach1', createdByName: 'Prof. S. Kulkarni', createdAt: now - 2e5},
        {id: 'demoA3', taskId: 'a-attacks', title: 'Active and passive security attacks', instructions: 'Explain the difference with a comparison table and give two examples of each. Use the attack simulator and include one observation from it.', co: ['CO1', 'CO4'], due: day(-1), maxMarks: 10, group: false, target: {type: 'all'}, createdBy: 'teach1', createdByName: 'Prof. S. Kulkarni', createdAt: now - 1e5}];
      const S = [{id: 'demoA1_stu1', assignmentId: 'demoA1', studentId: 'stu1', studentName: 'Aarav Shinde', roll: '01', batch: 'CO5I-A', answer: 'C = (P + k) mod 26 with k = 3\nH(7) → 10 → K\nE(4) → 7 → H\nL(11) → 14 → O\nL(11) → 14 → O\nO(14) → 17 → R\nCiphertext: KHOOR\n\nWeaknesses: only 25 keys, so brute force is instant; letter frequencies are preserved (LL → OO).', link: '', members: '', aiLog: 'Asked the AI tutor to explain the formula, then checked my answer with the Caesar lab.', status: 'submitted', submittedAt: now - 5e4}];
      this.d = {users: Object.fromEntries(users.map(u => [u.uid, u])), assignments: Object.fromEntries(A.map(a => [a.id, a])), submissions: Object.fromEntries(S.map(s => [s.id, s]))};
      this.write();
    }
    if (!this.d.meta) this.seedCourse();
    try { this.uid = localStorage.getItem(this.SKEY); } catch { this.uid = null; }
  },
  seedCourse() {
    const mon = new Date(); mon.setHours(0, 0, 0, 0); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7) - 21);
    const start = isoLocal(mon), now = Date.now(), U = this.d.users;
    this.d.meta = {plan: {start, weeks: DEFAULT_PLAN.map(w => ({...w, co: [...w.co]}))}};
    const info = ids => ids.filter(id => U[id]).map(id => ({uid: id, name: U[id].name, roll: U[id].roll || ''}));
    this.d.groups = {
      demoG1: {id: 'demoG1', name: 'Group A1 – Cipher Squad', batch: 'CO5I-A', members: ['stu1', 'stu2'].filter(id => U[id]), memberInfo: info(['stu1', 'stu2']), mp: 2, mpTitle: '', guide: 'teach1', guideName: 'Prof. S. Kulkarni', createdAt: now},
      demoG2: {id: 'demoG2', name: 'Group B1 – Rail Runners', batch: 'CO5I-B', members: ['stu3'].filter(id => U[id]), memberInfo: info(['stu3']), mp: 19, mpTitle: '', guide: 'teach1', guideName: 'Prof. S. Kulkarni', createdAt: now}};
    const P = (gid, week, status, done, remark) => ({id: gid + '_w' + week, groupId: gid, groupName: this.d.groups[gid].name, week, members: this.d.groups[gid].members, done, next: '', hours: 4, status, submittedBy: this.d.groups[gid].members[0], submittedByName: U[this.d.groups[gid].members[0]]?.name || '', submittedAt: now - (4 - week) * 6048e5, ...(remark ? {remark, reviewedByName: 'Prof. S. Kulkarni', reviewedAt: now - (4 - week) * 5e8} : {})});
    this.d.progress = Object.fromEntries([P('demoG1', 1, 'approved', 'Formed the group, compared micro projects 1, 2 and 12, chose image steganography.', 'Good start.'), P('demoG1', 2, 'approved', 'Wrote the proposal: aim, plan of work, resources (Python, Pillow, AES).', 'Proposal approved.'), P('demoG1', 3, 'submitted', 'Literature survey: LSB, PSNR, AES-GCM. Collected 4 references.'), P('demoG2', 1, 'returned', 'Chose rail fence.', 'Add your plan of work and the C compiler you will use.')].map(p => [p.id, p]));
    if (this.d.assignments.demoA2) { this.d.assignments.demoA2.target = {type: 'groups', groupIds: ['demoG1']}; }
    for (const a of Object.values(this.d.assignments)) if (!a.week) a.week = Math.min(15, Math.max(1, Math.floor((new Date(a.due + 'T00:00:00') - mon) / 6048e5) + 1));
    this.write();
  },
  pub(u) { if (!u) return null; const {pw, ...rest} = u; return rest; },
  onAuth(cb) { this.cb = cb; cb(this.pub(this.d.users[this.uid])); },
  setSession(uid) { this.uid = uid; try { uid ? localStorage.setItem(this.SKEY, uid) : localStorage.removeItem(this.SKEY); } catch {} this.cb(this.pub(this.d.users[uid])); },
  async signIn(email, pw) {
    const u = Object.values(this.d.users).find(x => x.email.toLowerCase() === email.toLowerCase());
    if (!u && Object.values(this.d.removed || {}).some(r => r.email.toLowerCase() === email.toLowerCase())) throw {code: 'app/removed'};
    if (!u || u.pw !== await pwHash(email, pw)) throw {code: 'auth/invalid-credential'}; this.setSession(u.uid);
  },
  async signUp({name, email, password, roll, batch}) {
    if (!/^\S+@\S+\.\S+$/.test(email)) throw {code: 'auth/invalid-email'}; if (password.length < 6) throw {code: 'auth/weak-password'};
    if (Object.values(this.d.users).some(x => x.email.toLowerCase() === email.toLowerCase())) throw {code: 'auth/email-already-in-use'};
    const uid = 'u' + rid(); this.d.users[uid] = {uid, name, email, role: ADMIN_EMAILS.includes(email.toLowerCase()) ? 'admin' : 'student', roll, batch, createdAt: Date.now(), pw: await pwHash(email, password)}; this.write(); this.setSession(uid);
  },
  async completeProfile() {},
  async signOut() { this.setSession(null); },
  async resetPassword() { throw {message: 'Password reset by email works once Firebase is configured. In demo mode, every sample account uses demo1234.'}; },
  async listUsers() { return Object.values(this.d.users).map(u => this.pub(u)); },
  async updateUser(uid, patch) { Object.assign(this.d.users[uid], patch); this.write(); },
  async removeUser(uid, by) {
    const u = this.d.users[uid]; if (!u) return; this.d.removed = this.d.removed || {};
    this.d.removed[uid] = {uid, email: u.email, name: u.name || '', role: u.role, roll: u.roll || '', batch: u.batch || '', removedAt: Date.now(), removedBy: by, saved: u};
    delete this.d.users[uid]; for (const k of Object.keys(this.d.submissions)) if (this.d.submissions[k].studentId === uid) delete this.d.submissions[k];
    for (const g of Object.values(this.d.groups || {})) if ((g.members || []).includes(uid)) { g.members = g.members.filter(x => x !== uid); g.memberInfo = (g.memberInfo || []).filter(m => m.uid !== uid); }
    this.write();
  },
  async getPlan() { return this.d.meta?.plan || null; },
  async savePlan(p) { this.d.meta = this.d.meta || {}; this.d.meta.plan = p; this.write(); },
  async listGroups() { return Object.values(this.d.groups || {}); },
  async saveGroup(id, data) {
    this.d.groups = this.d.groups || {}; id = id || 'g' + rid(); this.d.groups[id] = {...data, id};
    for (const c of [this.d.progress || {}, this.d.submissions]) for (const x of Object.values(c)) if (x.groupId === id) { x.members = data.members; x.groupName = data.name; }
    this.write(); return id;
  },
  async deleteGroup(id) {
    delete this.d.groups[id];
    for (const c of [this.d.progress || {}, this.d.submissions]) for (const k of Object.keys(c)) if (c[k].groupId === id) delete c[k];
    this.write();
  },
  async listProgress(f = {}) { return Object.values(this.d.progress || {}).filter(p => (!f.groupId || p.groupId === f.groupId) && (!f.member || (p.members || []).includes(f.member))); },
  async saveProgress(id, data) { this.d.progress = this.d.progress || {}; this.d.progress[id] = {...(this.d.progress[id] || {}), ...data, id}; this.write(); },
  async reviewProgress(id, patch) { Object.assign(this.d.progress[id], patch); this.write(); },
  async listRemoved() { return Object.values(this.d.removed || {}).map(({saved, ...r}) => r).sort((a, b) => b.removedAt - a.removedAt); },
  async restoreUser(uid) { const r = this.d.removed?.[uid]; if (!r) return; this.d.users[uid] = {...r.saved, role: 'student'}; delete this.d.removed[uid]; this.write(); },
  async listAssignments() { return Object.values(this.d.assignments).sort((a, b) => b.createdAt - a.createdAt); },
  async createAssignment(a) { const id = 'a' + rid(); this.d.assignments[id] = {...a, id}; this.write(); return id; },
  async deleteAssignment(id) { delete this.d.assignments[id]; for (const k of Object.keys(this.d.submissions)) if (this.d.submissions[k].assignmentId === id) delete this.d.submissions[k]; this.write(); },
  async listSubmissions(f = {}) { return Object.values(this.d.submissions).filter(s => (!f.studentId || s.studentId === f.studentId) && (!f.assignmentId || s.assignmentId === f.assignmentId) && (!f.member || (s.members || []).includes(f.member))); },
  async saveSubmission(id, data) { this.d.submissions[id] = {...(this.d.submissions[id] || {}), ...data, id}; this.write(); },
  async gradeSubmission(id, patch) { Object.assign(this.d.submissions[id], patch); this.write(); }
};

/* ---------- Firebase backend ---------- */
const Fire = {
  mode: 'firebase',
  async init() { firebase.initializeApp(CFG.firebase); this.auth = firebase.auth(); this.fs = firebase.firestore(); },
  onAuth(cb) {
    this.cb = cb;
    this.auth.onAuthStateChanged(async u => {
      if (this.creating) return;
      if (!u) return cb(null);
      try {
        const d = await this.fs.collection('users').doc(u.uid).get();
        if (d.exists) return cb({uid: u.uid, ...d.data()});
        let removed = false; try { removed = (await this.fs.collection('removed').doc(u.uid).get()).exists; } catch {}
        cb(removed ? {uid: u.uid, email: u.email, removed: true} : {uid: u.uid, email: u.email, incomplete: true});
      }
      catch (e) { toast(errMsg(e)); cb({uid: u.uid, email: u.email, incomplete: true}); }
    });
  },
  async profileFor(user, {name, roll, batch}) {
    const p = {name, email: user.email, role: ADMIN_EMAILS.includes((user.email || '').toLowerCase()) ? 'admin' : 'student', roll: roll || '', batch: batch || '', createdAt: Date.now()};
    await this.fs.collection('users').doc(user.uid).set(p); return {uid: user.uid, ...p};
  },
  async signIn(email, pw) { await this.auth.signInWithEmailAndPassword(email, pw); },
  async signUp({name, email, password, roll, batch}) {
    this.creating = true;
    try { const c = await this.auth.createUserWithEmailAndPassword(email, password); const p = await this.profileFor(c.user, {name, roll, batch}); this.creating = false; this.cb(p); }
    finally { this.creating = false; }
  },
  async completeProfile(data) { const p = await this.profileFor(this.auth.currentUser, data); this.cb(p); },
  signOut() { return this.auth.signOut(); },
  resetPassword(email) { return this.auth.sendPasswordResetEmail(email); },
  async listUsers() { const s = await this.fs.collection('users').get(); return s.docs.map(d => ({uid: d.id, ...d.data()})); },
  updateUser(uid, patch) { return this.fs.collection('users').doc(uid).update(patch); },
  async removeUser(uid, by, u = {}) {
    const subs = await this.listSubmissions({studentId: uid}); const b = this.fs.batch();
    subs.forEach(s => b.delete(this.fs.collection('submissions').doc(s.id)));
    b.set(this.fs.collection('removed').doc(uid), {email: u.email || '', name: u.name || '', role: u.role || '', roll: u.roll || '', batch: u.batch || '', removedAt: Date.now(), removedBy: by});
    b.delete(this.fs.collection('users').doc(uid));
    const gs = await this.fs.collection('groups').where('members', 'array-contains', uid).get();
    gs.docs.forEach(d => { const g = d.data(); b.update(d.ref, {members: (g.members || []).filter(x => x !== uid), memberInfo: (g.memberInfo || []).filter(m => m.uid !== uid)}); });
    await b.commit();
  },
  async getPlan() { const d = await this.fs.collection('meta').doc('plan').get(); return d.exists ? d.data() : null; },
  savePlan(p) { return this.fs.collection('meta').doc('plan').set(p); },
  async listGroups() { const s = await this.fs.collection('groups').get(); return s.docs.map(d => ({id: d.id, ...d.data()})); },
  async groupDocs(id) { const [p, s] = await Promise.all([this.fs.collection('progress').where('groupId', '==', id).get(), this.fs.collection('submissions').where('groupId', '==', id).get()]); return [...p.docs, ...s.docs]; },
  async saveGroup(id, data) {
    const ref = id ? this.fs.collection('groups').doc(id) : this.fs.collection('groups').doc(); await ref.set(data);
    if (id) { const docs = await this.groupDocs(id); for (let i = 0; i < docs.length; i += 400) { const b = this.fs.batch(); docs.slice(i, i + 400).forEach(d => b.update(d.ref, {members: data.members, groupName: data.name})); await b.commit(); } }
    return ref.id;
  },
  async deleteGroup(id) { const docs = await this.groupDocs(id); const b = this.fs.batch(); docs.forEach(d => b.delete(d.ref)); b.delete(this.fs.collection('groups').doc(id)); await b.commit(); },
  async listProgress(f = {}) { let q = this.fs.collection('progress'); if (f.groupId) q = q.where('groupId', '==', f.groupId); if (f.member) q = q.where('members', 'array-contains', f.member); const s = await q.get(); return s.docs.map(d => ({id: d.id, ...d.data()})); },
  saveProgress(id, data) { return this.fs.collection('progress').doc(id).set(data, {merge: true}); },
  reviewProgress(id, patch) { return this.fs.collection('progress').doc(id).update(patch); },
  async listRemoved() { const s = await this.fs.collection('removed').get(); return s.docs.map(d => ({uid: d.id, ...d.data()})).sort((a, b) => b.removedAt - a.removedAt); },
  restoreUser(uid) { return this.fs.collection('removed').doc(uid).delete(); },
  async listAssignments() { const s = await this.fs.collection('assignments').get(); return s.docs.map(d => ({id: d.id, ...d.data()})).sort((a, b) => b.createdAt - a.createdAt); },
  async createAssignment(a) { const r = await this.fs.collection('assignments').add(a); return r.id; },
  async deleteAssignment(id) { const subs = await this.listSubmissions({assignmentId: id}); const b = this.fs.batch(); subs.forEach(s => b.delete(this.fs.collection('submissions').doc(s.id))); b.delete(this.fs.collection('assignments').doc(id)); await b.commit(); },
  async listSubmissions(f = {}) { let q = this.fs.collection('submissions'); if (f.studentId) q = q.where('studentId', '==', f.studentId); if (f.assignmentId) q = q.where('assignmentId', '==', f.assignmentId); if (f.member) q = q.where('members', 'array-contains', f.member); const s = await q.get(); return s.docs.map(d => ({id: d.id, ...d.data()})); },
  saveSubmission(id, data) { return this.fs.collection('submissions').doc(id).set(data, {merge: true}); },
  gradeSubmission(id, patch) { return this.fs.collection('submissions').doc(id).update(patch); }
};

const API = FB_OK ? Fire : Demo;
let ME = null;

/* ---------- helpers on assignments ---------- */
const CATALOG = [...TASKS.map(t => ({id: t.id, label: (t.kind === 'Assignment' ? 'A' + t.num : t.kind === 'Micro project' ? 'MP' + t.num : 'Other') + ' · ' + t.nav, title: t.title, task: t.task, co: t.co, group: t.kind === 'Micro project', marks: t.kind === 'Micro project' ? 25 : 10})),
  ...BANK.map((b, i) => ({id: b.id, label: 'Bank ' + (i + 1) + ' · ' + b.co + ' · ' + short(b.t, 48), title: short(b.t, 80), task: b.t, co: [b.co], group: false, marks: 10})),
  ...MP_LIST.map(m => ({id: 'mpl-' + m.n, link: m.lab, label: 'MP ' + m.n + ' · ' + short(m.title, 60), title: 'Micro project ' + m.n + ': ' + short(m.title, 80), task: m.title, co: m.co, group: true, marks: 25}))];
CATALOG.forEach(c => { if (c.link === undefined) c.link = c.id; });
const catalogItem = id => CATALOG.find(c => c.id === id);
/* micro-project groups, cached after sign-in */
let GROUPS = [], groupsLoaded = false;
async function refreshGroups() { try { GROUPS = (await API.listGroups()).sort((a, b) => String(a.batch).localeCompare(String(b.batch)) || String(a.name).localeCompare(String(b.name), undefined, {numeric: true})); } catch { GROUPS = []; } groupsLoaded = true; return GROUPS; }
const myGroup = u => u && GROUPS.find(g => (g.members || []).includes(u.uid));
const targets = (a, u) => !a.target || a.target.type === 'all' || (a.target.type === 'batch' && (u.batch || '').trim().toLowerCase() === (a.target.batch || '').trim().toLowerCase()) || (a.target.type === 'students' && (a.target.studentIds || []).includes(u.uid)) || (a.target.type === 'groups' && (a.target.groupIds || []).some(gid => (GROUPS.find(g => g.id === gid)?.members || []).includes(u.uid)));
const targetLabel = a => !a.target || a.target.type === 'all' ? 'All students' : a.target.type === 'batch' ? 'Batch ' + a.target.batch : a.target.type === 'groups' ? (a.target.groupIds || []).length + ' selected groups' : (a.target.studentIds || []).length + ' selected students';
/* a group task reaches a group if it targets the group itself or any of its members */
const groupTargeted = (a, g) => a.target?.type === 'groups' ? (a.target.groupIds || []).includes(g.id) : (g.memberInfo || g.members.map(uid => ({uid}))).some(m => targets(a, {uid: m.uid, batch: g.batch}));
/* this student's submission for each task: their own for individual work, their group's for group work */
async function mySubMap(as) {
  const [ind, grp] = await Promise.all([API.listSubmissions({studentId: ME.uid}), API.listSubmissions({member: ME.uid})]); const g = myGroup(ME); const m = {};
  for (const a of as) m[a.id] = a.group ? (g ? grp.find(s => s.id === a.id + '_' + g.id) : null) : ind.find(s => s.assignmentId === a.id);
  return m;
}
function subState(a, s) {
  if (s?.status === 'graded') return {k: 'graded', label: `Graded ${s.marks}/${a.maxMarks}`, chip: 'ok'};
  if (s?.status === 'returned') return {k: 'returned', label: 'Returned for revision', chip: 'bad'};
  if (s?.status === 'submitted') return {k: 'submitted', label: 'Submitted', chip: 'key'};
  if (a.due && a.due < today()) return {k: 'late', label: 'Overdue', chip: 'bad'};
  return {k: 'todo', label: 'Not submitted', chip: ''};
}
const roleChip = r => `<span class="role ${esc(r)}">${esc(r)}</span>`;
const coChips = co => (co || []).map(c => `<span class="chip co" title="${esc(CO[c] || '')}">${esc(c)}</span>`).join('');
const loading = (main, what) => { main.innerHTML = `<div class="wrap"><div class="empty">Loading ${what}…</div></div>`; };
function failed(main, e) { main.innerHTML = `<div class="wrap"><div class="verdict bad">${esc(errMsg(e))}</div><div class="row"><button class="btn" onclick="route()">Try again</button></div></div>`; }
function csvDownload(name, rows) { const q = s => '"' + String(s ?? '').replace(/"/g, '""') + '"'; return saveFile(name, rows.map(r => r.map(q).join(',')).join('\r\n')); }

/* Downloads outside Claude: a normal browser download */
async function saveFile(filename, data) {
  if (dl) { try { await dl.save({filename, data}); return true; } catch (e) { if (!['cancelled', 'declined', 'dismissed'].includes(e?.code)) toast('Could not save the file.'); return false; } }
  const blob = data instanceof Blob ? data : new Blob([data], {type: 'text/plain;charset=utf-8'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.append(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); return true;
}

/* ---------- LMS views ---------- */
const LMS = {};

/* Student dashboard */
async function studentHome(main) {
  loading(main, 'your tasks');
  await ensurePlan();
  const as = await API.listAssignments();
  const mine = as.filter(a => targets(a, ME)); const sm = await mySubMap(mine);
  const st = mine.map(a => ({a, s: sm[a.id], st: subState(a, sm[a.id])}));
  const g = myGroup(ME), cw = currentWeek(), wk = cw >= 1 && cw <= TOTAL_WEEKS ? PLAN.weeks[cw - 1] : null;
  const gp = g ? await API.listProgress({member: ME.uid}).catch(() => []) : []; const thisP = g && cw ? gp.find(p => p.groupId === g.id && +p.week === cw) : null;
  const order = {returned: 0, late: 1, todo: 2, submitted: 3, graded: 4}; st.sort((x, y) => order[x.st.k] - order[y.st.k] || String(x.a.due).localeCompare(String(y.a.due)));
  const graded = st.filter(x => x.st.k === 'graded'); const got = graded.reduce((n, x) => n + (+x.s.marks || 0), 0), max = graded.reduce((n, x) => n + (+x.a.maxMarks || 0), 0);
  const coDone = c => mine.filter(a => a.co?.includes(c));
  main.innerHTML = `<div class="wrap">
    <header class="vhead"><div class="eyebrow"><span>My work</span>${roleChip(ME.role)}</div><h1>Hello, ${esc(ME.name || 'student')}</h1>
      <p class="lede">${ME.roll ? 'Roll ' + esc(ME.roll) + ' · ' : ''}${ME.batch ? 'Batch ' + esc(ME.batch) : 'Add your batch in your profile so batch assignments reach you.'}</p></header>
    <div class="stats"><div class="stat"><b>${st.filter(x => ['todo', 'late', 'returned'].includes(x.st.k)).length}</b><span>To do</span></div><div class="stat${st.some(x => x.st.k === 'late') ? ' warn' : ''}"><b>${st.filter(x => x.st.k === 'late').length}</b><span>Overdue</span></div><div class="stat"><b>${st.filter(x => x.st.k === 'submitted').length}</b><span>Awaiting marks</span></div><div class="stat"><b>${max ? got + '/' + max : '—'}</b><span>Marks so far</span></div></div>
    <div class="grid2">
      <div class="card stack"><span class="small muted">${wk ? 'This week · Week ' + cw + ' of ' + TOTAL_WEEKS + ' · ' + esc(rangeLabel(cw)) : 'Weekly plan'}</span><h3>${wk ? esc(wk.title) : 'See the 15-week plan'}</h3>${wk ? `<p class="small">${esc(wk.topics || '')}</p>` : ''}<div class="row"><a class="btn" href="#weeks">Open the weekly plan</a></div></div>
      <div class="card stack"><span class="small muted">My micro-project group</span>${g ? `<h3>${esc(g.name)}</h3><p class="small">${esc(mpShort(g.mp, 90) === 'Not allocated' && g.mpTitle ? g.mpTitle : mpShort(g.mp, 90))}</p><div class="row">${wk ? `<span class="small">Week ${cw} progress:</span>${progChip(thisP)}` : ''}<a class="btn primary" href="#mygroup">Progress log</a></div>` : '<p class="small muted">You are not in a group yet. Your teacher will add you.</p>'}</div></div>
    ${sec('Assigned by your teachers', 'My tasks', st.length ? `<div class="tasklist">${st.map(({a, st}) => `<div class="taskrow s-${st.k}"><div><h3>${esc(a.title)}</h3><div class="meta">${weekOfAssignment(a) ? `<span class="chip">W${weekOfAssignment(a)}</span>` : ''}${coChips(a.co)}<span>Due ${esc(fmtDate(a.due))}</span><span>· ${esc(String(a.maxMarks))} marks</span>${a.group ? '<span class="chip">Group</span>' : ''}<span>· ${esc(a.createdByName || '')}</span></div></div><div class="row"><span class="chip ${st.chip}">${esc(st.label)}</span><a class="btn ${['todo', 'late', 'returned'].includes(st.k) ? 'primary' : ''}" href="#work-${esc(a.id)}">${['todo', 'late'].includes(st.k) ? 'Start' : st.k === 'returned' ? 'Revise' : 'View'}</a></div></div>`).join('')}</div>`
      : `<div class="empty">No tasks assigned to you yet. Meanwhile, explore the <a href="#library">learning library</a>.</div>`)}
    ${sec('Course outcomes', 'COs in your assigned work', `<div class="card colist">${Object.keys(CO).map(c => { const t = coDone(c), g = t.filter(a => sm[a.id]?.status === 'graded').length; return `<div class="coitem"><span class="code">${c}</span><span>${esc(CO[c])}<br><span class="small muted">${g} of ${t.length} assigned tasks graded</span></span><span class="stack" style="gap:4px"><div class="bar ok"><i style="width:${t.length ? g / t.length * 100 : 0}%"></i></div></span></div>`; }).join('')}</div>`)}
  </div>`;
}

/* Student: one assignment */
async function workView(main, id) {
  loading(main, 'the task');
  await ensurePlan();
  const as = await API.listAssignments();
  const a = as.find(x => x.id === id);
  if (!a || (!targets(a, ME) && !isStaff(ME))) { main.innerHTML = `<div class="wrap"><div class="empty">This task was not found or is not assigned to you. <a href="#home">Back to my tasks</a></div></div>`; return; }
  const g = a.group ? myGroup(ME) : null;
  if (a.group && !g) { main.innerHTML = `<div class="wrap"><header class="vhead"><div class="eyebrow"><a href="#home">My tasks</a><span>›</span><span class="chip">Group activity</span></div><h1>${esc(a.title)}</h1><p class="task">${esc(a.instructions)}</p></header><div class="verdict idle">This is group work, and you are not in a micro-project group yet. Ask your teacher to add you to a group; then any member can submit for the whole group.</div></div>`; return; }
  const s = (await mySubMap([a]))[a.id]; const st = subState(a, s); const locked = s?.status === 'graded'; const cat = catalogItem(a.taskId);
  const dkey = 'draft:' + id + ':' + ME.uid; const draft = store.get(dkey, null);
  const val = k => esc((s && s.status !== 'returned' ? s[k] : (draft?.[k] ?? s?.[k])) || '');
  main.innerHTML = `<div class="wrap">
    <header class="vhead"><div class="eyebrow"><a href="#home">My tasks</a><span>›</span>${coChips(a.co)}${a.group ? '<span class="chip">Group activity</span>' : ''}<span class="chip ${st.chip}">${esc(st.label)}</span></div>
      <h1>${esc(a.title)}</h1><p class="task">${esc(a.instructions)}</p>
      <div class="row small muted"><span>Due <b>${esc(fmtDate(a.due))}</b></span><span>· Max marks <b>${esc(String(a.maxMarks))}</b></span><span>· Assigned by ${esc(a.createdByName || '')}</span></div>
      ${cat?.link ? `<div class="row"><a class="btn" href="#${esc(cat.link)}">Open the notes, lab and AI prompts</a></div>` : ''}</header>
    ${s?.status === 'graded' ? `<div class="feedback"><span class="small muted">Marks</span><span class="marksbig">${esc(String(s.marks))} / ${esc(String(a.maxMarks))}</span>${s.feedback ? `<b>Teacher's feedback</b><div style="white-space:pre-wrap">${esc(s.feedback)}</div>` : ''}<span class="small muted">Graded ${esc(fmtTime(s.gradedAt))}${s.gradedByName ? ' by ' + esc(s.gradedByName) : ''}</span></div>` : ''}
    ${s?.status === 'returned' ? `<div class="feedback ret"><b>Returned for revision</b><div style="white-space:pre-wrap">${esc(s.feedback || 'Please revise and resubmit.')}</div></div>` : ''}
    ${s?.status === 'submitted' ? `<div class="verdict ok">Submitted ${esc(fmtTime(s.submittedAt))}. You can edit and resubmit until your teacher grades it.</div>` : ''}
    ${sec(locked ? 'Your submission' : 'Submit', locked ? 'What you submitted' : 'Your answer', `<form class="card stack" id="subForm" novalidate>
      <label class="f"><span class="req">Answer</span><textarea id="wAnswer" rows="12" ${locked ? 'readonly' : ''} placeholder="Write your answer in your own words. You can paste lab outputs such as ciphertexts, keys or PSNR values.">${val('answer')}</textarea></label>
      <label class="f">Link to report, code or files (Google Drive, GitHub, OneDrive)<input type="url" id="wLink" ${locked ? 'readonly' : ''} value="${val('link')}" placeholder="https://"></label>
      ${a.group ? `<div class="ailog"><b>Group submission for ${esc(g.name)}:</b> ${esc((g.memberInfo || []).map(m => (m.roll ? m.roll + ' ' : '') + m.name).join(', '))}. Any member can submit or update it, and the marks count for every member.${s?.submittedByName ? ' Last submitted by ' + esc(s.submittedByName) + '.' : ''}</div>` : ''}
      <label class="f">AI usage log: prompts you used and what you checked<textarea id="wAi" rows="3" ${locked ? 'readonly' : ''} placeholder="e.g. Asked the tutor to explain RSA key generation; verified d with the RSA lab.">${val('aiLog')}</textarea></label>
      ${locked ? '' : `<label class="row small" style="flex-wrap:nowrap;align-items:flex-start"><input type="checkbox" id="wDecl" style="margin-top:3px"> <span>I wrote this answer myself. Any AI help is listed in the AI usage log.</span></label>
      <div class="row"><button class="btn primary" type="submit" id="wSubmit">${s ? 'Resubmit' : 'Submit'}</button><span class="small muted" id="wDraft">${draft ? 'Draft restored from this browser.' : ''}</span></div>`}
      <div class="verdict bad" id="wErr" hidden></div></form>`)}
  </div>`;
  if (locked) return;
  const f = $('#subForm'); let t;
  f.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { store.set(dkey, {answer: $('#wAnswer').value, link: $('#wLink').value, members: $('#wMembers')?.value || '', aiLog: $('#wAi').value}); $('#wDraft').textContent = 'Draft saved in this browser.'; }, 600); });
  f.addEventListener('submit', async e => {
    e.preventDefault(); const err = $('#wErr'); err.hidden = true;
    const answer = $('#wAnswer').value.trim(), link = $('#wLink').value.trim();
    const fail = m => { err.textContent = m; err.hidden = false; };
    if (!answer && !link) return fail('Write an answer or add a link to your work.');
    if (link && !safeUrl(link)) return fail('The link must start with https://');
    if (answer.length > 60000) return fail('The answer is too long. Put long reports in a linked file instead.');
    if (!$('#wDecl').checked) return fail('Tick the declaration to submit.');
    const b = $('#wSubmit'); b.disabled = true; b.textContent = 'Submitting…';
    try {
      const common = {assignmentId: id, answer, link, aiLog: $('#wAi').value.trim(), status: 'submitted', submittedAt: Date.now()};
      if (a.group) await API.saveSubmission(id + '_' + g.id, {...common, groupId: g.id, groupName: g.name, batch: g.batch || '', members: g.members, submittedBy: ME.uid, submittedByName: ME.name || ME.email});
      else await API.saveSubmission(id + '_' + ME.uid, {...common, studentId: ME.uid, studentName: ME.name || '', roll: ME.roll || '', batch: ME.batch || ''});
      try { localStorage.removeItem('nis:' + dkey); } catch {}
      toast('Submitted. Your teacher can now review it.'); route();
    } catch (er) { fail(errMsg(er)); b.disabled = false; b.textContent = s ? 'Resubmit' : 'Submit'; }
  });
}

/* Teacher dashboard */
async function teacherHome(main) {
  loading(main, 'the dashboard'); await ensurePlan();
  const [as, subs, users] = await Promise.all([API.listAssignments(), API.listSubmissions(), API.listUsers()]);
  const studs = users.filter(u => u.role === 'student'); const pending = subs.filter(s => s.status === 'submitted');
  const mineOnly = store.get('mineOnly', false); const list = mineOnly ? as.filter(a => a.createdBy === ME.uid) : as;
  main.innerHTML = `<div class="wrap">
    <header class="vhead"><div class="eyebrow"><span>Teaching</span>${roleChip(ME.role)}</div><h1>Teacher dashboard</h1><p class="lede">Assign tasks to all students, a batch or selected students, then review submissions and record marks.</p>
      <div class="row"><a class="btn primary" href="#assign">Assign a new task</a><a class="btn" href="#groups">Groups and micro projects</a><a class="btn" href="#students">Students and report cards</a><a class="btn ghost" href="#weeks">Weekly plan</a></div></header>
    <div class="stats"><div class="stat"><b>${as.length}</b><span>Tasks assigned</span></div><div class="stat${pending.length ? ' warn' : ''}"><b>${pending.length}</b><span>Waiting for review</span></div><div class="stat"><b>${subs.filter(s => s.status === 'graded').length}</b><span>Graded</span></div><div class="stat"><b>${studs.length}</b><span>Students</span></div></div>
    ${sec('Review', 'Waiting for review', pending.length ? `<div class="tw"><table class="t"><thead><tr><th>Student</th><th>Task</th><th>Submitted</th><th></th></tr></thead><tbody>${pending.sort((x, y) => x.submittedAt - y.submittedAt).map(s => { const a = as.find(x => x.id === s.assignmentId); return a ? `<tr><td>${s.groupId ? `<span class="chip">Group</span> ${esc(s.groupName || '')}` : esc(s.roll ? s.roll + ' · ' : '') + esc(s.studentName || '')}<br><span class="small muted">${esc(s.batch || '')}</span></td><td>${esc(a.title)}</td><td class="small">${esc(fmtTime(s.submittedAt))}</td><td><a class="btn sm primary" href="#review-${esc(a.id)}" data-pick="${esc(s.groupId || s.studentId)}">Review</a></td></tr>` : ''; }).join('')}</tbody></table></div>` : '<div class="empty">Nothing waiting. New submissions appear here.</div>')}
    ${sec('Assignments', 'All assigned tasks', `<label class="row small"><input type="checkbox" id="mineOnly" ${mineOnly ? 'checked' : ''}> Show only tasks I assigned</label>
      ${list.length ? `<div class="tw"><table class="t"><thead><tr><th>Task</th><th>Assigned to</th><th>Due</th><th class="num">Submitted</th><th class="num">Graded</th><th></th></tr></thead><tbody>${list.map(a => { const tg = a.group ? GROUPS.filter(g => groupTargeted(a, g)).length : studs.filter(u => targets(a, u)).length; const ss = subs.filter(s => s.assignmentId === a.id); return `<tr><td><b>${esc(a.title)}</b><br><span class="small muted">${weekOfAssignment(a) ? 'W' + weekOfAssignment(a) + ' · ' : ''}${coChips(a.co)} · ${a.group ? 'Group work · ' : ''}${esc(a.createdByName || '')}</span></td><td class="small">${esc(targetLabel(a))}<br><span class="muted">${tg} ${a.group ? 'groups' : 'students'}</span></td><td class="small">${esc(fmtDate(a.due))}${a.due && a.due < today() ? ' <span class="chip bad">Closed</span>' : ''}</td><td class="num">${ss.filter(s => s.status !== 'returned').length}/${tg}</td><td class="num">${ss.filter(s => s.status === 'graded').length}</td><td><div class="row" style="flex-wrap:nowrap"><a class="btn sm" href="#review-${esc(a.id)}">Open</a>${ME.role === 'admin' || a.createdBy === ME.uid ? `<button class="btn sm ghost" data-del="${esc(a.id)}">Delete</button>` : ''}</div></td></tr>`; }).join('')}</tbody></table></div>` : '<div class="empty">No tasks yet. Start with <a href="#assign">Assign a new task</a>.</div>'}`)}
  </div>`;
  $('#mineOnly').onchange = e => { store.set('mineOnly', e.target.checked); route(); };
  $$('[data-pick]').forEach(b => b.addEventListener('click', () => { pickStudent = b.dataset.pick; }));
  $$('[data-del]').forEach(b => b.onclick = async () => {
    if (b.dataset.confirm !== '1') { b.dataset.confirm = '1'; b.textContent = 'Confirm delete'; b.classList.add('primary'); setTimeout(() => { if (b.isConnected) { b.dataset.confirm = ''; b.textContent = 'Delete'; b.classList.remove('primary'); } }, 4000); return; }
    b.disabled = true; try { await API.deleteAssignment(b.dataset.del); toast('Task and its submissions deleted.'); route(); } catch (e) { toast(errMsg(e)); b.disabled = false; }
  });
}

/* Teacher: assign */
let assignPrefill = null, pickStudent = null;
async function assignView(main) {
  loading(main, 'students'); await ensurePlan(); await refreshGroups();
  const users = await API.listUsers(); const studs = users.filter(u => u.role === 'student').sort((a, b) => String(a.batch).localeCompare(String(b.batch)) || String(a.roll).localeCompare(String(b.roll), undefined, {numeric: true}));
  const batches = [...new Set(studs.map(s => (s.batch || '').trim()).filter(Boolean))].sort();
  const pre = assignPrefill ? catalogItem(assignPrefill) : null; assignPrefill = null;
  const cw = currentWeek(); const wk0 = cw ? Math.min(TOTAL_WEEKS, Math.max(1, cw)) : 1;
  const dueFor = n => weekRange(n) ? addDays(weekRange(n).from, 5) : addDays(today(), 7);
  const due = dueFor(wk0);
  main.innerHTML = `<div class="wrap"><header class="vhead"><div class="eyebrow"><a href="#home">Teacher dashboard</a><span>›</span><span>New task</span></div><h1>Assign a task</h1><p class="lede">Pick a task from the syllabus or the assignment bank, adjust the instructions, and choose who receives it.</p></header>
    <form class="card stack" id="asForm" novalidate>
      <label class="f">Task from the syllabus<select id="asCat"><option value="">Custom task (write your own)</option>${['Assignments', 'Micro projects', 'Other'].map(g => `<optgroup label="${g === 'Micro projects' ? 'Micro-project labs' : g}">${TASKS.filter(t => t.g === g).map(t => `<option value="${t.id}">${esc(catalogItem(t.id).label)}</option>`).join('')}</optgroup>`).join('')}<optgroup label="Micro-project list (group work)">${MP_LIST.map(m => `<option value="mpl-${m.n}">${esc(catalogItem('mpl-' + m.n).label)}</option>`).join('')}</optgroup><optgroup label="Assignment bank">${BANK.map(b => `<option value="${b.id}">${esc(catalogItem(b.id).label)}</option>`).join('')}</optgroup></select></label>
      <label class="f"><span class="req">Title</span><input type="text" id="asTitle" maxlength="160"></label>
      <label class="f"><span class="req">Instructions for students</span><textarea id="asInst" rows="5" maxlength="5000"></textarea></label>
      <div class="stack" style="gap:6px"><span class="small" style="font-weight:600;color:var(--muted)">Course outcomes covered</span><div class="row">${Object.keys(CO).map(c => `<label class="row small" title="${esc(CO[c])}"><input type="checkbox" data-co="${c}"> ${c}</label>`).join('')}</div></div>
      <div class="grid3"><label class="f"><span class="req">Week</span><select id="asWeek">${PLAN.weeks.map((w, i) => `<option value="${i + 1}"${i + 1 === wk0 ? ' selected' : ''}>Week ${i + 1}${weekRange(i + 1) ? ' (' + esc(rangeLabel(i + 1)) + ')' : ''} · ${esc(w.title || '')}</option>`).join('')}</select></label><label class="f"><span class="req">Due date</span><input type="date" id="asDue" value="${due}"></label><label class="f"><span class="req">Maximum marks</span><input type="number" id="asMax" min="1" max="100" value="10"></label></div>
      <label class="f">Work type<select id="asGroup" style="max-width:360px"><option value="0">Individual (each student submits)</option><option value="1">Group activity (one submission per group)</option></select></label>
      <div class="stack" style="gap:8px"><span class="small" style="font-weight:600;color:var(--muted)">Assign to</span>
        <div class="row"><label class="row small"><input type="radio" name="asT" value="all" checked> All students (${studs.length})</label><label class="row small"><input type="radio" name="asT" value="batch"> One batch</label><label class="row small"><input type="radio" name="asT" value="students"> Selected students</label><label class="row small"><input type="radio" name="asT" value="groups"> Selected groups (${GROUPS.length})</label></div>
        <div id="asGrpBox" hidden class="card" style="max-height:260px;overflow:auto;padding:10px">${GROUPS.length ? GROUPS.map(g => `<label class="row small" style="padding:3px 0"><input type="checkbox" data-grp="${esc(g.id)}"> ${esc(g.name)} <span class="muted">${esc(g.batch || '')} · ${(g.members || []).length} members</span></label>`).join('') : '<span class="muted small">No groups yet. Create them under Groups and micro projects.</span>'}</div>
        <div id="asBatchBox" hidden><label class="f">Batch<input type="text" id="asBatch" list="asBatches" placeholder="e.g. CO5I-A"><datalist id="asBatches">${batches.map(b => `<option value="${esc(b)}">`).join('')}</datalist></label></div>
        <div id="asStuBox" hidden class="card" style="max-height:260px;overflow:auto;padding:10px">${studs.length ? studs.map(s => `<label class="row small" style="padding:3px 0"><input type="checkbox" data-stu="${esc(s.uid)}"> ${esc(s.roll ? s.roll + ' · ' : '')}${esc(s.name)} <span class="muted">${esc(s.batch || '')}</span></label>`).join('') : '<span class="muted small">No students have registered yet.</span>'}</div></div>
      <div class="verdict bad" id="asErr" hidden></div>
      <div class="row"><button class="btn primary" type="submit" id="asBtn">Assign task</button><a class="btn ghost" href="#home">Cancel</a></div>
    </form></div>`;
  const fill = id => { const c = catalogItem(id); if (!c) return; $('#asTitle').value = c.title; $('#asInst').value = c.task; $$('[data-co]').forEach(x => x.checked = c.co.includes(x.dataset.co)); $('#asMax').value = c.marks; $('#asGroup').value = c.group ? '1' : '0'; };
  $('#asCat').onchange = e => fill(e.target.value);
  if (pre) { $('#asCat').value = pre.id; fill(pre.id); }
  $$('[name=asT]').forEach(r => r.onchange = () => { const v = $('[name=asT]:checked').value; $('#asBatchBox').hidden = v !== 'batch'; $('#asStuBox').hidden = v !== 'students'; $('#asGrpBox').hidden = v !== 'groups'; if (v === 'groups') $('#asGroup').value = '1'; });
  $('#asWeek').onchange = () => { $('#asDue').value = dueFor(+$('#asWeek').value); };
  $('#asForm').addEventListener('submit', async e => {
    e.preventDefault(); const err = $('#asErr'); err.hidden = true; const fail = m => { err.textContent = m; err.hidden = false; };
    const title = $('#asTitle').value.trim(), inst = $('#asInst').value.trim(), dueV = $('#asDue').value, max = +$('#asMax').value, co = $$('[data-co]').filter(x => x.checked).map(x => x.dataset.co), tt = $('[name=asT]:checked').value;
    if (!title || !inst) return fail('Enter a title and instructions.');
    if (!dueV) return fail('Choose a due date.');
    if (!(max >= 1 && max <= 100)) return fail('Maximum marks must be between 1 and 100.');
    if (!co.length) return fail('Tick at least one course outcome.');
    const target = {type: tt};
    if (tt === 'batch') { target.batch = $('#asBatch').value.trim(); if (!target.batch) return fail('Enter the batch name.'); }
    if (tt === 'students') { target.studentIds = $$('[data-stu]').filter(x => x.checked).map(x => x.dataset.stu); if (!target.studentIds.length) return fail('Select at least one student.'); }
    if (tt === 'groups') { target.groupIds = $$('[data-grp]').filter(x => x.checked).map(x => x.dataset.grp); if (!target.groupIds.length) return fail('Select at least one group.'); if ($('#asGroup').value !== '1') return fail('Tasks sent to groups must be group activities. Change Work type to Group activity.'); }
    const b = $('#asBtn'); b.disabled = true; b.textContent = 'Assigning…';
    try { await API.createAssignment({taskId: $('#asCat').value || 'custom', title, instructions: inst, co, week: +$('#asWeek').value, due: dueV, maxMarks: max, group: $('#asGroup').value === '1', target, createdBy: ME.uid, createdByName: ME.name || ME.email, createdAt: Date.now()}); toast('Task assigned.'); location.hash = '#home'; }
    catch (er) { fail(errMsg(er)); b.disabled = false; b.textContent = 'Assign task'; }
  });
}

/* Teacher: review one assignment */
async function reviewView(main, id) {
  loading(main, 'submissions'); await ensurePlan(); await refreshGroups();
  const [as, subs, users] = await Promise.all([API.listAssignments(), API.listSubmissions({assignmentId: id}), API.listUsers()]);
  const a = as.find(x => x.id === id); if (!a) { main.innerHTML = `<div class="wrap"><div class="empty">This task no longer exists. <a href="#home">Back to the dashboard</a></div></div>`; return; }
  const G = !!a.group; const key = s => G ? s.groupId : s.studentId;
  /* rows are students for individual work, groups for group work */
  const studs = G ? GROUPS.filter(g => groupTargeted(a, g)).map(g => ({uid: g.id, roll: '', name: g.name, batch: g.batch, members: (g.memberInfo || []).map(m => (m.roll ? m.roll + ' ' : '') + m.name).join(', ')}))
    : users.filter(u => u.role === 'student' && targets(a, u));
  const sm = Object.fromEntries(subs.filter(s => key(s)).map(s => [key(s), s]));
  for (const s of subs) if (key(s) && !studs.some(u => u.uid === key(s))) studs.push(G ? {uid: s.groupId, roll: '', name: s.groupName, batch: s.batch, members: ''} : {uid: s.studentId, name: s.studentName, roll: s.roll, batch: s.batch});
  if (!G) studs.sort((x, y) => String(x.batch).localeCompare(String(y.batch)) || String(x.roll).localeCompare(String(y.roll), undefined, {numeric: true}));
  let sel = pickStudent && sm[pickStudent] ? pickStudent : null; pickStudent = null;
  const render = () => {
    const s = sel && sm[sel];
    main.innerHTML = `<div class="wrap"><header class="vhead"><div class="eyebrow"><a href="#home">Teacher dashboard</a><span>›</span>${coChips(a.co)}${a.group ? '<span class="chip">Group activity</span>' : ''}</div><h1>${esc(a.title)}</h1><p class="task">${esc(a.instructions)}</p>
      <div class="row small muted"><span>${esc(targetLabel(a))}</span>${weekOfAssignment(a) ? `<span>· Week ${weekOfAssignment(a)}</span>` : ''}<span>· Due ${esc(fmtDate(a.due))}</span><span>· Max ${esc(String(a.maxMarks))} marks</span><span>· ${subs.filter(x => key(x) && x.status !== 'returned').length}/${studs.length} ${G ? 'groups' : 'students'} submitted</span></div>
      <div class="row"><button class="btn" id="rvCsv">Export marks (CSV)</button>${catalogItem(a.taskId)?.link ? `<a class="btn ghost" href="#${esc(catalogItem(a.taskId).link)}">Open the lab for this task</a>` : ''}</div></header>
      ${G ? '<p class="small muted">Group activity: one submission per group. Marks you give apply to every member of the group.</p>' : ''}
      <div class="tw"><table class="t"><thead><tr><th>${G ? 'Group' : 'Roll'}</th><th>${G ? 'Members' : 'Student'}</th><th>Batch</th><th>Status</th><th>Submitted</th><th class="num">Marks</th><th></th></tr></thead><tbody>${studs.map(u => { const x = sm[u.uid], st = subState(a, x); return `<tr class="${sel === u.uid ? 'sel' : ''}">${G ? `<td><b>${esc(u.name || '')}</b></td><td class="small">${esc(u.members || '')}</td>` : `<td class="mono">${esc(u.roll || '')}</td><td>${esc(u.name || '')}</td>`}<td>${esc(u.batch || '')}</td><td><span class="chip ${st.chip}">${esc(st.k === 'graded' ? 'Graded' : st.label)}</span></td><td class="small">${esc(x ? fmtTime(x.submittedAt) : '—')}</td><td class="num">${x?.status === 'graded' ? esc(String(x.marks)) : ''}</td><td>${x ? `<button class="btn sm${sel === u.uid ? ' primary' : ''}" data-open="${esc(u.uid)}">${x.status === 'submitted' ? 'Review' : 'Open'}</button>` : ''}</td></tr>`; }).join('') || `<tr><td colspan="7" class="muted">No ${G ? 'groups' : 'students'} match this task yet.${G ? ' Create groups under <a href="#groups">Groups and micro projects</a>.' : ''}</td></tr>`}</tbody></table></div>
      ${s ? sec('Submission', G ? esc('Group: ' + (s.groupName || '')) : esc((s.roll ? s.roll + ' · ' : '') + s.studentName), `<div class="card stack">
        <div class="small muted">Submitted ${esc(fmtTime(s.submittedAt))}${G && s.submittedByName ? ' by ' + esc(s.submittedByName) : ''}${s.batch ? ' · ' + esc(s.batch) : ''}</div>
        ${s.answer ? `<div class="answer">${esc(s.answer)}</div>` : '<div class="muted small">No written answer.</div>'}
        ${s.link ? (safeUrl(s.link) ? `<div class="small">Link: <a href="${esc(safeUrl(s.link))}" target="_blank" rel="noopener noreferrer">${esc(short(s.link, 80))}</a></div>` : `<div class="small">Link (not https, not opened): <span class="mono">${esc(s.link)}</span></div>`) : ''}
        ${s.members ? `<div class="small"><b>Group members:</b> ${esc(s.members)}</div>` : ''}
        <div class="ailog"><b>AI usage log:</b> ${s.aiLog ? esc(s.aiLog) : '<i>Not filled in.</i>'}</div>
        <div class="grid3"><label class="f">Marks out of ${esc(String(a.maxMarks))}<input type="number" id="gMarks" min="0" max="${esc(String(a.maxMarks))}" step="0.5" value="${s.status === 'graded' ? esc(String(s.marks)) : ''}"></label></div>
        <label class="f">Feedback to the student<textarea id="gFb" rows="3">${esc(s.feedback || '')}</textarea></label>
        <div class="verdict bad" id="gErr" hidden></div>
        <div class="row"><button class="btn primary" id="gSave">Save marks</button><button class="btn" id="gRet">Return for revision</button>${s.status === 'graded' ? `<span class="small muted">Graded ${esc(fmtTime(s.gradedAt))}${s.gradedByName ? ' by ' + esc(s.gradedByName) : ''}</span>` : ''}</div></div>`) : ''}
    </div>`;
    $$('[data-open]').forEach(b => b.onclick = () => { sel = b.dataset.open; render(); $('#gMarks')?.scrollIntoView({behavior: 'smooth', block: 'center'}); });
    $('#rvCsv').onclick = () => csvDownload(('marks-' + a.title).replace(/[^\w-]+/g, '-').slice(0, 60) + '.csv', [[G ? 'Group' : 'Roll', G ? 'Members' : 'Name', 'Batch', 'Status', 'Submitted', 'Marks', 'Max marks', 'Feedback'], ...studs.map(u => { const x = sm[u.uid]; return [G ? u.name : u.roll, G ? u.members : u.name, u.batch, subState(a, x).label, x ? fmtTime(x.submittedAt) : '', x?.status === 'graded' ? x.marks : '', a.maxMarks, x?.feedback || '']; })]);
    if (!s) return;
    const err = $('#gErr'); const fail = m => { err.textContent = m; err.hidden = false; };
    $('#gSave').onclick = async () => {
      const m = $('#gMarks').value; const n = +m;
      if (m === '' || !(n >= 0 && n <= a.maxMarks)) return fail(`Enter marks between 0 and ${a.maxMarks}.`);
      const patch = {marks: n, feedback: $('#gFb').value.trim(), status: 'graded', gradedAt: Date.now(), gradedBy: ME.uid, gradedByName: ME.name || ME.email};
      try { await API.gradeSubmission(s.id, patch); Object.assign(s, patch); toast('Marks saved.'); const next = studs.find(u => sm[u.uid]?.status === 'submitted'); sel = next ? next.uid : sel; render(); } catch (e) { fail(errMsg(e)); }
    };
    $('#gRet').onclick = async () => {
      const fb = $('#gFb').value.trim(); if (!fb) return fail('Write feedback that tells the student what to change.');
      const patch = {status: 'returned', feedback: fb, marks: null, gradedAt: Date.now(), gradedBy: ME.uid, gradedByName: ME.name || ME.email};
      try { await API.gradeSubmission(s.id, patch); Object.assign(s, patch); toast('Returned to the student.'); render(); } catch (e) { fail(errMsg(e)); }
    };
  };
  render();
}

/* Teacher: students and marks, CO coverage */
async function studentsView(main) {
  loading(main, 'students'); await ensurePlan(); await refreshGroups();
  const [as, subs, users] = await Promise.all([API.listAssignments(), API.listSubmissions(), API.listUsers()]);
  const studs = users.filter(u => u.role === 'student').sort(byRoll);
  const batches = [...new Set(studs.map(s => (s.batch || '').trim()).filter(Boolean))].sort(); const fb = store.get('batchFilter', '');
  const shown = fb ? studs.filter(s => (s.batch || '').trim() === fb) : studs;
  /* a student's submission for a task: own for individual work, the group's for group work */
  const subFor = (a, u) => { if (!a.group) return subs.find(s => s.assignmentId === a.id && s.studentId === u.uid); const g = myGroup(u); return g ? subs.find(s => s.id === a.id + '_' + g.id) : null; };
  const rows = shown.map(u => { const g0 = myGroup(u); const mine = as.filter(a => a.group ? (g0 && groupTargeted(a, g0)) : targets(a, u)); const pairs = mine.map(a => [a, subFor(a, u)]); const gr = pairs.filter(([, s]) => s?.status === 'graded'); const cov = new Set(mine.flatMap(a => a.co || []));
    return {u, g: g0, mine, pairs, done: pairs.filter(([, s]) => s && s.status !== 'returned').length, got: gr.reduce((n, [, s]) => n + (+s.marks || 0), 0), max: gr.reduce((n, [a]) => n + (+a.maxMarks || 0), 0), cov, miss: Object.keys(CO).filter(c => !cov.has(c))}; });
  main.innerHTML = `<div class="wrap"><header class="vhead"><div class="eyebrow"><a href="#home">Teacher dashboard</a><span>›</span><span>Students</span></div><h1>Students and report cards</h1><p class="lede">Continuous assessment record for SLA, including group work. Download a PDF report card for one student or for the whole batch shown. The CO columns show which outcomes each student's tasks cover.</p>
    <div class="row"><label class="f" style="flex-direction:row;align-items:center;gap:8px">Batch<select id="stBatch"><option value="">All batches</option>${batches.map(b => `<option${b === fb ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select></label><button class="btn primary" id="stPdf" ${rows.length ? '' : 'disabled'}>Report cards for ${fb ? 'batch ' + esc(fb) : 'all shown'} (PDF, ${rows.length})</button><button class="btn" id="stCsv">Export marks register (CSV)</button></div></header>
    ${rows.length ? `<div class="tw"><table class="t"><thead><tr><th>Roll</th><th>Name</th><th>Batch</th><th>Group</th><th class="num">Tasks</th><th class="num">Submitted</th><th class="num">Marks</th>${Object.keys(CO).map(c => `<th class="c">${c}</th>`).join('')}<th>Gap</th><th></th></tr></thead><tbody>${rows.map(r => `<tr><td class="mono">${esc(r.u.roll || '')}</td><td>${esc(r.u.name || '')}<br><span class="small muted">${esc(r.u.email || '')}</span></td><td>${esc(r.u.batch || '')}</td><td class="small">${r.g ? `<a href="#group-${esc(r.g.id)}">${esc(r.g.name)}</a>` : '<span class="muted">—</span>'}</td><td class="num">${r.mine.length}</td><td class="num">${r.done}</td><td class="num">${r.max ? r.got + '/' + r.max : '—'}</td>${Object.keys(CO).map(c => `<td class="c">${r.cov.has(c) ? '<span class="dot done"></span>' : ''}</td>`).join('')}<td>${r.miss.length ? `<span class="chip bad">Missing ${r.miss.join(', ')}</span>` : '<span class="chip ok">All COs</span>'}</td><td><button class="btn sm" data-card="${esc(r.u.uid)}">Report card</button></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">No students have registered yet. Share the app link with your class; they register themselves.</div>'}
  </div>`;
  $('#stBatch').onchange = e => { store.set('batchFilter', e.target.value); route(); };
  $('#stPdf').onclick = () => reportCards('student', rows.map(r => r.u));
  $$('[data-card]').forEach(b => b.onclick = () => reportCards('student', [rows.find(r => r.u.uid === b.dataset.card).u]));
  $('#stCsv').onclick = () => csvDownload('nis-sla-marks-register.csv', [['Roll', 'Name', 'Email', 'Batch', 'Group', ...as.map(a => (a.group ? '[Group] ' : '') + a.title + ' (/' + a.maxMarks + ')'), 'Total', 'Out of', 'Missing COs'],
    ...rows.map(r => [r.u.roll, r.u.name, r.u.email, r.u.batch, r.g?.name || '', ...as.map(a => { if (!r.mine.includes(a)) return 'NA'; const s = subFor(a, r.u); return s ? (s.status === 'graded' ? s.marks : s.status) : 'not submitted'; }), r.got, r.max, r.miss.join(' ')])]);
}

/* Admin: users and roles */
async function usersView(main) {
  loading(main, 'users');
  const [all, removed, subs] = await Promise.all([API.listUsers(), API.listRemoved().catch(() => []), API.listSubmissions().catch(() => [])]);
  const users = all.sort((a, b) => ROLES.indexOf(b.role) - ROLES.indexOf(a.role) || String(a.batch).localeCompare(String(b.batch)) || String(a.roll).localeCompare(String(b.roll), undefined, {numeric: true}) || String(a.name).localeCompare(String(b.name)));
  const batches = [...new Set(users.map(u => (u.batch || '').trim()).filter(Boolean))].sort();
  const f = store.get('usersFilter', {role: '', batch: ''});
  const shown = users.filter(u => (!f.role || u.role === f.role) && (!f.batch || (u.batch || '').trim() === f.batch));
  const subCount = uid => subs.filter(s => s.studentId === uid).length;
  const sel = new Set();
  main.innerHTML = `<div class="wrap"><header class="vhead"><div class="eyebrow"><span>Administration</span>${roleChip('admin')}</div><h1>Users and roles</h1><p class="lede">Everyone registers as a student. Give teachers the <b>teacher</b> role here, and remove accounts that should no longer use the app, such as students who have left or a batch that has finished the course.</p></header>
    <div class="row"><label class="f" style="flex-direction:row;align-items:center;gap:8px">Role<select id="ufRole"><option value="">All roles</option>${ROLES.map(r => `<option${r === f.role ? ' selected' : ''}>${r}</option>`).join('')}</select></label>
      <label class="f" style="flex-direction:row;align-items:center;gap:8px">Batch<select id="ufBatch"><option value="">All batches</option>${batches.map(b => `<option${b === f.batch ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select></label>
      <span class="spacer" style="flex:1"></span><button class="btn" id="uRemoveSel" disabled>Remove selected</button></div>
    <div id="uConfirm" hidden></div>
    <div class="tw"><table class="t"><thead><tr><th><input type="checkbox" id="uAll" aria-label="Select all shown users"></th><th>Name</th><th>Email</th><th>Roll</th><th>Batch</th><th class="num">Submissions</th><th>Role</th><th></th></tr></thead><tbody>${shown.map(u => { const me = u.uid === ME.uid; return `<tr><td>${me ? '' : `<input type="checkbox" data-sel="${esc(u.uid)}" aria-label="Select ${esc(u.name || u.email || '')}">`}</td><td>${esc(u.name || '')}</td><td class="small">${esc(u.email || '')}</td><td class="mono">${esc(u.roll || '')}</td><td>${esc(u.batch || '')}</td><td class="num">${subCount(u.uid) || ''}</td><td>${me ? roleChip(u.role) + ' <span class="small muted">(you)</span>' : `<select data-role="${esc(u.uid)}" aria-label="Role for ${esc(u.name || '')}">${ROLES.map(r => `<option${r === u.role ? ' selected' : ''}>${r}</option>`).join('')}</select>`}</td><td>${me ? '' : `<button class="btn sm ghost" data-remove="${esc(u.uid)}">Remove</button>`}</td></tr>`; }).join('') || '<tr><td colspan="8" class="muted">No users match this filter.</td></tr>'}</tbody></table></div>
    ${sec('Removed', 'Removed accounts', removed.length ? `<p class="small muted">These people are blocked from the app. Their profile, submissions and marks were deleted. ${API.mode === 'firebase' ? 'Their sign-in login still exists in Firebase; to delete it completely (and free the email address), open Firebase console → Authentication → Users and delete it there.' : ''}</p>
      <div class="tw"><table class="t"><thead><tr><th>Name</th><th>Email</th><th>Roll</th><th>Batch</th><th>Removed</th><th></th></tr></thead><tbody>${removed.map(r => `<tr><td>${esc(r.name || '')}</td><td class="small">${esc(r.email || '')}</td><td class="mono">${esc(r.roll || '')}</td><td>${esc(r.batch || '')}</td><td class="small">${esc(fmtTime(r.removedAt))}</td><td><button class="btn sm" data-restore="${esc(r.uid)}">Allow back</button></td></tr>`).join('')}</tbody></table></div>`
      : '<div class="empty">No removed accounts.</div>')}</div>`;
  const setF = (k, v) => { f[k] = v; store.set('usersFilter', f); route(); };
  $('#ufRole').onchange = e => setF('role', e.target.value); $('#ufBatch').onchange = e => setF('batch', e.target.value);
  const syncSel = () => { const b = $('#uRemoveSel'); b.disabled = !sel.size; b.textContent = sel.size ? `Remove selected (${sel.size})` : 'Remove selected'; };
  $$('[data-sel]').forEach(c => c.onchange = () => { c.checked ? sel.add(c.dataset.sel) : sel.delete(c.dataset.sel); syncSel(); });
  $('#uAll').onchange = e => { $$('[data-sel]').forEach(c => { c.checked = e.target.checked; c.checked ? sel.add(c.dataset.sel) : sel.delete(c.dataset.sel); }); syncSel(); };
  const confirmRemove = uids => {
    const list = users.filter(u => uids.includes(u.uid)); const n = list.length, ns = list.reduce((k, u) => k + subCount(u.uid), 0);
    const box = $('#uConfirm'); box.hidden = false;
    box.innerHTML = `<div class="feedback ret"><b>Remove ${n === 1 ? esc(list[0].name || list[0].email) : n + ' accounts'}?</b>
      <span>${n === 1 ? '' : esc(list.slice(0, 6).map(u => u.name || u.email).join(', ')) + (n > 6 ? ' and ' + (n - 6) + ' more. ' : '. ')}This deletes ${n === 1 ? 'their' : 'their'} profile${n === 1 ? '' : 's'} and ${ns} submission${ns === 1 ? '' : 's'} with marks, and blocks ${n === 1 ? 'the account' : 'these accounts'} from the app. Submissions and marks cannot be recovered, so export the marks register first if you need it.</span>
      <div class="row"><button class="btn primary" id="uDoRemove">Remove permanently</button><button class="btn" id="uCancel">Cancel</button><span class="small muted" id="uProg"></span></div></div>`;
    box.scrollIntoView({behavior: 'smooth', block: 'center'});
    $('#uCancel').onclick = () => { box.hidden = true; };
    $('#uDoRemove').onclick = async () => {
      const b = $('#uDoRemove'); b.disabled = true; $('#uCancel').disabled = true; let ok = 0;
      for (const u of list) { $('#uProg').textContent = `Removing ${ok + 1} of ${n}…`; try { await API.removeUser(u.uid, ME.uid, u); ok++; } catch (e) { toast(errMsg(e)); break; } }
      toast(ok === n ? (n === 1 ? 'Account removed.' : n + ' accounts removed.') : `Removed ${ok} of ${n}. The rest were not removed.`); route();
    };
  };
  $('#uRemoveSel').onclick = () => confirmRemove([...sel]);
  $$('[data-remove]').forEach(b => b.onclick = () => confirmRemove([b.dataset.remove]));
  $$('[data-restore]').forEach(b => b.onclick = async () => { b.disabled = true; try { await API.restoreUser(b.dataset.restore); toast(API.mode === 'firebase' ? 'Allowed back. They will set up their profile again at their next sign-in.' : 'Account restored as a student.'); route(); } catch (e) { toast(errMsg(e)); b.disabled = false; } });
  $$('[data-role]').forEach(s => s.onchange = async () => { s.disabled = true; try { await API.updateUser(s.dataset.role, {role: s.value}); toast('Role updated to ' + s.value + '.'); } catch (e) { toast(errMsg(e)); route(); } s.disabled = false; });
}

/* Profile */
async function profileView(main) {
  main.innerHTML = `<div class="wrap"><header class="vhead"><div class="eyebrow"><span>Account</span>${roleChip(ME.role)}</div><h1>My profile</h1><p class="lede">${esc(ME.email || '')}</p></header>
    <form class="card stack" id="pfEdit" novalidate><label class="f">Full name<input type="text" id="peName" value="${esc(ME.name || '')}"></label>
    <div class="grid2"><label class="f">Roll number<input type="text" id="peRoll" value="${esc(ME.roll || '')}"></label><label class="f">Class / batch<input type="text" id="peBatch" value="${esc(ME.batch || '')}"></label></div>
    <div class="row"><button class="btn primary" type="submit">Save</button><button class="btn" type="button" data-signout>Sign out</button></div></form></div>`;
  $('#pfEdit').addEventListener('submit', async e => { e.preventDefault(); const p = {name: $('#peName').value.trim(), roll: $('#peRoll').value.trim(), batch: $('#peBatch').value.trim()}; if (!p.name) return toast('Enter your name.'); try { await API.updateUser(ME.uid, p); Object.assign(ME, p); paintUser(); toast('Profile saved.'); } catch (er) { toast(errMsg(er)); } });
}

/* ---------- navigation ---------- */
function renderNav() {
  const cur = (location.hash || '#home').slice(1);
  const link = (id, label, numTxt = '', tickable = false) => `<a class="navlink${cur === id || (id === 'home' && /^work-/.test(cur)) || (id === 'home' && /^review-/.test(cur)) || (id === 'groups' && /^group-/.test(cur)) || (id === 'weeks' && cur === 'plan-edit') ? ' active' : ''}" href="#${id}">${tickable ? `<span class="tick${isDone(id) ? ' on' : ''}">${isDone(id) ? '✓' : ''}</span>` : ''}<span>${esc(label)}</span>${numTxt ? `<span class="num">${numTxt}</span>` : ''}</a>`;
  const grp = g => TASKS.filter(t => t.g === g).map(t => link(t.id, t.nav, t.kind === 'Assignment' ? 'A' + t.num : t.kind === 'Micro project' ? 'MP' + t.num : '', true)).join('');
  const staff = isStaff(ME);
  $('#side').innerHTML = `
    <div class="navgroup"><div class="lbl">${staff ? 'Teaching' : 'My work'}</div>${staff ? link('home', 'Dashboard') + link('weeks', 'Weekly plan (15 weeks)') + link('assign', 'Assign a task') + link('groups', 'Groups and micro projects') + link('students', 'Students and report cards') + (ME.role === 'admin' ? link('users', 'Users and roles') : '') : link('home', 'My tasks') + link('weeks', 'Weekly plan (15 weeks)') + link('mygroup', 'My group')}${link('mplist', 'Micro-project list')}${link('profile', 'My profile')}</div>
    <div class="navgroup"><div class="lbl">Learning library</div>${link('library', 'Course overview')}</div>
    <div class="navgroup"><div class="lbl">Assignments</div>${grp('Assignments')}</div>
    <div class="navgroup"><div class="lbl">Assignment bank</div>${link('bank', 'More practice, all COs', BANK.filter(b => isDone(b.id)).length + '/' + BANK.length)}</div>
    <div class="navgroup"><div class="lbl">Micro projects</div>${grp('Micro projects')}</div>
    <div class="navgroup"><div class="lbl">Other</div>${grp('Other')}</div>`;
}
function closeMenu() { $('#side').classList.remove('open'); $('#scrim').classList.remove('open'); $('#menuBtn').setAttribute('aria-expanded', 'false'); }
$('#menuBtn').onclick = () => { const o = !$('#side').classList.contains('open'); $('#side').classList.toggle('open', o); $('#scrim').classList.toggle('open', o); $('#menuBtn').setAttribute('aria-expanded', String(o)); };
$('#scrim').onclick = closeMenu;

/* panel on a learning page: student's assignment status, or teacher's assign button */
async function taskPanel(main, taskId) {
  const hd = main.querySelector('.vhead'); if (!hd) return;
  const box = document.createElement('div'); hd.after(box);
  if (isStaff(ME)) { box.className = 'panel-assign'; box.innerHTML = `<span>Want your students to do this task?</span><button class="btn primary sm" id="tpAssign">Assign this task</button>`; $('#tpAssign').onclick = () => { assignPrefill = taskId; location.hash = '#assign'; }; return; }
  try {
    const as = await API.listAssignments();
    const mine = as.filter(a => (a.taskId === taskId || catalogItem(a.taskId)?.link === taskId) && targets(a, ME)); if (!mine.length || !box.isConnected) { box.remove(); return; }
    const subs = await mySubMap(mine); if (!box.isConnected) return;
    box.className = 'stack';
    box.innerHTML = mine.map(a => { const s = subs[a.id], st = subState(a, s); return `<div class="panel-assign"><span><b>Assigned to you</b> by ${esc(a.createdByName || 'your teacher')} · due ${esc(fmtDate(a.due))} · <span class="chip ${st.chip}">${esc(st.label)}</span></span><a class="btn primary sm" href="#work-${esc(a.id)}">${s ? 'Open my submission' : 'Submit this task'}</a></div>`; }).join('');
  } catch { box.remove(); }
}

/* ---------- router ---------- */
let currentCtx = 'Course overview';
VIEWS.library = VIEWS.home;
async function route() {
  if (!ME || ME.incomplete) return;
  const id = (location.hash || '#home').slice(1); const main = $('#view');
  const sameView = main.dataset.view === id, sy = window.scrollY; main.dataset.view = id;
  renderNav(); closeMenu();
  const staffOnly = ['assign', 'students'].includes(id) || id.startsWith('review-');
  try {
    if (!groupsLoaded) await refreshGroups();
    if (await courseRoute(main, id)) { /* handled by course.js */ }
    else if (staffOnly && !isStaff(ME)) { main.innerHTML = `<div class="wrap"><div class="empty">This page is for teachers. <a href="#home">Go to my tasks</a></div></div>`; }
    else if (id === 'users' && ME.role !== 'admin') { main.innerHTML = `<div class="wrap"><div class="empty">Only the admin can manage roles.</div></div>`; }
    else if (id === 'home') { currentCtx = isStaff(ME) ? 'Teacher dashboard' : 'Student task list'; await (isStaff(ME) ? teacherHome(main) : studentHome(main)); }
    else if (id === 'assign') { currentCtx = 'Assigning a task'; await assignView(main); }
    else if (id === 'students') { currentCtx = 'Student marks register'; await studentsView(main); }
    else if (id === 'users') { await usersView(main); }
    else if (id === 'profile') { await profileView(main); }
    else if (id.startsWith('work-')) { await workView(main, id.slice(5)); const a = main.querySelector('h1'); currentCtx = 'Working on the assigned task: ' + (a ? a.textContent : ''); }
    else if (id.startsWith('review-')) { currentCtx = 'Reviewing submissions'; await reviewView(main, id.slice(7)); }
    else {
      const v = VIEWS[id] || VIEWS.library; const t = TASKS.find(x => x.id === id);
      main.innerHTML = v.html(t);
      currentCtx = t ? `${t.kind}${t.num ? ' ' + t.num : ''}: ${t.title}. Task: ${t.task}` : v.ctx || 'Course overview';
      try { v.init && v.init(t); } catch (e) { console.error(e); }
      if (t) taskPanel(main, t.id);
    }
  } catch (e) { console.error(e); failed(main, e); }
  $('#tutorCtx').textContent = 'Context: ' + short(currentCtx, 90);
  if (sameView) window.scrollTo(0, sy); else window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
document.addEventListener('click', e => {
  const d = e.target.closest('[data-done]'); if (d) { toggleDone(d.dataset.done); const on = isDone(d.dataset.done); d.classList.toggle('ok', on); d.textContent = on ? 'Completed ✓' : 'Mark as completed'; return; }
  const c = e.target.closest('[data-copy]'); if (c) { copyText(c.dataset.copy, c); return; }
  const a = e.target.closest('[data-ask]'); if (a) { openTutor(a.dataset.ask, false); return; }
  if (e.target.closest('[data-tutor-open]')) { openTutor('', false); return; }
  if (e.target.closest('[data-signout]')) { history.replaceState(null, '', location.pathname + location.search); $('#view').innerHTML = ''; $('#view').dataset.view = ''; $('#tutor').hidden = true; API.signOut(); return; }
});

/* ---------- auth screens ---------- */
const show = which => { $('#bootScreen').hidden = which !== 'boot'; $('#authScreen').hidden = which !== 'auth'; $('#appScreen').hidden = which !== 'app'; };
function authTab(t) {
  $$('[data-authtab]').forEach(b => b.classList.toggle('on', b.dataset.authtab === t));
  $('#signinForm').hidden = t !== 'in'; $('#signupForm').hidden = t !== 'up'; $('#profileForm').hidden = t !== 'profile';
  $('.tabs').hidden = t === 'profile'; $('#authErr').hidden = true; $('#authOk').hidden = true;
}
const authErr = e => { const el = $('#authErr'); el.textContent = errMsg(e); el.hidden = false; $('#authOk').hidden = true; };
$$('[data-authtab]').forEach(b => b.onclick = () => authTab(b.dataset.authtab));
$('#signinForm').addEventListener('submit', async e => {
  e.preventDefault(); const email = $('#inEmail').value.trim(), pw = $('#inPw').value; if (!email || !pw) return authErr({message: 'Enter your email and password.'});
  const b = $('#inBtn'); b.disabled = true; b.textContent = 'Signing in…';
  try { await API.signIn(email, pw); } catch (er) { authErr(er); } finally { b.disabled = false; b.textContent = 'Sign in'; }
});
$('#signupForm').addEventListener('submit', async e => {
  e.preventDefault(); const data = {name: $('#upName').value.trim(), email: $('#upEmail').value.trim(), password: $('#upPw').value, roll: $('#upRoll').value.trim(), batch: $('#upBatch').value.trim()};
  if (!data.name) return authErr({message: 'Enter your full name.'}); if (!data.email) return authErr({code: 'auth/invalid-email'}); if (data.password.length < 6) return authErr({code: 'auth/weak-password'});
  const b = $('#upBtn'); b.disabled = true; b.textContent = 'Creating account…';
  try { await API.signUp(data); } catch (er) { authErr(er); } finally { b.disabled = false; b.textContent = 'Create account'; }
});
$('#profileForm').addEventListener('submit', async e => {
  e.preventDefault(); const name = $('#pfName').value.trim(); if (!name) return authErr({message: 'Enter your full name.'});
  try { await API.completeProfile({name, roll: $('#pfRoll').value.trim(), batch: $('#pfBatch').value.trim()}); } catch (er) { authErr(er); }
});
$('#forgotBtn').onclick = async () => {
  const email = $('#inEmail').value.trim(); if (!email) return authErr({message: 'Type your email above first, then choose Forgot password.'});
  try { await API.resetPassword(email); const ok = $('#authOk'); ok.textContent = 'If an account exists for ' + email + ', a reset link has been sent. Check your inbox and spam folder.'; ok.hidden = false; $('#authErr').hidden = true; } catch (er) { authErr(er); }
};
function paintUser() { $('#who').innerHTML = `<span class="nm">${esc(ME.name || ME.email)}</span>${roleChip(ME.role)}`; }

let removedNotice = false;
function onUser(u) {
  ME = u; groupsLoaded = false; GROUPS = []; PLAN = null;
  if (u && u.removed) { ME = null; removedNotice = true; API.signOut(); return; }
  if (!u) { show('auth'); authTab('in'); if (removedNotice) { removedNotice = false; authErr({code: 'app/removed'}); } return; }
  if (u.incomplete) { show('auth'); authTab('profile'); return; }
  show('app'); paintUser(); route();
}

/* ---------- boot ---------- */
(async () => {
  if (CFG.institute) { $('#instName').textContent = CFG.institute + ' · Network & Information Security'; $('#topSub').textContent = CFG.institute + ' · NIS (SLA)'; }
  if (!window.claude) document.body.classList.add('no-ai');
  try { await API.init(); }
  catch (e) { console.error(e); $('#bootScreen').innerHTML = `<div class="verdict bad" style="max-width:480px">Could not start: ${esc(errMsg(e))} Check the settings in firebase-config.js.</div>`; return; }
  if (API.mode === 'demo') {
    $('#demoBanner').hidden = false; $('#demoStrip').hidden = false;
    $('#demoAccounts').innerHTML = [['admin@demo.nis', 'Admin'], ['teacher@demo.nis', 'Teacher'], ['aarav@demo.nis', 'Student 1'], ['sneha@demo.nis', 'Student 2']].map(([e, l]) => `<button class="btn sm" type="button" data-demo="${e}">${l}</button>`).join('');
    $$('[data-demo]').forEach(b => b.onclick = () => { authTab('in'); $('#inEmail').value = b.dataset.demo; $('#inPw').value = 'demo1234'; $('#signinForm').requestSubmit(); });
  }
  API.onAuth(onUser);
})();
