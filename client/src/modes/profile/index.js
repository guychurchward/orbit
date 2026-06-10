import { PRESETS, normalise, inferFromTitle, parseCSV } from '../../lib/skills.js';
import { extractSkills } from '../../api.js';

const STORAGE_KEY = 'orbit_profile';

function load() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; }
}
function save(data) { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
export function getProfile() { return load(); }

let skills = [];
let liParsed = { skills: [], positions: [], education: [], certifications: [], profile: [] };
let pendingPositions = [];
let pendingSkillItems = [];

export function mount(container, headerSlot) {
  const profile = load();
  skills = profile.skills || [];

  container.innerHTML = `
    <div class="prof-wrap">
      <div class="prof-panel">

        <section class="prof-section">
          <div class="prof-section-title">👤 Personal details</div>
          <div class="avatar-area">
            <div class="avatar-circle" id="avatarCircle" title="Click to upload photo">
              ${profile.avatar ? `<img src="${profile.avatar}" alt="avatar"/>` : '👤'}
              <input type="file" id="avatarInput" accept="image/*" style="display:none"/>
            </div>
            <div class="avatar-hint">Click the circle to upload a profile photo.<br/>Stored locally — never leaves your device.</div>
          </div>
          <div class="prof-row">
            <label class="prof-label">Your name</label>
            <input id="profName" class="prof-input" type="text" placeholder="e.g. Alex Johnson" value="${esc(profile.name || '')}"/>
          </div>
          <div class="prof-row">
            <label class="prof-label">Home postcode / ZIP</label>
            <input id="profZip" class="prof-input" type="text" placeholder="e.g. 94102 or SW1A 1AA" value="${esc(profile.zip || '')}"/>
          </div>
          <div class="prof-row">
            <label class="prof-label">Current title / headline</label>
            <input id="profTitle" class="prof-input" type="text" placeholder="e.g. Senior Software Engineer" value="${esc(profile.title || '')}"/>
          </div>
        </section>

        <section class="prof-section">
          <div class="prof-section-title">🚗 Commute preferences</div>
          <div class="prof-row">
            <label class="prof-label">Preferred transport</label>
            <div class="prof-transport-grid" id="profTransport">
              ${[['🚗','Car','car'],['🚌','Bus','bus'],['🚆','Train','train'],['🚶','Walk','walk'],['🚲','Cycle','cycle']].map(([icon,label,val]) =>
                `<div class="prof-transport-btn${(profile.transport||'car')===val?' active':''}" data-val="${val}">
                  <span class="ptb-icon">${icon}</span><span class="ptb-label">${label}</span>
                </div>`).join('')}
            </div>
          </div>
          <div class="prof-row">
            <label class="prof-label">Max commute radius: <strong id="profRadiusVal">${profile.radius||30} mi</strong></label>
            <input id="profRadius" type="range" min="5" max="100" step="5" value="${profile.radius||30}" style="width:100%;margin-top:6px;accent-color:var(--blue)"/>
          </div>
        </section>

        <section class="prof-section prof-accordion" id="accImport">
          <div class="prof-acc-header" id="accImportToggle">
            <span class="prof-section-title" style="margin-bottom:0">📥 Import data</span>
            <span class="prof-acc-chevron">›</span>
          </div>
          <div class="prof-acc-body" id="accImportBody">
            <div class="prof-acc-tabs">
              <button class="prof-acc-tab active" data-tab="linkedin">LinkedIn CSV</button>
              <button class="prof-acc-tab" data-tab="resume">Resume</button>
            </div>

            <div id="tabLinkedin" class="prof-acc-tab-panel">
              <div style="font-size:10px;color:var(--muted);margin-bottom:10px;line-height:1.5">
                Go to <strong style="color:var(--text)">Me → Settings &amp; Privacy → Data Privacy → Get a copy of your data</strong> → tick all, request archive. Upload the CSV files from the zip below.
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:8px">
                <div class="prof-dz" id="profDzSkills">
                  <input type="file" accept=".csv" id="profDzSkillsInput"/>
                  <div style="font-size:16px;margin-bottom:2px">🎯</div>
                  <div style="font-size:9px;font-weight:700;color:var(--text)">Skills.csv</div>
                  <div id="profDzSkillsOk" style="display:none;font-size:9px;color:var(--green);font-weight:600;margin-top:2px">✓</div>
                </div>
                <div class="prof-dz" id="profDzPositions">
                  <input type="file" accept=".csv" id="profDzPositionsInput"/>
                  <div style="font-size:16px;margin-bottom:2px">💼</div>
                  <div style="font-size:9px;font-weight:700;color:var(--text)">Positions.csv</div>
                  <div id="profDzPositionsOk" style="display:none;font-size:9px;color:var(--green);font-weight:600;margin-top:2px">✓</div>
                </div>
                <div class="prof-dz" id="profDzEducation">
                  <input type="file" accept=".csv" id="profDzEducationInput"/>
                  <div style="font-size:16px;margin-bottom:2px">🎓</div>
                  <div style="font-size:9px;font-weight:700;color:var(--text)">Education.csv</div>
                  <div id="profDzEducationOk" style="display:none;font-size:9px;color:var(--green);font-weight:600;margin-top:2px">✓</div>
                </div>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px">
                <div class="prof-dz" id="profDzCerts">
                  <input type="file" accept=".csv" id="profDzCertsInput"/>
                  <div style="font-size:16px;margin-bottom:2px">📜</div>
                  <div style="font-size:9px;font-weight:700;color:var(--text)">Certifications.csv</div>
                  <div id="profDzCertsOk" style="display:none;font-size:9px;color:var(--green);font-weight:600;margin-top:2px">✓</div>
                </div>
                <div class="prof-dz" id="profDzProfile">
                  <input type="file" accept=".csv" id="profDzProfileInput"/>
                  <div style="font-size:16px;margin-bottom:2px">👤</div>
                  <div style="font-size:9px;font-weight:700;color:var(--text)">Profile.csv</div>
                  <div id="profDzProfileOk" style="display:none;font-size:9px;color:var(--green);font-weight:600;margin-top:2px">✓</div>
                </div>
              </div>
              <div id="profImportStatus" style="font-size:10px;color:var(--muted);margin-bottom:8px;min-height:14px"></div>
              <div id="profLiPreview" style="display:none">
                <div id="profLiPreviewContent"></div>
                <div style="display:flex;gap:6px;margin-top:10px">
                  <button id="profLiApplyBtn" class="prof-save-btn" style="font-size:12px;padding:8px 0">✓ Save to profile</button>
                  <button id="profLiCancelBtn" class="prof-clear-btn">Discard</button>
                </div>
              </div>
            </div>

            <div id="tabResume" class="prof-acc-tab-panel" style="display:none">
              <label class="prof-import-btn" for="profResumeInput" id="profResumeLabel" style="width:100%;justify-content:center">
                📄 Choose file (PDF, DOC, TXT)
                <input id="profResumeInput" type="file" accept=".pdf,.doc,.docx,.txt" style="display:none"/>
              </label>
              <div id="profResumeStatus" style="font-size:10px;color:var(--muted);margin-top:6px;min-height:14px"></div>
            </div>
          </div>
        </section>

        <section class="prof-section">
          <div class="prof-section-title">🎯 Skills</div>
          <div style="display:flex;gap:6px;margin-bottom:8px">
            <input id="profSkillInput" class="prof-input" type="text" placeholder="e.g. Python, React, SQL…" style="flex:1"/>
            <button id="profAddSkill" class="prof-add-btn">Add</button>
          </div>
          <div id="profSkillPills" class="prof-skill-pills"></div>
          <div style="margin-top:10px">
            <div class="prof-label" style="margin-bottom:6px">Quick-add</div>
            <div id="profPresets" class="prof-preset-pills"></div>
          </div>
        </section>

        <section class="prof-section">
          <div class="prof-section-title">💼 Job preferences</div>
          <div class="prof-row">
            <label class="prof-label">Job types</label>
            <div class="prof-toggle-row" id="profJobTypes">
              ${['Full-time','Part-time','Contract','Remote'].map(t =>
                `<div class="prof-toggle${(profile.jobTypes||['Full-time']).includes(t)?' active':''}" data-val="${t}">${t}</div>`).join('')}
            </div>
          </div>
          <div class="prof-row">
            <label class="prof-label">Min salary (USD / yr): <strong id="profSalVal">$${((profile.minSalary||0)/1000).toFixed(0)}k</strong></label>
            <input id="profSal" type="range" min="0" max="250000" step="5000" value="${profile.minSalary||0}" style="width:100%;margin-top:6px;accent-color:var(--blue)"/>
          </div>
        </section>

        <div style="display:flex;gap:10px;margin-top:4px">
          <button id="profSaveBtn" class="prof-save-btn">💾 Save profile</button>
          <button id="profClearBtn" class="prof-clear-btn">Clear all</button>
        </div>
        <div id="profStatus" style="margin-top:10px;font-size:11px;color:var(--green);height:16px"></div>
      </div>

      <div class="prof-preview">
        <div class="prof-preview-title">Profile summary</div>
        <div id="profSummary" class="prof-summary-content"></div>
        <div class="prof-tip" style="margin-top:16px">
          <div style="font-size:18px;margin-bottom:6px">💡</div>
          <div>Saved locally — never leaves your device. Auto-fills <strong>Find a job</strong> on next visit.</div>
        </div>
      </div>
    </div>`;

  headerSlot.innerHTML = `
    <div style="font-size:11px;color:var(--blue)">👤 My Profile</div>
    <div style="font-size:11px;color:var(--muted)">Saved locally — auto-fills job search</div>`;

  renderSkillPills();
  buildPresets();
  renderSummary();
  bindEvents();
}

export function unmount() {
  liParsed = { skills: [], positions: [], education: [], certifications: [], profile: [] };
  pendingPositions = []; pendingSkillItems = [];
}

function bindEvents() {
  // Accordion toggle
  document.getElementById('accImportToggle').addEventListener('click', () => {
    const section = document.getElementById('accImport');
    const chevron = document.querySelector('#accImportToggle .prof-acc-chevron');
    const open = section.classList.toggle('prof-acc-open');
    chevron.style.transform = open ? 'rotate(90deg)' : '';
  });

  // Tab switching
  document.querySelectorAll('.prof-acc-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.prof-acc-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const which = tab.dataset.tab;
      document.getElementById('tabLinkedin').style.display = which === 'linkedin' ? 'block' : 'none';
      document.getElementById('tabResume').style.display = which === 'resume' ? 'block' : 'none';
    });
  });

  document.getElementById('profTransport').addEventListener('click', e => {
    const btn = e.target.closest('.prof-transport-btn'); if (!btn) return;
    document.querySelectorAll('.prof-transport-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
  document.getElementById('profRadius').addEventListener('input', e => {
    document.getElementById('profRadiusVal').textContent = e.target.value + ' mi';
  });
  document.getElementById('profSal').addEventListener('input', e => {
    document.getElementById('profSalVal').textContent = '$' + (e.target.value / 1000).toFixed(0) + 'k';
  });
  document.getElementById('profJobTypes').addEventListener('click', e => {
    const btn = e.target.closest('.prof-toggle'); if (!btn) return;
    btn.classList.toggle('active');
  });

  // LinkedIn file drops
  document.getElementById('profDzSkillsInput').addEventListener('change', e => handleLiFile(e, 'skills', 'Skills'));
  document.getElementById('profDzPositionsInput').addEventListener('change', e => handleLiFile(e, 'positions', 'Positions'));
  document.getElementById('profDzEducationInput').addEventListener('change', e => handleLiFile(e, 'education', 'Education'));
  document.getElementById('profDzCertsInput').addEventListener('change', e => handleLiFile(e, 'certifications', 'Certs'));
  document.getElementById('profDzProfileInput').addEventListener('change', e => handleLiFile(e, 'profile', 'Profile'));

  document.getElementById('profLiApplyBtn').addEventListener('click', applyLinkedIn);
  document.getElementById('profLiCancelBtn').addEventListener('click', () => {
    document.getElementById('profLiPreview').style.display = 'none';
    liParsed = { skills: [], positions: [], education: [], certifications: [], profile: [] };
    pendingPositions = []; pendingSkillItems = [];
  });

  // Resume
  document.getElementById('profResumeInput').addEventListener('change', handleResumeUpload);

  // Skills
  document.getElementById('profAddSkill').addEventListener('click', () => {
    const val = document.getElementById('profSkillInput').value.trim();
    if (val) { val.split(/[,;]+/).map(s => s.trim()).filter(Boolean).forEach(addSkill); document.getElementById('profSkillInput').value = ''; }
  });
  document.getElementById('profSkillInput').addEventListener('keydown', e => { if (e.key === 'Enter') document.getElementById('profAddSkill').click(); });

  document.getElementById('avatarCircle').addEventListener('click', () => document.getElementById('avatarInput').click());
  document.getElementById('avatarInput').addEventListener('change', e => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const b64 = ev.target.result;
      const existing = load();
      save({ ...existing, avatar: b64 });
      const circle = document.getElementById('avatarCircle');
      let img = circle.querySelector('img');
      if (!img) { img = document.createElement('img'); img.alt = 'avatar'; circle.innerHTML = ''; circle.appendChild(img); }
      img.src = b64;
      renderSummary();
    };
    reader.readAsDataURL(file);
  });
  document.getElementById('profSaveBtn').addEventListener('click', saveProfile);
  document.getElementById('profClearBtn').addEventListener('click', () => {
    if (!confirm('Clear your entire profile?')) return;
    skills = [];
    localStorage.removeItem(STORAGE_KEY);
    document.getElementById('profName').value = '';
    document.getElementById('profZip').value = '';
    document.getElementById('profTitle').value = '';
    document.getElementById('profRadius').value = 30;
    document.getElementById('profRadiusVal').textContent = '30 mi';
    document.getElementById('profSal').value = 0;
    document.getElementById('profSalVal').textContent = '$0k';
    document.querySelectorAll('.prof-transport-btn').forEach((b,i) => b.classList.toggle('active', i===0));
    document.querySelectorAll('.prof-toggle').forEach(b => b.classList.remove('active'));
    renderSkillPills(); renderSummary(); flash('Profile cleared');
  });
}

