// MOAS prototype. There is no server: everything is kept in this browser.

// ---------- Helpers ----------
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const has = (text, part) => String(text ?? '').toLowerCase().includes(String(part ?? '').trim().toLowerCase());
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const DAY = 86400000;

const store = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem('moas_' + key)) ?? fallback; } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem('moas_' + key, JSON.stringify(value)); return true; } catch { return false; }
  },
};

function toggleVisibility(inputId, icon) {
  const input = document.getElementById(inputId);
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  icon.classList.toggle('fa-eye', !show);
  icon.classList.toggle('fa-eye-slash', show);
}

function showAlert(id, message, type = 'danger') {
  const el = document.getElementById(id);
  if (!el) return toast(message);
  el.textContent = message;
  el.className = `alert alert-${type}`;
  el.style.display = 'block';
  clearTimeout(el.hideTimer);
  el.hideTimer = setTimeout(() => { el.style.display = 'none'; }, 5000);
}

function toast(message) {
  let el = $('#toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.setAttribute('role', 'status');
    document.body.append(el);
  }
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(el.hideTimer);
  el.hideTimer = setTimeout(() => el.classList.remove('show'), 3000);
}

function ago(ts) {
  const mins = Math.max(0, Math.floor((Date.now() - ts) / 60000));
  if (mins < 1) return 'just now';
  if (mins < 60) return `${plural(mins, 'minute')} ago`;
  if (mins < 1440) return `${plural(Math.floor(mins / 60), 'hour')} ago`;
  return `${plural(Math.floor(mins / 1440), 'day')} ago`;
}
const dateText = (ts) => new Date(ts).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
const tile = (name, size = 45) => `<div class="tile" style="width:${size}px;height:${size}px">${esc((name || '?').charAt(0).toUpperCase())}</div>`;

// ---------- Sample data ----------
const hours = (n) => Date.now() - n * 3600000;
const sampleJobs = [
  { id: 1, title: 'Software Engineer', company: 'Google', category: 'Software', location: 'Bangalore, India', type: 'Full Time', mode: 'On-site', exp: '2-4 Yrs', salary: '₹18 - 28 LPA', ts: hours(2), skills: ['Java', 'Python', 'React'] },
  { id: 2, title: 'Frontend Developer', company: 'Amazon', category: 'Software', location: 'Hyderabad, India', type: 'Full Time', mode: 'On-site', exp: '1-3 Yrs', salary: '₹12 - 20 LPA', ts: hours(4), skills: ['JavaScript', 'React', 'HTML'] },
  { id: 3, title: 'Data Analyst', company: 'Microsoft', category: 'Data', location: 'Noida, India', type: 'Full Time', mode: 'Hybrid', exp: '2-4 Yrs', salary: '₹10 - 16 LPA', ts: hours(6), skills: ['SQL', 'Excel', 'Python'] },
  { id: 4, title: 'Product Manager', company: 'Flipkart', category: 'Product', location: 'Bangalore, India', type: 'Full Time', mode: 'On-site', exp: '5+ Yrs', salary: '₹20 - 35 LPA', ts: hours(26), skills: ['Product Strategy', 'Analytics'] },
  { id: 5, title: 'UI/UX Designer', company: 'Example Studio', category: 'Design', location: 'Remote', type: 'Contract', mode: 'Remote', exp: '1-3 Yrs', salary: '₹6 - 9 LPA', ts: hours(50), skills: ['Figma', 'Wireframing'] },
  { id: 6, title: 'Machine Learning Intern', company: 'Example Labs', category: 'Data', location: 'Coimbatore, India', type: 'Internship', mode: 'Hybrid', exp: '0-1 Yrs', salary: '₹2 - 3 LPA', ts: hours(74), skills: ['Python', 'Pandas', 'Scikit-learn'] },
  { id: 7, title: 'Marketing Executive', company: 'Example Studio', category: 'Marketing', location: 'Chennai, India', type: 'Part Time', mode: 'On-site', exp: '0-2 Yrs', salary: '₹3 - 5 LPA', ts: hours(98), skills: ['Social Media', 'Content'] },
];
const companies = [
  { name: 'Google', industry: 'Internet Services', location: 'Bangalore, India', rating: 4.6 },
  { name: 'Microsoft', industry: 'Software & Services', location: 'Noida, India', rating: 4.5 },
  { name: 'Amazon', industry: 'E-commerce', location: 'Hyderabad, India', rating: 4.2 },
  { name: 'Flipkart', industry: 'E-commerce', location: 'Bangalore, India', rating: 4.1 },
  { name: 'Example Labs', industry: 'Software & Services', location: 'Coimbatore, India', rating: 4.4 },
  { name: 'Example Studio', industry: 'Design & Marketing', location: 'Chennai, India', rating: 4.0 },
];
const sampleChats = [
  { id: 1, company: 'Google', role: 'Software Engineer', jobId: 1, unread: true, messages: [
    { from: 'them', text: 'Hi, thank you for applying for the Software Engineer position. Are you available for a quick screening call this week?', ts: hours(3) },
    { from: 'me', text: 'Thank you for the update! I am available on Wednesday or Thursday after 4 PM.', ts: hours(2.5) },
    { from: 'them', text: 'Great! How about Thursday at 4:30 PM?', ts: hours(2) }] },
  { id: 2, company: 'Amazon', role: 'Frontend Developer', jobId: 2, unread: true, messages: [
    { from: 'them', text: "We'd like to schedule a quick call about the Frontend Developer role.", ts: hours(26) }] },
];