// ── LinkedIn import ───────────────────────────────────────────────────────────
function handleLiFile(e, type, label) {
  const file = e.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      liParsed[type] = parseCSV(ev.target.result);
      document.getElementById(`profDz${label}`).classList.add('prof-dz-loaded');
      document.getElementById(`profDz${label}Ok`).style.display = 'block';
      processLinkedIn();
    } catch { setImportStatus('Could not read ' + file.name, 'err'); }
  };
  reader.readAsText(file);
}

function processLinkedIn() {
  // ── Parse positions ──────────────────────────────────────────────────────
  pendingPositions = liParsed.positions.map(row => {
    const company   = row['Company Name'] || row['company name'] || row['company'] || '';
    const title     = row['Title'] || row['title'] || row['position'] || '';
    const location  = row['Location'] || row['location'] || '';
    const startedOn = row['Started On'] || row['started on'] || row['start date'] || '';
    const finishedOn= row['Finished On'] || row['finished on'] || row['end date'] || '';
    const desc      = row['Description'] || row['description'] || '';
    return { company, title, location, startedOn, finishedOn, desc };
  }).filter(p => p.company || p.title);

  // ── Parse education ──────────────────────────────────────────────────────
  const education = liParsed.education.map(row => ({
    school:    row['School Name'] || row['school name'] || row['school'] || '',
    degree:    row['Degree Name'] || row['degree name'] || row['degree'] || '',
    field:     row['Field Of Study'] || row['field of study'] || '',
    startYear: row['Start Date'] || row['start year'] || '',
    endYear:   row['End Date'] || row['end year'] || row['graduation year'] || '',
    activities:row['Activities And Societies'] || '',
    notes:     row['Notes'] || '',
  })).filter(e => e.school);

  // ── Parse certifications ─────────────────────────────────────────────────
  const certifications = liParsed.certifications.map(row => ({
    name:     row['Name'] || row['name'] || row['certification name'] || '',
    authority:row['Authority'] || row['authority'] || row['issuing organization'] || '',
    startedOn:row['Started On'] || row['started on'] || '',
    finishedOn:row['Finished On'] || row['finished on'] || row['expires on'] || '',
    licenseNum:row['License Number'] || row['license number'] || '',
    url:      row['Url'] || row['url'] || '',
  })).filter(c => c.name);

  // ── Extract profile info ─────────────────────────────────────────────────
  let profileInfo = null;
  if (liParsed.profile.length) {
    const r = liParsed.profile[0];
    profileInfo = {
      firstName: r['First Name'] || r['first name'] || '',
      lastName:  r['Last Name'] || r['last name'] || '',
      headline:  r['Headline'] || r['headline'] || '',
      location:  r['Geo Location'] || r['geo location'] || r['location'] || '',
      summary:   r['Summary'] || r['summary'] || '',
    };
  }

  // ── Extract skills ───────────────────────────────────────────────────────
  const found = {};
  liParsed.skills.forEach(row => {
    const s = row['Name'] || row['name'] || row['skill name'] || row['skill'] || Object.values(row)[0] || '';
    if (s && s.length > 1 && s.length < 80) {
      const k = s.toLowerCase();
      if (!found[k]) found[k] = { display: s, source: 'Skills.csv' };
    }
  });
  // Infer extra skills from position titles
  pendingPositions.forEach(p => {
    inferFromTitle(p.title).forEach(s => {
      const k = s.toLowerCase();
      if (!found[k]) found[k] = { display: s, source: 'Inferred from: ' + p.title.substring(0, 30) };
    });
  });
  pendingSkillItems = Object.values(found).map(v => ({ ...v, on: true }));

  const total = pendingPositions.length + education.length + certifications.length + pendingSkillItems.length;
  if (!total) { setImportStatus('No data found — check the files match LinkedIn export format', 'err'); return; }

  setImportStatus(`Parsed: ${pendingPositions.length} positions · ${education.length} education · ${certifications.length} certs · ${pendingSkillItems.length} skills`, 'ok');
  buildPreviewUI(pendingPositions, education, certifications, profileInfo, pendingSkillItems);
  document.getElementById('profLiPreview').style.display = 'block';
  document.getElementById('profLiApplyBtn').disabled = false;
}

function buildPreviewUI(positions, education, certs, profileInfo, skillItems) {
  const c = document.getElementById('profLiPreviewContent'); c.innerHTML = '';

  if (profileInfo && (profileInfo.firstName || profileInfo.headline)) {
    c.insertAdjacentHTML('beforeend', `
      <div class="li-preview-section">
        <div class="li-preview-head">👤 Profile info</div>
        ${profileInfo.firstName ? `<div class="li-preview-row"><span class="li-lbl">Name</span><span>${profileInfo.firstName} ${profileInfo.lastName}</span></div>` : ''}
        ${profileInfo.headline ? `<div class="li-preview-row"><span class="li-lbl">Headline</span><span>${esc(profileInfo.headline)}</span></div>` : ''}
        ${profileInfo.location ? `<div class="li-preview-row"><span class="li-lbl">Location</span><span>${esc(profileInfo.location)}</span></div>` : ''}
        ${profileInfo.summary ? `<div class="li-preview-row" style="align-items:flex-start"><span class="li-lbl">Summary</span><span style="font-size:10px;color:var(--muted);line-height:1.5">${esc(profileInfo.summary.substring(0,200))}${profileInfo.summary.length>200?'…':''}</span></div>` : ''}
      </div>`);
  }

  if (positions.length) {
    const rows = positions.map(p => `
      <div class="li-pos-card">
        <div class="li-pos-title">${esc(p.title)}</div>
        <div class="li-pos-co">${esc(p.company)}${p.location ? ' · ' + esc(p.location) : ''}</div>
        <div class="li-pos-dates">${formatDate(p.startedOn)} – ${p.finishedOn ? formatDate(p.finishedOn) : 'Present'}</div>
        ${p.desc ? `<div class="li-pos-desc">${esc(p.desc.substring(0,180))}${p.desc.length>180?'…':''}</div>` : ''}
      </div>`).join('');
    c.insertAdjacentHTML('beforeend', `
      <div class="li-preview-section">
        <div class="li-preview-head">💼 Work history (${positions.length})</div>
        ${rows}
      </div>`);
  }

  if (education.length) {
    const rows = education.map(e => `
      <div class="li-pos-card">
        <div class="li-pos-title">${esc(e.school)}</div>
        <div class="li-pos-co">${[e.degree, e.field].filter(Boolean).map(esc).join(' · ')}</div>
        ${(e.startYear || e.endYear) ? `<div class="li-pos-dates">${e.startYear || ''}${e.endYear ? ' – ' + e.endYear : ''}</div>` : ''}
        ${e.activities ? `<div class="li-pos-desc">${esc(e.activities.substring(0,120))}</div>` : ''}
      </div>`).join('');
    c.insertAdjacentHTML('beforeend', `
      <div class="li-preview-section">
        <div class="li-preview-head">🎓 Education (${education.length})</div>
        ${rows}
      </div>`);
  }

  if (certs.length) {
    const rows = certs.map(cert => `
      <div class="li-pos-card">
        <div class="li-pos-title">${esc(cert.name)}</div>
        ${cert.authority ? `<div class="li-pos-co">${esc(cert.authority)}</div>` : ''}
        ${cert.startedOn ? `<div class="li-pos-dates">${formatDate(cert.startedOn)}${cert.finishedOn ? ' – '+formatDate(cert.finishedOn) : ''}</div>` : ''}
      </div>`).join('');
    c.insertAdjacentHTML('beforeend', `
      <div class="li-preview-section">
        <div class="li-preview-head">📜 Certifications (${certs.length})</div>
        ${rows}
      </div>`);
  }

  if (skillItems.length) {
    c.insertAdjacentHTML('beforeend', `
      <div class="li-preview-section">
        <div class="li-preview-head">🎯 Skills (${skillItems.length}) — click to deselect</div>
        <div id="liSkillPillsWrap" style="display:flex;flex-wrap:wrap;gap:5px"></div>
      </div>`);
    const wrap = document.getElementById('liSkillPillsWrap');
    skillItems.forEach(item => {
      const pill = document.createElement('div');
      pill.className = 'prof-skill-pill'; pill.style.cursor = 'pointer';
      pill.textContent = item.display;
      pill.addEventListener('click', () => {
        item.on = !item.on;
        pill.style.opacity = item.on ? '1' : '0.35';
        pill.style.textDecoration = item.on ? '' : 'line-through';
      });
      wrap.appendChild(pill);
    });
  }

  // Store education/certs for apply step
  c._education = education;
  c._certs = certs;
  c._profileInfo = profileInfo;
}