// First visit, or a visitor who still has data from the older version of this page
if (store.get('version') !== 2) {
  const posted = store.get('jobs', []).filter((j) => j.id > 1000).map((j) => ({ category: 'Other', ts: j.id, ...j }));
  store.set('jobs', [...posted, ...sampleJobs]);
  const applied = store.get('apps', []).filter((a) => a.id > 1000).map((a) => ({ id: a.id, jobId: a.jobId, status: a.status, ts: a.id }));
  store.set('apps', applied.length ? applied : [
    { id: 101, jobId: 1, status: 'Under Review', ts: Date.now() - 2 * DAY },
    { id: 102, jobId: 2, status: 'Shortlisted', ts: Date.now() - 5 * DAY },
    { id: 103, jobId: 3, status: 'Applied', ts: Date.now() - 40 * DAY },
  ]);
  store.set('alerts', [
    { id: 1, keyword: 'Developer', location: '', type: '', active: true },
    { id: 2, keyword: 'Designer', location: 'Remote', type: '', active: true },
  ]);
  store.set('resumes', []);
  store.set('chats', sampleChats);
  store.set('version', 2);
}

const jobs = store.get('jobs', []);
let apps = store.get('apps', []);
let alerts = store.get('alerts', []);
let resumes = store.get('resumes', []);
let saved = store.get('saved', []);
let following = store.get('following', []);
const chats = store.get('chats', []);
const oldName = localStorage.getItem('moas_user_name');
const profile = { name: oldName || 'User', email: '', phone: '', location: '', role: '', about: '', skills: [], ...store.get('profile', {}) };

const findJob = (id) => jobs.find((j) => j.id === Number(id));
const maxSalary = (job) => Math.max(0, ...(String(job.salary).match(/\d+(\.\d+)?/g) || []).map(Number));
const minYears = (job) => Number((String(job.exp).match(/\d+/) || [0])[0]);
const matchesAlert = (a) => jobs.filter((j) => has(`${j.title} ${j.skills.join(' ')}`, a.keyword) && has(j.location, a.location) && (!a.type || j.type === a.type));

// ---------- Resume files (IndexedDB, because files are too large for localStorage) ----------
function files(mode, run) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('moas', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('resumes');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction('resumes', mode);
      const req = run(tx.objectStore('resumes'));
      tx.oncomplete = () => { open.result.close(); resolve(req.result); };
      tx.onerror = tx.onabort = () => reject(tx.error);
    };
  });
}

// ---------- Session ----------
const page = location.pathname.split('/').pop() || 'index.html';
const authPages = ['index.html', 'register.html', 'otp.html'];
const signedIn = localStorage.getItem('moas_auth') === 'true';

function signIn(details) {
  store.set('profile', { ...profile, ...details });
  localStorage.setItem('moas_auth', 'true');
  location.href = 'home.html';
}

// ---------- Shared page parts ----------
function setupDashboard() {
  $$('.userNameDisplay').forEach((el) => { el.textContent = el.dataset.full !== undefined ? profile.name : profile.name.split(' ')[0]; });
  $$('.userInitial').forEach((el) => { el.textContent = profile.name.charAt(0).toUpperCase(); });
  $$('.sidebar-nav a').forEach((a) => a.classList.toggle('active', a.getAttribute('href') === page));
  updateBadges();

  $$('.logout-btn').forEach((b) => b.addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.removeItem('moas_auth');
    location.replace('index.html');
  }));

  const menu = $('#menuBtn');
  const setMenu = (open) => { document.body.classList.toggle('menu-open', open); menu.setAttribute('aria-expanded', open); };
  menu?.addEventListener('click', (e) => { e.stopPropagation(); setMenu(!document.body.classList.contains('menu-open')); });
  $('.main-wrapper')?.addEventListener('click', () => { if (document.body.classList.contains('menu-open')) setMenu(false); });

  $('#topSearch')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.value.trim()) location.href = 'find-jobs.html?q=' + encodeURIComponent(e.target.value.trim());
  });
}

function updateBadges() {
  const counts = { alerts: alerts.filter((a) => a.active).length, messages: chats.filter((c) => c.unread).length };
  $$('[data-badge]').forEach((el) => {
    const n = counts[el.dataset.badge];
    el.textContent = n;
    el.style.display = n ? '' : 'none';
  });
}

const steps = ['Applied', 'Under Review', 'Shortlisted', 'Interview', 'Selected'];
function openJob(id, status) {
  const job = findJob(id);
  const modal = $('#jobModal');
  if (!job || !modal) return;
  $('#modalJobTitle').textContent = job.title;
  $('#modalCompanyName').textContent = job.company;
  $('#modalJobLocation').textContent = job.location + (job.mode ? ` (${job.mode})` : '');
  $('#modalJobSalary').textContent = job.salary;
  $('#modalJobExp').textContent = job.exp;
  const text = $('#modalJobText');
  if (text) text.textContent = job.description || `${job.company} is looking for a ${job.title} (${job.type}). Main skills: ${job.skills.join(', ')}.`;
  $$('.apply-job-btn, .save-job-btn', modal).forEach((b) => { b.dataset.id = job.id; });
  $$('.tracker-step', modal).forEach((el, i) => {
    const done = i <= steps.indexOf(status);
    el.classList.toggle('active', done);
    $('.tracker-dot', el).innerHTML = done ? '<i class="fa-solid fa-check"></i>' : '';
  });
  refreshJobButtons();
  modal.style.display = 'flex';
}
const closeModals = () => $$('.modal-overlay').forEach((m) => { m.style.display = 'none'; });

function refreshJobButtons() {
  $$('.apply-job-btn').forEach((b) => {
    const done = apps.some((a) => a.jobId === Number(b.dataset.id));
    b.textContent = done ? 'Applied' : 'Apply Now';
    b.disabled = done;
  });
  $$('.save-job-btn').forEach((b) => {
    const on = saved.includes(Number(b.dataset.id));
    b.innerHTML = `<i class="fa-${on ? 'solid' : 'regular'} fa-bookmark"></i> ${on ? 'Saved' : 'Save'}`;
    b.setAttribute('aria-pressed', on);
  });
}

function setupJobActions() {
  document.body.addEventListener('click', (e) => {
    const apply = e.target.closest('.apply-job-btn');
    if (apply) {
      apps.unshift({ id: Date.now(), jobId: Number(apply.dataset.id), status: 'Applied', ts: Date.now() });
      store.set('apps', apps);
      refreshJobButtons();
      toast('Added to My Applications.');
    }
    const save = e.target.closest('.save-job-btn');
    if (save) {
      const id = Number(save.dataset.id);
      saved = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id];
      store.set('saved', saved);
      refreshJobButtons();
      toast(saved.includes(id) ? 'Job saved.' : 'Job removed from saved.');
    }
    const view = e.target.closest('.view-job-btn');
    if (view) openJob(view.dataset.id, view.dataset.status);
    if (e.target.closest('.modal-close') || e.target.classList.contains('modal-overlay')) closeModals();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModals(); });
}

const empty = (text) => `<p class="empty">${text}</p>`;
const jobRow = (job, extra = '') => `
  <div class="job-list-item">${tile(job.company, 40)}
    <div class="job-details"><h4 class="job-title">${esc(job.title)}</h4><div class="company-name">${esc(job.company)}</div></div>${extra}
  </div>`;
const viewLink = (job) => `<a class="btn-small" href="find-jobs.html?job=${job.id}">View</a>`;
const statusClass = (s) => s.toLowerCase().replace(/ /g, '-');
const statusTag = (s) => `<span class="app-status ${statusClass(s)}">${esc(s)}</span>`;
const recentApps = (n) => apps.filter((a) => findJob(a.jobId)).slice(0, n).map((a) => jobRow(findJob(a.jobId), statusTag(a.status))).join('') || empty('No applications yet.');

function profileChecks() {
  return [['Contact details', profile.email && profile.phone], ['Current role', profile.role], ['About me', profile.about], ['Skills', profile.skills.length], ['Resume', resumes.length]];
}
function profileStrength() {
  const checks = profileChecks();
  return Math.round((checks.filter(([, ok]) => ok).length / checks.length) * 100);
}
function renderStrength() {
  const box = $('#strength');
  if (!box) return;
  const pct = profileStrength();
  box.innerHTML = `<div class="strength-head"><span>Complete these to fill your profile.</span><strong>${pct}%</strong></div>
    <div class="progress-container"><div class="progress-bar" style="width:${pct}%"></div></div>
    <ul class="checks">${profileChecks().map(([label, ok]) => `<li class="${ok ? 'done' : ''}"><i class="fa-${ok ? 'solid fa-circle-check' : 'regular fa-circle'}"></i> ${label}</li>`).join('')}</ul>`;
}