function applyLinkedIn() {
  const c = document.getElementById('profLiPreviewContent');
  const education = c._education || [];
  const certs = c._certs || [];
  const profileInfo = c._profileInfo;

  // Auto-fill name/title/location from Profile.csv if fields are empty
  if (profileInfo) {
    const nameField = document.getElementById('profName');
    if (!nameField.value && (profileInfo.firstName || profileInfo.lastName)) {
      nameField.value = [profileInfo.firstName, profileInfo.lastName].filter(Boolean).join(' ');
    }
    const titleField = document.getElementById('profTitle');
    if (!titleField.value && profileInfo.headline) titleField.value = profileInfo.headline;
    const zipField = document.getElementById('profZip');
    if (!zipField.value && profileInfo.location) zipField.value = profileInfo.location;
  }

  // Add selected skills
  pendingSkillItems.filter(i => i.on).forEach(i => addSkill(i.display));

  // Save work history + education + certs into profile immediately
  const existing = load();
  const updated = {
    ...existing,
    positions: pendingPositions,
    education,
    certifications: certs,
    linkedInImportedAt: new Date().toISOString(),
  };
  save(updated);
  renderSummary();

  const skillCount = pendingSkillItems.filter(i => i.on).length;
  setImportStatus(`✓ Saved: ${pendingPositions.length} positions, ${education.length} education, ${certs.length} certs, ${skillCount} skills`, 'ok');
  document.getElementById('profLiPreview').style.display = 'none';
  liParsed = { skills: [], positions: [], education: [], certifications: [], profile: [] };
  pendingPositions = []; pendingSkillItems = [];
  flash(`✓ LinkedIn profile imported`);
}