// ---------- Pages ----------
const pages = {
  'index.html'() {
    $('#togglePassword').addEventListener('click', function () { toggleVisibility('password', this); });
    $('#loginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = $('#email').value.trim();
      if (!id) return;
      if ([profile.email, profile.login].includes(id)) return signIn({});
      signIn({ login: id, name: id.split('@')[0], email: id.includes('@') ? id : '', phone: '' });
    });
    $('#forgotLink').addEventListener('click', (e) => { e.preventDefault(); showAlert('loginAlert', 'This demo has no real accounts, so there is no password to reset. Any password works.', 'success'); });
  },

  'register.html'() {
    $('#registerForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if ($('#regPassword').value !== $('#confirmPassword').value) return showAlert('registerAlert', 'Passwords do not match.');
      store.set('temp_reg', { name: $('#fullName').value.trim(), email: $('#regEmail').value.trim(), phone: $('#phone').value.trim(), otp: newOtp() });
      location.href = 'otp.html';
    });
  },

  'otp.html'() {
    const reg = store.get('temp_reg', null);
    if (!reg?.otp) return location.replace('register.html');
    const showCode = () => { $('#demoOtp').textContent = reg.otp; };
    showCode();
    $('#displayPhone').textContent = `+91 ${reg.phone.slice(0, 2)}****${reg.phone.slice(6)}`;
    const inputs = $$('.otp-input');
    inputs.forEach((input, i) => {
      input.addEventListener('input', () => { if (input.value && inputs[i + 1]) inputs[i + 1].focus(); });
      input.addEventListener('keydown', (e) => { if (e.key === 'Backspace' && !input.value && i) inputs[i - 1].focus(); });
      input.addEventListener('paste', (e) => {
        const digits = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
        if (digits.length === 6) { e.preventDefault(); inputs.forEach((el, k) => { el.value = digits[k]; }); inputs[5].focus(); }
      });
    });
    $('#otpForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const entered = inputs.map((i) => i.value).join('');
      if (entered.length < 6) return showAlert('otpAlert', 'Please enter the 6-digit code.');
      if (entered !== reg.otp) return showAlert('otpAlert', 'That code is not correct.');
      localStorage.removeItem('moas_temp_reg');
      signIn({ name: reg.name, email: reg.email, phone: reg.phone });
    });
    $('#resendBtn').addEventListener('click', () => {
      reg.otp = newOtp();
      store.set('temp_reg', reg);
      showCode();
      showAlert('otpAlert', 'A new code is shown above.', 'success');
    });
  },

  'home.html'() {
    const stats = { apps: apps.length, alerts: alerts.filter((a) => a.active).length, messages: chats.filter((c) => c.unread).length, profile: profileStrength() + '%', resumes: resumes.length, saved: saved.length };
    $$('[data-stat]').forEach((el) => { el.textContent = stats[el.dataset.stat]; });
    $('#recentApps').innerHTML = recentApps(3);
    $('#recommendedJobsList').innerHTML = jobs.filter((j) => !apps.some((a) => a.jobId === j.id)).slice(0, 3).map((j) => jobRow(j, viewLink(j))).join('') || empty('You have applied to every job here.');
  },

  'find-jobs.html'() {
    const params = new URLSearchParams(location.search);
    const f = { q: $('#fText'), cat: $('#fCategory'), loc: $('#fLocation'), exp: $('#fExp'), pay: $('#fPay'), sort: $('#fSort'), saved: $('#fSaved') };
    const types = $$('input[name=jobType]');
    f.q.value = params.get('q') || '';
    f.saved.checked = params.has('saved');
    f.cat.innerHTML = '<option value="">All categories</option>' + [...new Set(jobs.map((j) => j.category))].map((c) => `<option>${esc(c)}</option>`).join('');

    const inRange = (n, range) => { if (!range) return true; const [lo, hi] = range.split('-').map(Number); return n >= lo && n < hi; };
    const render = () => {
      const chosen = types.filter((t) => t.checked).map((t) => t.value);
      const list = jobs.filter((j) => has(`${j.title} ${j.company} ${j.skills.join(' ')}`, f.q.value)
        && (!f.cat.value || j.category === f.cat.value) && has(j.location, f.loc.value)
        && (!chosen.length || chosen.includes(j.type)) && inRange(minYears(j), f.exp.value) && inRange(maxSalary(j), f.pay.value)
        && (!f.saved.checked || saved.includes(j.id)));
      list.sort((a, b) => (f.sort.value === 'salary' ? maxSalary(b) - maxSalary(a) : b.ts - a.ts));
      $('#jobCount').textContent = `${plural(list.length, 'job')} found`;
      $('#jobsList').innerHTML = list.map(jobCard).join('') || empty('No jobs match. Try clearing a filter.');
      refreshJobButtons();
    };
    $('#searchJobsForm').addEventListener('submit', (e) => { e.preventDefault(); render(); });
    [...Object.values(f), ...types].forEach((el) => el.addEventListener('input', render));
    $('#clearFilters').addEventListener('click', (e) => {
      e.preventDefault();
      [f.q, f.cat, f.loc, f.exp, f.pay].forEach((el) => { el.value = ''; });
      [f.saved, ...types].forEach((el) => { el.checked = false; });
      render();
    });
    render();
    if (params.has('job')) openJob(params.get('job'));
  },

  'post-job.html'() {
    $('#postJobForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = (id) => $('#' + id).value.trim();
      jobs.unshift({
        id: Date.now(), ts: Date.now(), title: v('pjTitle'), company: v('pjCompany'), category: v('pjCategory'), location: v('pjLocation'), type: v('pjType'), mode: v('pjMode'),
        exp: v('pjExp'), salary: v('pjSalary'), skills: v('pjSkills').split(',').map((s) => s.trim()).filter(Boolean), description: `${v('pjSummary')}\n\n${v('pjDescription')}`,
      });
      if (!store.set('jobs', jobs)) return showAlert('postJobAlert', 'Could not save: browser storage is full or blocked.');
      e.target.reset();
      showAlert('postJobAlert', 'Job posted. It is now at the top of Find Jobs in this browser.', 'success');
      scrollTo({ top: 0, behavior: 'smooth' });
    });
  },

  'my-applications.html'() {
    const text = $('#aText'), status = $('#aStatus'), time = $('#aTime');
    const all = ['Applied', 'Under Review', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];
    status.innerHTML = '<option value="">All Status</option>' + all.map((s) => `<option>${s}</option>`).join('');
    const render = () => {
      const valid = apps.filter((a) => findJob(a.jobId));
      $('#appTabs').innerHTML = ['', ...all].map((s) => `<button class="tab-btn ${s === status.value ? 'active' : ''}" data-status="${s}">${s || 'All'} (${s ? valid.filter((a) => a.status === s).length : valid.length})</button>`).join('');
      const list = valid.filter((a) => {
        const j = findJob(a.jobId);
        return has(`${j.title} ${j.company}`, text.value) && (!status.value || a.status === status.value) && (!time.value || Date.now() - a.ts < Number(time.value) * DAY);
      });
      $('#applicationsList').innerHTML = list.map((a) => {
        const j = findJob(a.jobId);
        return `<div class="job-card app-card">${tile(j.company)}
          <div class="job-card-main"><h3 class="job-title">${esc(j.title)}</h3><p class="company-name">${esc(j.company)} • ${esc(j.location)}</p></div>
          ${statusTag(a.status)}<div class="muted">Applied on<br>${dateText(a.ts)}</div>
          <div class="row-actions"><button class="btn-small view-job-btn" data-id="${j.id}" data-status="${esc(a.status)}">View</button><button class="btn-small danger" data-withdraw="${a.id}">Withdraw</button></div></div>`;
      }).join('') || empty(valid.length ? 'No applications match.' : "You haven't applied to any jobs yet.");
    };
    [text, status, time].forEach((el) => el.addEventListener('input', render));
    $('#aReset').addEventListener('click', () => { text.value = status.value = time.value = ''; render(); });
    document.body.addEventListener('click', (e) => {
      const tab = e.target.closest('[data-status].tab-btn');
      if (tab) { status.value = tab.dataset.status; render(); }
      const w = e.target.closest('[data-withdraw]');
      if (w && confirm('Withdraw this application?')) {
        apps = apps.filter((a) => a.id !== Number(w.dataset.withdraw));
        store.set('apps', apps);
        render();
      }
    });
    render();
  },

  'job-alerts.html'() {
    let tab = 'active';
    const render = () => {
      const on = alerts.filter((a) => a.active), off = alerts.filter((a) => !a.active);
      const matched = new Set(on.flatMap(matchesAlert).map((j) => j.id));
      const stats = { active: on.length, paused: off.length, matches: matched.size, total: jobs.length };
      $$('[data-stat]').forEach((el) => { el.textContent = stats[el.dataset.stat]; });
      $('#alertTabs').innerHTML = [['active', on], ['paused', off]].map(([k, l]) => `<button class="tab-btn ${k === tab ? 'active' : ''}" data-tab="${k}">${k === 'active' ? 'Active' : 'Paused'} (${l.length})</button>`).join('');
      $('#alertsList').innerHTML = (tab === 'active' ? on : off).map((a) => `
        <div class="job-card app-card"><div class="tile" style="width:45px;height:45px"><i class="fa-regular fa-bell"></i></div>
          <div class="job-card-main"><h3 class="job-title">${esc(a.keyword)}</h3><p class="company-name">${esc(a.location || 'Any location')} • ${esc(a.type || 'Any type')}</p></div>
          <a class="btn-small" href="find-jobs.html?q=${encodeURIComponent(a.keyword)}">${plural(matchesAlert(a).length, 'match').replace('matchs', 'matches')}</a>
          <label class="toggle-switch" title="${a.active ? 'Pause' : 'Turn on'}"><input type="checkbox" data-toggle="${a.id}" aria-label="Alert on" ${a.active ? 'checked' : ''}><span class="slider"></span></label>
          <button class="btn-small danger" data-delete="${a.id}">Delete</button></div>`).join('') || empty(tab === 'active' ? 'No active alerts.' : 'No paused alerts.');
      updateBadges();
    };
    const save = (message) => { store.set('alerts', alerts); render(); showAlert('alertStatus', message, 'success'); };
    $('#createAlertBtn').addEventListener('click', () => { $('#alertModal').style.display = 'flex'; $('#alKeyword').focus(); });
    $('#alertForm').addEventListener('submit', (e) => {
      e.preventDefault();
      alerts.unshift({ id: Date.now(), keyword: $('#alKeyword').value.trim(), location: $('#alLocation').value.trim(), type: $('#alType').value, active: true });
      e.target.reset();
      closeModals();
      tab = 'active';
      save('Job alert created.');
    });
    document.body.addEventListener('change', (e) => {
      const a = alerts.find((x) => x.id === Number(e.target.dataset.toggle));
      if (a) { a.active = e.target.checked; save(a.active ? 'Alert turned on.' : 'Alert paused.'); }
    });
    document.body.addEventListener('click', (e) => {
      const t = e.target.closest('[data-tab]');
      if (t) { tab = t.dataset.tab; render(); }
      const d = e.target.closest('[data-delete]');
      if (d && confirm('Delete this alert?')) { alerts = alerts.filter((a) => a.id !== Number(d.dataset.delete)); save('Alert deleted.'); }
    });
    render();
  },

  'companies.html'() {
    const text = $('#cText'), industry = $('#cIndustry'), place = $('#cLocation'), sort = $('#cSort');
    const list = [...companies];
    jobs.forEach((j) => { if (!list.some((c) => c.name === j.company)) list.push({ name: j.company, industry: 'Posted here', location: j.location, rating: 0 }); });
    const openings = (c) => jobs.filter((j) => j.company === c.name).length;
    industry.innerHTML = '<option value="">All industries</option>' + [...new Set(list.map((c) => c.industry))].map((i) => `<option>${esc(i)}</option>`).join('');
    const render = () => {
      const shown = list.filter((c) => has(c.name + ' ' + c.industry, text.value) && (!industry.value || c.industry === industry.value) && has(c.location, place.value));
      shown.sort((a, b) => (sort.value === 'rating' ? b.rating - a.rating : openings(b) - openings(a)));
      const stats = { companies: list.length, hiring: list.filter(openings).length, jobs: jobs.length, following: following.length };
      $$('[data-stat]').forEach((el) => { el.textContent = stats[el.dataset.stat]; });
      $('#companiesList').innerHTML = shown.map((c) => {
        const on = following.includes(c.name);
        return `<div class="job-card app-card">${tile(c.name)}
          <div class="job-card-main"><h3 class="job-title">${esc(c.name)}</h3><p class="company-name">${esc(c.industry)} • ${esc(c.location)}${c.rating ? ` • <i class="fa-solid fa-star"></i> ${c.rating.toFixed(1)}` : ''}</p></div>
          <div class="row-actions"><a class="btn-small" href="find-jobs.html?q=${encodeURIComponent(c.name)}">${plural(openings(c), 'job')}</a>
          <button class="btn-small ${on ? 'solid' : ''}" data-follow="${esc(c.name)}" aria-pressed="${on}">${on ? 'Following' : 'Follow'}</button></div></div>`;
      }).join('') || empty('No companies match.');
    };
    $('#companyForm').addEventListener('submit', (e) => e.preventDefault());
    [text, industry, place, sort].forEach((el) => el.addEventListener('input', render));
    $('#companiesList').addEventListener('click', (e) => {
      const name = e.target.closest('[data-follow]')?.dataset.follow;
      if (!name) return;
      following = following.includes(name) ? following.filter((x) => x !== name) : [...following, name];
      store.set('following', following);
      render();
    });
    render();
  },

  'messages.html'() {
    let current = null, onlyUnread = false;
    const last = (c) => c.messages[c.messages.length - 1];
    const renderList = () => {
      const unread = chats.filter((c) => c.unread).length;
      $('#chatTabs').innerHTML = `<button class="tab-btn ${onlyUnread ? '' : 'active'}" data-unread="0">All</button><button class="tab-btn ${onlyUnread ? 'active' : ''}" data-unread="1">Unread (${unread})</button>`;
      const shown = chats.filter((c) => has(c.company + ' ' + c.role, $('#chatSearch').value) && (!onlyUnread || c.unread || c === current)).sort((a, b) => (last(b)?.ts || b.id) - (last(a)?.ts || a.id));
      $('#chatList').innerHTML = shown.map((c) => `<button class="msg-item ${c === current ? 'active' : ''}" data-chat="${c.id}">${tile(c.company, 40)}
        <span class="msg-text"><strong>${esc(c.company)}</strong>${c.unread ? '<span class="dot" title="Unread"></span>' : ''}<small>${esc(c.role)}</small><span class="msg-last">${esc(last(c)?.text || 'No messages yet')}</span></span></button>`).join('') || empty('No conversations.');
      updateBadges();
    };
    const open = (c) => {
      current = c;
      c.unread = false;
      store.set('chats', chats);
      document.body.classList.add('chat-open');
      $('#chatHead').innerHTML = `<button class="btn-small only-phone" id="chatBack" aria-label="Back to conversations"><i class="fa-solid fa-arrow-left"></i></button>${tile(c.company, 40)}<div><h3>${esc(c.company)}</h3><p class="muted">${esc(c.role)}</p></div><a class="btn-small" href="find-jobs.html?${c.jobId ? 'job=' + c.jobId : 'q=' + encodeURIComponent(c.company)}">View job</a>`;
      $('#chatBody').innerHTML = c.messages.map((m) => `<div class="bubble-row ${m.from}"><div class="chat-bubble ${m.from === 'me' ? 'sent' : 'received'}">${esc(m.text)}</div><small class="muted">${ago(m.ts)}</small></div>`).join('') || empty('Write the first message.');
      $('#chatBody').scrollTop = $('#chatBody').scrollHeight;
      $('#chatForm').hidden = false;
      renderList();
    };
    $('#chatForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const text = $('#chatInput').value.trim();
      if (!text || !current) return;
      current.messages.push({ from: 'me', text, ts: Date.now() });
      $('#chatInput').value = '';
      open(current);
    });
    $('#chatSearch').addEventListener('input', renderList);
    $('#newChatCompany').innerHTML = companies.map((c) => `<option>${esc(c.name)}</option>`).join('');
    $('#newChatBtn').addEventListener('click', () => { $('#newChatModal').style.display = 'flex'; });
    $('#newChatForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const company = $('#newChatCompany').value;
      let c = chats.find((x) => x.company === company);
      if (!c) { c = { id: Date.now(), company, role: 'General enquiry', messages: [] }; chats.push(c); }
      closeModals();
      open(c);
      $('#chatInput').focus();
    });
    document.body.addEventListener('click', (e) => {
      const item = e.target.closest('[data-chat]');
      if (item) open(chats.find((c) => c.id === Number(item.dataset.chat)));
      const tab = e.target.closest('[data-unread]');
      if (tab) { onlyUnread = tab.dataset.unread === '1'; renderList(); }
      if (e.target.closest('#chatBack')) document.body.classList.remove('chat-open');
    });
    renderList();
  },

  'profile.html'() {
    const line = (icon, value) => (value ? `<span><i class="fa-solid ${icon}"></i> ${esc(value)}</span>` : '');
    $('#pContact').innerHTML = line('fa-briefcase', profile.role) + line('fa-location-dot', profile.location) + line('fa-envelope', profile.email) + line('fa-phone', profile.phone);
    $('#pAbout').textContent = profile.about || 'Add a short introduction in Edit Profile.';
    $('#pSkills').innerHTML = profile.skills.map((s) => `<span class="job-badge">${esc(s)}</span>`).join('') || empty('No skills added yet.');
    const main = resumes.find((r) => r.primary);
    $('#pResume').innerHTML = main ? `<strong>${esc(main.name)}</strong><br><span class="muted">Added ${dateText(main.ts)}</span>` : '<span class="muted">No resume added yet.</span>';
    const stats = { apps: apps.length, saved: saved.length, resumes: resumes.length, alerts: alerts.filter((a) => a.active).length };
    $$('[data-stat]').forEach((el) => { el.textContent = stats[el.dataset.stat]; });
    $('#recentApps').innerHTML = recentApps(4);
    $('#savedJobs').innerHTML = saved.map(findJob).filter(Boolean).slice(0, 4).map((j) => jobRow(j, viewLink(j))).join('') || empty('No saved jobs yet.');
    renderStrength();
  },

  'resume.html'() {
    const input = $('#resumeFile'), drop = $('#dropZone');
    const size = (n) => (n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
    const render = () => {
      $('#resumeCount').textContent = `My resumes (${resumes.length})`;
      $('#resumesList').innerHTML = resumes.map((r) => `
        <div class="job-card app-card bordered"><div class="tile" style="width:45px;height:45px"><i class="fa-solid ${/\.pdf$/i.test(r.name) ? 'fa-file-pdf' : 'fa-file-word'}"></i></div>
          <div class="job-card-main"><h3 class="job-title">${esc(r.name)} ${r.primary ? '<span class="app-status selected">Primary</span>' : ''}</h3><p class="company-name">Added ${dateText(r.ts)} • ${size(r.size)}</p></div>
          <div class="row-actions">${r.primary ? '' : `<button class="btn-small" data-primary="${r.id}">Set as primary</button>`}<button class="btn-small" data-download="${r.id}">Download</button><button class="btn-small danger" data-remove="${r.id}">Delete</button></div></div>`).join('') || empty('No resume yet. Add your first one below.');
      renderStrength();
    };
    const save = () => { store.set('resumes', resumes); render(); };
    const add = async (file) => {
      if (!file) return;
      if (!/\.(pdf|docx?)$/i.test(file.name)) return showAlert('resumeAlert', 'Please choose a PDF, DOC or DOCX file.');
      if (file.size > 5 * 1048576) return showAlert('resumeAlert', 'The file is larger than 5 MB.');
      const id = Date.now();
      try { await files('readwrite', (s) => s.put(file, id)); } catch { return showAlert('resumeAlert', 'Could not save the file: browser storage is full or blocked.'); }
      resumes.unshift({ id, name: file.name, size: file.size, ts: id, primary: !resumes.length });
      save();
      showAlert('resumeAlert', 'Resume added. It stays in this browser and is not uploaded anywhere.', 'success');
    };
    input.addEventListener('change', () => { add(input.files[0]); input.value = ''; });
    $('#addResumeBtn').addEventListener('click', () => input.click());
    ['dragover', 'dragleave', 'drop'].forEach((type) => drop.addEventListener(type, (e) => {
      e.preventDefault();
      drop.classList.toggle('over', type === 'dragover');
      if (type === 'drop') add(e.dataTransfer.files[0]);
    }));
    $('#resumesList').addEventListener('click', async (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const id = Number(b.dataset.primary || b.dataset.download || b.dataset.remove);
      if (b.dataset.primary) { resumes.forEach((r) => { r.primary = r.id === id; }); save(); }
      if (b.dataset.download) {
        const file = await files('readonly', (s) => s.get(id)).catch(() => null);
        if (!file) return showAlert('resumeAlert', 'This file is no longer in the browser.');
        const a = document.createElement('a');
        a.href = URL.createObjectURL(file);
        a.download = resumes.find((r) => r.id === id).name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      }
      if (b.dataset.remove && confirm('Delete this resume?')) {
        await files('readwrite', (s) => s.delete(id)).catch(() => null);
        resumes = resumes.filter((r) => r.id !== id);
        if (resumes.length && !resumes.some((r) => r.primary)) resumes[0].primary = true;
        save();
      }
    });
    render();
  },

  'settings.html'() {
    const fields = ['name', 'email', 'phone', 'location', 'role', 'about'];
    fields.forEach((k) => { $('#s_' + k).value = profile[k]; });
    $('#s_skills').value = profile.skills.join(', ');
    $('#settingsForm').addEventListener('submit', (e) => {
      e.preventDefault();
      fields.forEach((k) => { profile[k] = $('#s_' + k).value.trim(); });
      profile.skills = $('#s_skills').value.split(',').map((s) => s.trim()).filter(Boolean);
      if (!store.set('profile', profile)) return showAlert('settingsAlert', 'Could not save: browser storage is full or blocked.');
      setupNames();
      showAlert('settingsAlert', 'Changes saved in this browser.', 'success');
    });
    $('#clearData').addEventListener('click', () => {
      if (!confirm('Delete everything you added in this demo (profile, applications, messages, resumes)? This cannot be undone.')) return;
      Object.keys(localStorage).filter((k) => k.startsWith('moas_')).forEach((k) => localStorage.removeItem(k));
      const done = () => location.replace('index.html');
      const del = indexedDB.deleteDatabase('moas');
      del.onsuccess = del.onerror = del.onblocked = done;
    });
  },
};

function setupNames() {
  $$('.userNameDisplay').forEach((el) => { el.textContent = profile.name.split(' ')[0]; });
  $$('.userInitial').forEach((el) => { el.textContent = profile.name.charAt(0).toUpperCase(); });
}
const newOtp = () => String(Math.floor(100000 + Math.random() * 900000));

function jobCard(job) {
  return `<div class="job-card">${tile(job.company, 50)}
    <div class="job-card-main">
      <div class="job-card-header">
        <div><h3 class="job-title">${esc(job.title)}</h3><p class="company-name">${esc(job.company)}</p>
          <div class="job-meta"><span><i class="fa-solid fa-location-dot"></i> ${esc(job.location)}</span><span><i class="fa-solid fa-briefcase"></i> ${esc(job.exp)}</span><span><i class="fa-regular fa-clock"></i> ${esc(job.type)}</span></div></div>
        <div class="job-pay"><div class="salary">${esc(job.salary)}</div><p class="muted">Posted ${ago(job.ts)}</p></div>
      </div>
      <div class="job-tags">${job.skills.map((s) => `<span class="job-badge">${esc(s)}</span>`).join('')}</div>
      <div class="row-actions"><button class="btn-small view-job-btn" data-id="${job.id}">View Details</button><button class="btn-small solid apply-job-btn" data-id="${job.id}">Apply Now</button><button class="btn-small save-job-btn" data-id="${job.id}">Save</button></div>
    </div></div>`;
}

document.addEventListener('DOMContentLoaded', () => {
  if (authPages.includes(page)) {
    if (signedIn) return location.replace('home.html');
  } else {
    if (!signedIn) return location.replace('index.html');
    setupDashboard();
    setupJobActions();
  }
  pages[page]?.();
});