// ── Resume upload ─────────────────────────────────────────────────────────────
async function handleResumeUpload(e) {
  const file = e.target.files[0]; if (!file) return;
  const st = document.getElementById('profResumeStatus');
  st.textContent = `Reading ${file.name}…`; st.style.color = 'var(--muted)';
  document.getElementById('profResumeLabel').textContent = '⏳ Extracting skills…';
  try {
    let text = await file.text();
    if (text.includes('<?xml') || text.includes('<w:')) {
      text = text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    }
    const { skills: found } = await extractSkills(text.substring(0, 4000), 'resume');
    if (!found.length) throw new Error('No skills found');
    found.forEach(s => addSkill(s.skill || s));
    st.textContent = `✓ ${found.length} skills extracted from ${file.name}`; st.style.color = 'var(--green)';
  } catch {
    st.textContent = 'Could not extract skills — try a plain .txt file'; st.style.color = 'var(--red)';
  }
  document.getElementById('profResumeLabel').textContent = '📄 Choose file (PDF, DOC, TXT)';
  e.target.value = '';
}

// ── Skills ────────────────────────────────────────────────────────────────────
function addSkill(s) {
  const n = normalise(s);
  if (!n || skills.some(x => x.toLowerCase() === n.toLowerCase())) return;
  skills.push(n); renderSkillPills(); renderSummary();
}

function renderSkillPills() {
  const c = document.getElementById('profSkillPills'); c.innerHTML = '';
  skills.forEach(s => {
    const p = document.createElement('div'); p.className = 'prof-skill-pill';
    p.innerHTML = `${s}<span class="remove">×</span>`;
    p.querySelector('.remove').addEventListener('click', () => { skills = skills.filter(x => x !== s); renderSkillPills(); renderSummary(); });
    c.appendChild(p);
  });
}

function buildPresets() {
  const c = document.getElementById('profPresets');
  PRESETS.forEach(s => {
    const p = document.createElement('div'); p.className = 'prof-preset-pill'; p.textContent = s;
    p.addEventListener('click', () => addSkill(s)); c.appendChild(p);
  });
}

// ── Save ──────────────────────────────────────────────────────────────────────
function saveProfile() {
  const transport = document.querySelector('.prof-transport-btn.active')?.dataset.val || 'car';
  const jobTypes = [...document.querySelectorAll('.prof-toggle.active')].map(b => b.dataset.val);
  const existing = load();
  const data = {
    ...existing,
    name:      document.getElementById('profName').value.trim(),
    zip:       document.getElementById('profZip').value.trim(),
    title:     document.getElementById('profTitle').value.trim(),
    transport, radius: parseInt(document.getElementById('profRadius').value),
    minSalary: parseInt(document.getElementById('profSal').value),
    jobTypes, skills, savedAt: new Date().toISOString(),
  };
  save(data); renderSummary(); flash('✓ Profile saved');
}

// ── Summary panel ─────────────────────────────────────────────────────────────
function renderSummary() {
  const el = document.getElementById('profSummary');
  const p = load();
  if (!p.name && !p.zip && !skills.length && !p.positions?.length) {
    el.innerHTML = '<div style="color:var(--muted);font-size:11px;text-align:center;padding:20px 0">No profile saved yet</div>';
    return;
  }
  let html = '';
  if (p.avatar) {
    html += `<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;padding-bottom:10px;border-bottom:1px solid var(--border)">
      <div class="prof-avatar-display"><img src="${p.avatar}" alt="avatar"/></div>
      <div>${p.name ? `<div style="font-family:'Syne',sans-serif;font-weight:800;font-size:13px;color:var(--text)">${esc(p.name)}</div>` : ''}
      ${p.title ? `<div style="font-size:10px;color:var(--muted);margin-top:2px">${esc(p.title)}</div>` : ''}</div>
    </div>`;
  }
  if (p.name)  html += row('Name', esc(p.name));
  if (p.title) html += row('Title', esc(p.title));
  if (p.zip)   html += row('Location', esc(p.zip));
  if (p.transport) html += row('Transport', p.transport);
  if (p.radius)    html += row('Radius', p.radius + ' mi');
  if (p.minSalary) html += row('Min salary', '$' + (p.minSalary/1000).toFixed(0) + 'k');
  if ((p.jobTypes||[]).length) html += row('Job types', p.jobTypes.join(', '));
  if (skills.length) html += `<div class="ps-row" style="align-items:flex-start"><span class="ps-lbl">Skills</span><span class="ps-val" style="display:flex;flex-wrap:wrap;gap:3px">${skills.map(s=>`<span class="prof-skill-tag">${esc(s)}</span>`).join('')}</span></div>`;

  if ((p.positions||[]).length) {
    html += `<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border)">
      <div style="font-family:'Syne',sans-serif;font-weight:800;font-size:11px;color:var(--text);margin-bottom:10px">💼 Work history</div>
      <div class="wh-timeline">`;
    p.positions.forEach((pos, i) => {
      const isCurrent = !pos.finishedOn;
      const duration = calcDuration(pos.startedOn, pos.finishedOn);
      html += `<div class="wh-node ${isCurrent ? '' : 'past'}">
        <div class="wh-role">${esc(pos.title)}</div>
        <div class="wh-co">${esc(pos.company)}${pos.location ? ' · ' + esc(pos.location) : ''}</div>
        <div class="wh-dates">
          <span>${formatDate(pos.startedOn)} – ${isCurrent ? '<strong style="color:var(--teal)">Present</strong>' : formatDate(pos.finishedOn)}</span>
          ${duration ? `<span class="wh-dur">${duration}</span>` : ''}
        </div>
      </div>`;
    });
    html += '</div></div>';
  }

  if ((p.education||[]).length) {
    html += `<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border)">
      <div style="font-family:'Syne',sans-serif;font-weight:800;font-size:11px;color:var(--text);margin-bottom:8px">🎓 Education</div>`;
    p.education.forEach(ed => {
      html += `<div class="ps-pos">
        <div class="ps-pos-title">${esc(ed.school)}</div>
        <div class="ps-pos-co">${[ed.degree, ed.field].filter(Boolean).map(esc).join(' · ')}</div>
        ${(ed.startYear || ed.endYear) ? `<div class="ps-pos-dates">${ed.startYear||''}${ed.endYear?' – '+ed.endYear:''}</div>` : ''}
      </div>`;
    });
    html += '</div>';
  }

  if ((p.certifications||[]).length) {
    html += `<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border)">
      <div style="font-family:'Syne',sans-serif;font-weight:800;font-size:11px;color:var(--text);margin-bottom:8px">📜 Certifications</div>`;
    p.certifications.forEach(cert => {
      html += `<div class="ps-pos">
        <div class="ps-pos-title">${esc(cert.name)}</div>
        ${cert.authority ? `<div class="ps-pos-co">${esc(cert.authority)}</div>` : ''}
      </div>`;
    });
    html += '</div>';
  }

  if (p.savedAt) html += `<div style="margin-top:12px;font-size:9px;color:var(--dim)">Last saved ${new Date(p.savedAt).toLocaleDateString()}</div>`;
  el.innerHTML = html;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function row(label, value) {
  return `<div class="ps-row"><span class="ps-lbl">${label}</span><span class="ps-val">${value}</span></div>`;
}

function setImportStatus(msg, cls) {
  const el = document.getElementById('profImportStatus');
  el.textContent = msg;
  el.style.color = cls === 'ok' ? 'var(--green)' : cls === 'err' ? 'var(--red)' : 'var(--muted)';
}

function flash(msg) {
  const el = document.getElementById('profStatus');
  el.textContent = msg;
  setTimeout(() => { el.textContent = ''; }, 2500);
}

function formatDate(str) {
  if (!str) return '';
  return str.replace(/(\d{4})-(\d{2})/, (_, y, m) => {
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return (months[parseInt(m)-1] || m) + ' ' + y;
  });
}

function calcDuration(start, end) {
  if (!start) return '';
  const parseToDate = s => {
    if (!s) return new Date();
    const m1 = s.match(/(\d{4})-(\d{2})/);
    if (m1) return new Date(parseInt(m1[1]), parseInt(m1[2]) - 1);
    const m2 = s.match(/([A-Za-z]+)\s+(\d{4})/);
    if (m2) { const months = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec']; return new Date(parseInt(m2[2]), months.indexOf(m2[1].toLowerCase())); }
    return new Date();
  };
  const from = parseToDate(start);
  const to = parseToDate(end || '');
  const months = (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth());
  if (months < 1) return '';
  if (months < 12) return `${months}mo`;
  const yrs = Math.floor(months / 12);
  const rem = months % 12;
  return rem ? `${yrs}y ${rem}mo` : `${yrs}y`;
}

function esc(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
