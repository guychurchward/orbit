import { fetchJobs, extractSkills } from '../../api.js';
import { geocode, haversineMi } from '../../lib/geo.js';
import { PRESETS, calcMatch, matchColor, matchClass, normalise, inferFromTitle, parseCSV } from '../../lib/skills.js';

function loadProfile() {
  try { return JSON.parse(localStorage.getItem('orbit_profile') || '{}'); } catch { return {}; }
}

// ── State ─────────────────────────────────────────────────────────────────────
let map, homeMarker, radiusCircle, jobMarkers = [];
let homeLat = null, homeLng = null;
let mySkills = [], allJobs = [], selectedJobId = null;
let liParsed = { skills: [], positions: [] }, reviewItems = [];

const TRANSPORT_MODES = {
  car:   { label:'Car',   icon:'🚗', baseMph:25, tod:{ earlyam:1.25,rush:0.60,midday:1.10,pmrush:0.72 }, usesTOD:true,  note:'Door-to-door est.' },
  bus:   { label:'Bus',   icon:'🚌', baseMph:12, tod:{ earlyam:1.10,rush:0.80,midday:1.05,pmrush:0.82 }, usesTOD:true,  note:'Inc. wait & stops' },
  train: { label:'Train', icon:'🚆', baseMph:35, tod:{ earlyam:1.0, rush:1.0, midday:1.0, pmrush:1.0  }, usesTOD:false, note:'Fixed schedule speed' },
  walk:  { label:'Walk',  icon:'🚶', baseMph:3.1,tod:{ earlyam:1.0, rush:1.0, midday:1.0, pmrush:1.0  }, usesTOD:false, note:'~20 min/mile' },
  cycle: { label:'Cycle', icon:'🚴', baseMph:10, tod:{ earlyam:1.0, rush:0.95,midday:1.0, pmrush:0.95 }, usesTOD:false, note:'Urban cycling avg' },
};
let currentTransport = 'car', currentTOD = 'rush', showRemote = false;
let selectedPerks = [];
let leaveTime = '07:30', homeByTime = '18:30';

const ALL_PERKS = [
  { key:'lunch',     label:'🍱 Free lunch' },
  { key:'ev',        label:'⚡ EV charging' },
  { key:'gym',       label:'🏋️ Gym/wellness' },
  { key:'remote',    label:'🏠 Remote days' },
  { key:'equity',    label:'📈 Equity' },
  { key:'health',    label:'💊 Health+dental' },
  { key:'parental',  label:'👶 Parental leave' },
  { key:'learning',  label:'📚 Learning budget' },
  { key:'reloc',     label:'🚚 Relocation' },
  { key:'commuter',  label:'🚇 Commuter benefit' },
  { key:'pets',      label:'🐾 Pet-friendly' },
  { key:'flexhours', label:'⏰ Flex hours' },
];

function getSpeed() {
  const mode = TRANSPORT_MODES[currentTransport];
  return mode.baseMph * (mode.tod[currentTOD] || 1);
}

// ── Mount ─────────────────────────────────────────────────────────────────────
export function mount(container, headerSlot) {
  container.innerHTML = `
    <div class="c-panel">
      <div class="controls">
        <div>
          <div class="ctrl-label">Transport mode</div>
          <div class="transport-grid" id="transportGrid">
            <div class="transport-btn active" data-mode="car"><span class="tb-icon">🚗</span><span class="tb-label">Car</span></div>
            <div class="transport-btn" data-mode="bus"><span class="tb-icon">🚌</span><span class="tb-label">Bus</span></div>
            <div class="transport-btn" data-mode="train"><span class="tb-icon">🚆</span><span class="tb-label">Train</span></div>
            <div class="transport-btn" data-mode="walk"><span class="tb-icon">🚶</span><span class="tb-label">Walk</span></div>
            <div class="transport-btn" data-mode="cycle"><span class="tb-icon">🚴</span><span class="tb-label">Cycle</span></div>
          </div>
          <div class="transport-info"><span id="transportSpeed">~25 mph avg</span><span id="transportNote" style="color:var(--dim)">Door-to-door est.</span></div>
        </div>
        <div>
          <div class="ctrl-label">My daily window <span style="font-weight:400;text-transform:none;color:var(--dim)">(caring, pickup, etc.)</span></div>
          <div class="window-row">
            <div class="window-field">
              <label class="window-lbl">🚪 Leave</label>
              <input type="time" id="leaveTimeInput" class="time-input" value="07:30"/>
            </div>
            <div class="window-arrow">→</div>
            <div class="window-field">
              <label class="window-lbl">🏠 Home by</label>
              <input type="time" id="homeByInput" class="time-input" value="18:30"/>
            </div>
          </div>
          <div class="window-summary" id="windowSummary"></div>
        </div>
        <div id="todWrap">
          <div class="ctrl-label">Departure time <span style="font-weight:400;text-transform:none;color:var(--dim)">(affects traffic)</span></div>
          <div class="tod-row">
            <div class="tod-btn" data-tod="earlyam"><span class="ti">🌅</span><span class="tl">Early AM</span><span class="ts" id="tod-earlyam-speed"></span></div>
            <div class="tod-btn active" data-tod="rush"><span class="ti">🚦</span><span class="tl">Rush Hr</span><span class="ts" id="tod-rush-speed"></span></div>
            <div class="tod-btn" data-tod="midday"><span class="ti">☀️</span><span class="tl">Midday</span><span class="ts" id="tod-midday-speed"></span></div>
            <div class="tod-btn" data-tod="pmrush"><span class="ti">🌆</span><span class="tl">PM Rush</span><span class="ts" id="tod-pmrush-speed"></span></div>
          </div>
        </div>
        <div>
          <div class="ctrl-label">Max commute time</div>
          <div class="slider-row">
            <input id="timeSlider" type="range" min="5" max="120" value="45" step="5"/>
            <div class="slider-val" id="timeVal">45 min</div>
          </div>
          <div style="margin-top:7px"><div class="radius-pill">📍 Radius: <strong id="radiusMi">—</strong></div></div>
        </div>
        <div>
          <div class="ctrl-label">Live jobs</div>
          <button id="fetchJobsBtn" style="width:100%;background:linear-gradient(135deg,rgba(45,212,191,.15),rgba(59,130,246,.15));border:1px solid rgba(45,212,191,.35);color:var(--teal);border-radius:8px;padding:8px 12px;font-family:'Syne',sans-serif;font-weight:800;font-size:12px;cursor:pointer;transition:all .2s;text-align:left;display:flex;align-items:center;gap:7px">
            <span>🗺️</span> Load US tech jobs
          </button>
          <div class="fetch-status" id="fetchStatus"></div>
          <div style="margin-top:8px">
            <button id="remoteToggle" class="remote-toggle" data-on="false">🌐 Include remote jobs</button>
          </div>
        </div>
        <div>
          <div class="ctrl-label">Perks I care about</div>
          <div class="perk-grid" id="perkGrid"></div>
        </div>
        <div>
          <div class="ctrl-label">Your skills</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px">
            <label class="resume-upload-btn" for="resumeFileInput" style="justify-content:center;text-align:center">
              📄 Resume
              <input id="resumeFileInput" type="file" accept=".pdf,.doc,.docx,.txt" style="display:none"/>
            </label>
            <button id="linkedInBtn" class="resume-upload-btn" style="justify-content:center;background:rgba(10,102,194,.15);border-color:rgba(10,102,194,.4);color:#5ba4cf">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
              LinkedIn
            </button>
          </div>
          <div class="resume-status" id="resumeStatus"></div>
          <div class="skill-input-row">
            <input id="skillInput" type="text" placeholder="Type a skill, press Enter…"/>
            <button class="add-skill-btn" id="addSkillBtn">Add</button>
          </div>
          <div class="skill-pills" id="mySkillPills"></div>
          <div style="margin-top:7px">
            <div class="ctrl-label" style="margin-bottom:3px">Quick-add</div>
            <div class="preset-pills" id="presetPills"></div>
          </div>
        </div>
      </div>
      <div class="list-header">
        <div><span class="list-count" id="jobCount">0</span> <span class="list-sub">in radius</span></div>
        <div class="list-sub" id="coCount"></div>
      </div>
      <div class="job-list" id="jobList">
        <div class="empty-state"><div class="ei">🗺️</div>
          <p>Enter your ZIP and click "Load US tech jobs" to see roles on the map. Add skills to rank matches.</p>
        </div>
      </div>
    </div>
    <div id="candidateMap">
      <!-- Job detail drawer -->
      <div class="jdrawer" id="jdrawer">
        <div class="jd-head">
          <div>
            <div class="jd-title" id="jd-title"></div>
            <div class="jd-co" id="jd-co"></div>
          </div>
          <button class="jd-close" id="jdCloseBtn">✕</button>
        </div>
        <div class="jd-body">
          <div class="jd-section">
            <div class="jd-salary" id="jd-salary"></div>
            <div id="jd-meta-tags" class="jd-tags"></div>
          </div>
          <div class="jd-section" id="jd-commute-sec">
            <div class="jd-slabel">Commute from your home</div>
            <div class="commute-note" id="jd-commute"></div>
          </div>
          <div class="jd-section" id="jd-skills-sec">
            <div class="jd-slabel">Required skills</div>
            <div id="jd-skills" class="jd-tags"></div>
          </div>
          <div class="jd-section" id="jd-perks-sec">
            <div class="jd-slabel">Perks &amp; benefits</div>
            <div id="jd-perks" class="jd-tags"></div>
          </div>
          <div class="jd-section" id="jd-desc-sec">
            <div class="jd-slabel">About this role</div>
            <div class="jd-text" id="jd-desc"></div>
          </div>
        </div>
        <div class="jd-foot">
          <a class="jd-apply" id="jd-apply" href="#" target="_blank" rel="noopener">Apply now →</a>
        </div>
      </div>
    </div>`;

  headerSlot.innerHTML = `
    <div class="zip-wrap">
      <input id="zipInput" class="zip-input" type="text" placeholder="ZIP · postcode · city · 'London, UK'" maxlength="80"/>
      <button id="geocodeBtn" class="hdr-btn geocode-btn">📍 Find Me</button>
    </div>
    <div id="geoStatus" class="geo-status">Enter any location above</div>
    <div class="hdr-spacer"></div>
    <div class="c-legend">
      <div class="leg-item"><div class="leg-dot" style="background:#22c55e"></div>Strong</div>
      <div class="leg-item"><div class="leg-dot" style="background:#F5A623"></div>Partial</div>
      <div class="leg-item"><div class="leg-dot" style="background:#64748b"></div>Any</div>
    </div>`;

  initMap();
  bindEvents();
  buildPresets();
  buildPerks();
  applyProfile();
  updateTransportInfo();
  updateWindowSummary();
  loadJobs();
}

export function unmount() {
  if (map) { map.remove(); map = null; }
  jobMarkers = []; homeMarker = null; radiusCircle = null;
  showRemote = false; selectedPerks = [];
}

// ── Profile auto-fill ─────────────────────────────────────────────────────────
function applyProfile() {
  const p = loadProfile();
  if (!p || !Object.keys(p).length) return;

  // Transport
  if (p.transport) {
    currentTransport = p.transport;
    document.querySelectorAll('.transport-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.mode === p.transport);
    });
    const todWrap = document.getElementById('todWrap');
    if (todWrap) todWrap.style.display = TRANSPORT_MODES[p.transport]?.usesTOD ? 'block' : 'none';
  }

  // Radius
  if (p.radius) {
    const slider = document.getElementById('timeSlider');
    // Convert saved radius (miles) back to minutes using current transport speed
    const speed = TRANSPORT_MODES[p.transport || 'car'].baseMph;
    const minutes = Math.round((p.radius / speed) * 60);
    slider.value = Math.min(120, Math.max(5, minutes));
    document.getElementById('timeVal').textContent = slider.value + ' min';
  }

  // Skills from profile
  if (p.skills?.length) {
    p.skills.forEach(s => addSkill(s));
  }

  // ZIP / location — fill input and auto-geocode
  if (p.zip) {
    const zipInput = document.getElementById('zipInput');
    if (zipInput) {
      zipInput.value = p.zip;
      // Auto-geocode after a short delay so map is ready
      setTimeout(() => doGeocode(), 300);
    }
  }
}

// ── Map init ──────────────────────────────────────────────────────────────────
function initMap() {
  map = L.map('candidateMap', { zoomControl: true }).setView([38.5, -96.0], 4);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://openstreetmap.org">OpenStreetMap</a>', maxZoom: 18,
  }).addTo(map);
}

// ── Event bindings ────────────────────────────────────────────────────────────
function bindEvents() {
  // Transport
  document.getElementById('transportGrid').addEventListener('click', e => {
    const btn = e.target.closest('.transport-btn');
    if (!btn) return;
    document.querySelectorAll('.transport-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentTransport = btn.dataset.mode;
    document.getElementById('todWrap').style.display = TRANSPORT_MODES[currentTransport].usesTOD ? 'block' : 'none';
    updateTransportInfo();
    refreshMap();
  });
  // TOD
  document.querySelector('.tod-row').addEventListener('click', e => {
    const btn = e.target.closest('.tod-btn');
    if (!btn) return;
    document.querySelectorAll('.tod-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentTOD = btn.dataset.tod;
    updateTransportInfo();
    refreshMap();
  });
  // Commute window
  document.getElementById('leaveTimeInput').addEventListener('change', e => {
    leaveTime = e.target.value;
    updateWindowSummary();
  });
  document.getElementById('homeByInput').addEventListener('change', e => {
    homeByTime = e.target.value;
    updateWindowSummary();
  });
  // Slider
  document.getElementById('timeSlider').addEventListener('input', () => { updateWindowSummary(); refreshMap(); });
  // Geocode
  document.getElementById('geocodeBtn').addEventListener('click', doGeocode);
  document.getElementById('zipInput').addEventListener('keydown', e => { if (e.key === 'Enter') doGeocode(); });
  // Skills
  document.getElementById('addSkillBtn').addEventListener('click', addSkillFromInput);
  document.getElementById('skillInput').addEventListener('keydown', e => { if (e.key === 'Enter') addSkillFromInput(); });
  // Fetch jobs
  document.getElementById('fetchJobsBtn').addEventListener('click', loadJobs);
  // Remote toggle
  document.getElementById('remoteToggle').addEventListener('click', () => {
    showRemote = !showRemote;
    const btn = document.getElementById('remoteToggle');
    btn.dataset.on = showRemote;
    btn.textContent = showRemote ? '🌐 Remote: ON' : '🌐 Include remote jobs';
    refreshMap();
  });
  // Drawer close
  document.getElementById('jdCloseBtn').addEventListener('click', closeDrawer);
  // Resume
  document.getElementById('resumeFileInput').addEventListener('change', handleResumeUpload);
  // LinkedIn
  document.getElementById('linkedInBtn').addEventListener('click', openLinkedIn);
}

// ── Transport info ────────────────────────────────────────────────────────────
function updateTransportInfo() {
  const mode = TRANSPORT_MODES[currentTransport];
  const speed = getSpeed();
  document.getElementById('transportSpeed').textContent = `~${speed.toFixed(0)} mph effective`;
  document.getElementById('transportNote').textContent = mode.note;
  if (mode.usesTOD) {
    Object.entries(mode.tod).forEach(([tod, mult]) => {
      const el = document.getElementById(`tod-${tod}-speed`);
      if (el) el.textContent = `~${Math.round(mode.baseMph * mult)} mph`;
    });
  }
}

// ── Commute window helpers ────────────────────────────────────────────────────
function parseTimeToMins(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function addMinsToTime(hhmm, mins) {
  const total = parseTimeToMins(hhmm) + mins;
  const h = Math.floor(total / 60) % 24;
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function updateWindowSummary() {
  const el = document.getElementById('windowSummary');
  if (!el) return;
  const windowMins = parseTimeToMins(homeByTime) - parseTimeToMins(leaveTime);
  if (windowMins <= 0) { el.textContent = ''; return; }
  const commuteMins = parseInt(document.getElementById('timeSlider')?.value || '45');
  const workMins = windowMins - commuteMins * 2;
  const wh = Math.floor(workMins / 60);
  const wm = workMins % 60;
  const workStr = workMins > 0
    ? `${wh > 0 ? wh + 'h ' : ''}${wm > 0 ? wm + 'm ' : ''}at work`
    : 'no time at work';
  const windowH = Math.floor(windowMins / 60);
  const windowM = windowMins % 60;
  const cls = workMins < 60 ? 'tight' : workMins < 0 ? 'none' : 'ok';
  el.className = `window-summary ws-${cls}`;
  el.innerHTML = `${windowH}h${windowM > 0 ? windowM + 'm' : ''} window · ${commuteMins * 2}m commuting · <strong>${workStr}</strong>`;
}

// ── Geocode ───────────────────────────────────────────────────────────────────
async function doGeocode() {
  const raw = document.getElementById('zipInput').value.trim();
  if (!raw) return;
  const query = raw;
  const btn = document.getElementById('geocodeBtn');
  const st = document.getElementById('geoStatus');
  btn.disabled = true;
  setGeoStatus('Locating…', 'loading');
  try {
    const result = await geocode(query);
    homeLat = result.lat; homeLng = result.lng;
    setGeoStatus('📍 ' + result.label, 'ok');
    placeHome();
    refreshMap();
    map.flyTo([homeLat, homeLng], 11, { duration: 1 });
  } catch {
    setGeoStatus('Not found — try a city name', 'err');
  } finally {
    btn.disabled = false;
  }
}

function setGeoStatus(msg, cls = '') {
  const el = document.getElementById('geoStatus');
  el.textContent = msg;
  el.className = 'geo-status ' + cls;
}

function placeHome() {
  if (homeMarker) map.removeLayer(homeMarker);
  const icon = L.divIcon({ className: '', html: '<div class="home-pin">🏠</div>', iconSize: [18, 18], iconAnchor: [9, 9] });
  homeMarker = L.marker([homeLat, homeLng], { icon, zIndexOffset: 2000 })
    .addTo(map)
    .bindTooltip('Your home', { direction: 'top', offset: [0, -11] });
}

// ── Skill extraction from description text ────────────────────────────────────
const TECH_SKILLS_RE = (() => {
  const terms = [
    'Python','JavaScript','TypeScript','Java','Go','Golang','Rust','C\\+\\+','C#',
    'Ruby','PHP','Swift','Kotlin','Scala','SQL','HTML','CSS','Bash','Shell',
    'React','Vue','Angular','Svelte','Next\\.js','Node\\.js','Express','Django',
    'Flask','FastAPI','Spring','Rails','GraphQL','REST','gRPC','Kafka',
    'AWS','GCP','Azure','Kubernetes','Docker','Terraform','Ansible','CI/CD','DevOps',
    'PostgreSQL','MySQL','MongoDB','Redis','Elasticsearch','DynamoDB','Snowflake',
    'Spark','Hadoop','Airflow','dbt','Databricks','Tableau','PowerBI',
    'PyTorch','TensorFlow','ML','Machine Learning','Deep Learning','NLP','LLM',
    'iOS','Android','React Native','Flutter','Swift',
    'Security','Cryptography','OAuth','Linux','Unix','Networking','FPGA',
    'Figma','Sketch','UX','Prototyping','Design Systems',
    'Agile','Scrum','Jira','Leadership','Product Management',
  ];
  return new RegExp('\\b(' + terms.join('|') + ')\\b', 'gi');
})();

function enrichSkills(job) {
  if (job.skills?.length) return job;
  const text = [job.title, job.description].filter(Boolean).join(' ');
  const found = new Set();
  let m;
  while ((m = TECH_SKILLS_RE.exec(text)) !== null) {
    found.add(normalise(m[1]));
  }
  TECH_SKILLS_RE.lastIndex = 0;
  // Also use title inference as fallback
  inferFromTitle(job.title || '').forEach(s => found.add(normalise(s)));
  return found.size ? { ...job, skills: [...found] } : job;
}

// ── Job loading ───────────────────────────────────────────────────────────────
async function loadJobs() {
  const btn = document.getElementById('fetchJobsBtn');
  setFetchStatus('Loading live jobs…', 'loading');
  btn.disabled = true;
  try {
    const data = await fetchJobs({ limit: 600 });
    allJobs = data.jobs.map(enrichSkills);
    const src = data.source === 'live' ? `✓ ${data.liveCount} live + ${data.staticCount} static jobs` :
      data.source === 'cached' ? `✓ ${data.total} jobs (cached)` :
      `✓ ${data.total} jobs (offline fallback)`;
    setFetchStatus(src, 'ok');
    btn.textContent = '✓ Jobs loaded — click to refresh';
    btn.style.color = 'var(--green)';
    btn.style.borderColor = 'rgba(34,197,94,.4)';
    if (!homeLat) map.flyToBounds([[24.5, -125], [49.5, -66]], { duration: 1.2, padding: [20, 20] });
    refreshMap();
  } catch (err) {
    setFetchStatus('Failed to load jobs — check server is running', 'err');
    console.error(err);
  } finally {
    btn.disabled = false;
  }
}

function setFetchStatus(msg, cls = '') {
  const el = document.getElementById('fetchStatus');
  el.textContent = msg;
  el.className = 'fetch-status ' + cls;
}

// ── Map refresh ───────────────────────────────────────────────────────────────
function refreshMap() {
  const minStr = document.getElementById('timeSlider').value;
  const min = parseInt(minStr);
  document.getElementById('timeVal').textContent = min + ' min';
  const speed = getSpeed();
  const rMi = (min / 60) * speed;
  document.getElementById('radiusMi').textContent = `${rMi.toFixed(1)} mi`;

  if (!allJobs.length) return;
  if (!homeLat) { renderAllJobsNoRadius(speed); return; }

  // Radius circle
  if (radiusCircle) map.removeLayer(radiusCircle);
  const ringColors = { car: '#2DD4BF', bus: '#F5A623', train: '#a78bfa', walk: '#22c55e', cycle: '#f59e0b' };
  radiusCircle = L.circle([homeLat, homeLng], {
    radius: rMi * 1609.34,
    color: ringColors[currentTransport],
    fillColor: ringColors[currentTransport],
    fillOpacity: 0.06,
    weight: 3, opacity: 1,
    className: 'radius-ring',
  }).addTo(map);

  map.fitBounds(radiusCircle.getBounds().pad(0.15), { maxZoom: 11, animate: true, duration: 0.8 });

  const isRemote = j => /remote/i.test(j.location || '') || /remote/i.test(j.type || '');

  const perkOk = j => !selectedPerks.length || !j.perks?.length || selectedPerks.some(pk => j.perks.includes(pk));

  const scored = allJobs
    .filter(j => (j.lat && j.lng || (showRemote && isRemote(j))) && perkOk(j))
    .map(j => {
      const effectiveSkills = (j.skills?.length) ? j.skills : inferFromTitle(j.title || '');
      return { ...j, dist: (j.lat && j.lng) ? haversineMi(homeLat, homeLng, j.lat, j.lng) : null, match: calcMatch(effectiveSkills, mySkills) };
    })
    .sort((a, b) => (b.match ?? 0) - (a.match ?? 0));

  const remoteJobs = showRemote ? scored.filter(j => isRemote(j)) : [];
  const inside = scored.filter(j => !isRemote(j) && j.dist !== null && j.dist <= rMi);
  const outside = scored.filter(j => !isRemote(j) && j.dist !== null && j.dist > rMi && (j.match === null || j.match > 0));

  document.getElementById('jobCount').textContent = inside.length + (remoteJobs.length ? ` +${remoteJobs.length} remote` : '');
  document.getElementById('coCount').textContent = [...new Set([...inside, ...remoteJobs].map(j => j.company))].length + ' companies';

  placeMarkers(inside, outside, speed);
  renderJobList(inside, outside, rMi, speed, remoteJobs);
}

function renderAllJobsNoRadius(speed) {
  jobMarkers.forEach(m => map.removeLayer(m.marker)); jobMarkers = [];
  const isRemote = j => /remote/i.test(j.location || '') || /remote/i.test(j.type || '');
  const perkOk = j => !selectedPerks.length || !j.perks?.length || selectedPerks.some(pk => j.perks.includes(pk));
  const scored = allJobs.filter(j => j.lat && j.lng && perkOk(j))
    .map(j => {
      const effectiveSkills = (j.skills?.length) ? j.skills : inferFromTitle(j.title || '');
      return { ...j, dist: 0, match: calcMatch(effectiveSkills, mySkills) };
    })
    .sort((a, b) => (b.match ?? 0) - (a.match ?? 0));
  scored.forEach(job => {
    const { marker } = makePin(job, speed);
    marker.addTo(map).bindPopup(buildPopup(job, speed), { maxWidth: 260 })
      .on('click', () => selectJob(job.id));
    jobMarkers.push({ id: job.id, marker });
  });
  const remoteJobs = showRemote ? allJobs.filter(j => !j.lat && !j.lng && isRemote(j))
    .map(j => ({ ...j, dist: null, match: calcMatch(j.skills, mySkills) })) : [];
  document.getElementById('jobCount').textContent = scored.length + (remoteJobs.length ? ` +${remoteJobs.length} remote` : '');
  document.getElementById('coCount').textContent = [...new Set([...scored, ...remoteJobs].map(j => j.company))].length + ' companies';
  document.getElementById('radiusMi').textContent = '—';
  renderJobList(scored, [], Infinity, speed, remoteJobs);
}

function placeMarkers(inside, outside, speed) {
  jobMarkers.forEach(m => map.removeLayer(m.marker)); jobMarkers = [];
  outside.forEach(job => {
    const { marker } = makePin(job, speed, true);
    marker.addTo(map).bindPopup(buildPopup(job, speed), { maxWidth: 260 }).on('click', () => selectJob(job.id));
    jobMarkers.push({ id: job.id, marker });
  });
  inside.forEach(job => {
    const { marker } = makePin(job, speed, false);
    marker.addTo(map).bindPopup(buildPopup(job, speed), { maxWidth: 260 }).on('click', () => selectJob(job.id));
    jobMarkers.push({ id: job.id, marker });
  });
}

function makePin(job, speed, dim = false) {
  const col = matchColor(job.match);
  const pct = job.match !== null ? job.match + '%' : '?';
  const bodyClass = dim ? 'pin-body pin-body-dim' : 'pin-body';
  const shadow = dim ? '' : `box-shadow:0 0 8px ${col.replace(')', ',0.5)').replace('rgb', 'rgba')}`;
  const html = `<div class="pin-wrap"><div class="${bodyClass}" style="background:${col};${shadow}"><div class="pin-inner">${pct}</div></div><div class="pin-tip" style="background:${col};${dim ? 'opacity:.3' : ''}"></div></div>`;
  const icon = L.divIcon({ className: '', html, iconSize: [30, 34], iconAnchor: [15, 34], popupAnchor: [0, -36] });
  const marker = L.marker([job.lat, job.lng], { icon, zIndexOffset: dim ? -100 : 200 });
  return { marker };
}

function buildPopup(job, speed) {
  const mode = TRANSPORT_MODES[currentTransport];
  const col = matchColor(job.match);
  const skillHtml = job.skills.length
    ? job.skills.map(s => {
        const has = mySkills.some(m => m.toLowerCase() === s.toLowerCase());
        return `<span class="pu-skill ${has ? 'has' : 'no'}">${s}${has ? ' ✓' : ' ✗'}</span>`;
      }).join('')
    : '<span style="font-size:10px;color:var(--muted)">Add skills to see match</span>';
  const distRow = job.dist > 0
    ? `<div class="pu-row">📍 <strong>${job.dist.toFixed(1)} mi</strong> · ${mode.icon} <strong>~${Math.round(job.dist / speed * 60)} min</strong></div>`
    : '';
  const applyBtn = job.url
    ? `<a href="${job.url}" target="_blank" rel="noopener" style="display:inline-block;margin-top:8px;padding:5px 12px;background:var(--teal);color:#0d1117;border-radius:6px;font-family:'Syne',sans-serif;font-weight:800;font-size:11px;text-decoration:none">Apply →</a>`
    : '';
  return `<div class="pu-title">${job.title}</div><div class="pu-co">${job.company} · <span style="color:var(--muted)">${job.location || ''}</span></div><div class="pu-row">💰 <strong>${job.salary || '—'}</strong> · ${job.type}</div>${distRow}<div class="pu-skills">${skillHtml}</div>${applyBtn}`;
}

// ── Job list ──────────────────────────────────────────────────────────────────
function renderJobList(inside, outside, rMi, speed, remoteJobs = []) {
  const el = document.getElementById('jobList');
  const hasRadius = rMi < Infinity && homeLat;
  if (!inside.length && !outside.length && !remoteJobs.length) {
    el.innerHTML = '<div class="empty-state"><div class="ei">🔭</div><p>No matching jobs.<br/>Try expanding your commute time or adding more skills.</p></div>';
    return;
  }
  el.innerHTML = '';
  if (hasRadius) {
    el.insertAdjacentHTML('beforeend', `<div class="list-section-head"><div class="sh-line"></div><span>✅ ${inside.length} within commute</span><div class="sh-line"></div></div>`);
  }
  inside.slice(0, 80).forEach(job => appendCard(el, job, speed, false));
  if (remoteJobs.length) {
    el.insertAdjacentHTML('beforeend', `<div class="list-section-head remote"><div class="sh-line"></div><span>🌐 ${remoteJobs.length} remote roles</span><div class="sh-line"></div></div>`);
    remoteJobs.slice(0, 60).forEach(job => appendCard(el, job, speed, false, true));
  }
  const outsideMatched = outside.filter(j => j.match !== null && j.match > 0).slice(0, 40);
  if (hasRadius && outsideMatched.length) {
    el.insertAdjacentHTML('beforeend', `<div class="list-section-head outside"><div class="sh-line"></div><span>📍 ${outsideMatched.length} skill matches beyond radius</span><div class="sh-line"></div></div>`);
    outsideMatched.forEach(job => appendCard(el, job, speed, true));
  }
}

function appendCard(el, job, speed, dim, isRemote = false) {
  const mode = TRANSPORT_MODES[currentTransport];
  const mc = matchClass(job.match);
  const card = document.createElement('div');
  card.className = 'job-card' + (selectedJobId === job.id ? ' sel' : '');
  card.id = 'jc-' + job.id;
  if (dim) card.style.opacity = '0.6';
  const distTag = isRemote
    ? `<span class="tag tag-remote">🌐 Remote</span>`
    : job.dist > 0
      ? `<span class="tag tag-dist">📍 ${job.dist.toFixed(1)} mi</span><span class="tag tag-time">${mode.icon} ~${Math.round(job.dist / speed * 60)} min</span>`
      : '';
  const matchedPerks = selectedPerks.length && job.perks?.length
    ? job.perks.filter(p => selectedPerks.includes(p)).map(p => {
        const pd = ALL_PERKS.find(x => x.key === p);
        return pd ? `<span class="tag tag-perk">${pd.label}</span>` : '';
      }).join('')
    : '';

  card.innerHTML = `
    <div class="jc-top">
      <div>
        <div class="jc-title">${job.title}</div>
        <div class="jc-co">${job.company} · <span style="color:var(--dim);font-size:9px">${(job.location || '').split(',')[0]}</span></div>
      </div>
      ${job.match !== null ? `<div class="match-badge ${mc}">${job.match}%</div>` : ''}
    </div>
    <div class="jc-tags">
      ${distTag}
      ${job.match !== null ? `<span class="tag ${job.match >= 67 ? 'tag-mhi' : job.match >= 34 ? 'tag-mmid' : 'tag-mlo'}">🧠 ${job.match}%</span>` : ''}
      <span class="tag tag-type">${job.type}</span>
      ${matchedPerks}
    </div>`;
  card.addEventListener('click', () => {
    selectJob(job.id);
    const jm = jobMarkers.find(m => m.id === job.id);
    if (jm) { map.panTo(jm.marker.getLatLng()); jm.marker.openPopup(); }
    if (dim) card.style.opacity = '1';
    openDrawer(job);
  });
  el.appendChild(card);
}

function selectJob(id) {
  selectedJobId = id;
  document.querySelectorAll('.job-card').forEach(c => c.classList.remove('sel'));
  document.getElementById('jc-' + id)?.classList.add('sel');
  document.getElementById('jc-' + id)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ── Perks ─────────────────────────────────────────────────────────────────────
function buildPerks() {
  const c = document.getElementById('perkGrid'); c.innerHTML = '';
  ALL_PERKS.forEach(pk => {
    const p = document.createElement('div');
    p.className = 'perk-pill'; p.textContent = pk.label;
    p.addEventListener('click', () => {
      p.classList.toggle('on');
      selectedPerks = Array.from(document.querySelectorAll('.perk-pill.on'))
        .map(el => ALL_PERKS.find(pk => pk.label === el.textContent)?.key)
        .filter(Boolean);
      refreshMap();
    });
    c.appendChild(p);
  });
}

// ── Job drawer ────────────────────────────────────────────────────────────────
function openDrawer(job) {
  const mode = TRANSPORT_MODES[currentTransport];
  document.getElementById('jd-title').textContent = job.title;
  document.getElementById('jd-co').textContent = `${job.company} · ${job.location || ''}`;
  document.getElementById('jd-salary').textContent = job.salary || '';

  // Meta tags (type, source)
  const meta = document.getElementById('jd-meta-tags');
  meta.innerHTML = `<span class="jd-tag-type">${job.type}</span>` +
    (job.source ? `<span class="jd-tag-src">${job.source}</span>` : '');

  // Commute
  const commuteSec = document.getElementById('jd-commute-sec');
  if (homeLat && job.dist > 0) {
    const mins = Math.round(job.dist / getSpeed() * 60);
    const arriveTime = addMinsToTime(leaveTime, mins);
    const departWorkTime = addMinsToTime(arriveTime, 480); // assume 8h day
    const returnTime = addMinsToTime(departWorkTime, mins);
    const windowEndMins = parseTimeToMins(homeByTime);
    const returnMins = parseTimeToMins(returnTime);
    const fits = returnMins <= windowEndMins;
    const fitsClass = fits ? 'fits-ok' : 'fits-no';
    const fitsIcon = fits ? '✓' : '✗';
    document.getElementById('jd-commute').innerHTML =
      `${mode.icon} <strong>${Math.round(job.dist)} mi</strong> · ~<strong>${mins} min</strong> by ${mode.label.toLowerCase()}
       <div class="commute-timeline">
         <span class="ct-step">🚪 Leave ${leaveTime}</span>
         <span class="ct-arrow">→</span>
         <span class="ct-step">🏢 Arrive ${arriveTime}</span>
         <span class="ct-arrow">→</span>
         <span class="ct-step">🚪 Leave work ${departWorkTime}</span>
         <span class="ct-arrow">→</span>
         <span class="ct-step ${fitsClass}">🏠 Home ${returnTime} ${fitsIcon}</span>
       </div>
       <span style="font-size:9px;opacity:.7">${mode.note} · 8h work day assumed</span>`;
    commuteSec.style.display = 'flex';
  } else {
    commuteSec.style.display = 'none';
  }

  // Skills
  const skillsSec = document.getElementById('jd-skills-sec');
  if (job.skills?.length) {
    document.getElementById('jd-skills').innerHTML = job.skills.map(s => {
      const has = mySkills.some(m => m.toLowerCase() === s.toLowerCase());
      return `<span class="jd-skill ${has ? 'has' : 'no'}">${s} ${has ? '✓' : '✗'}</span>`;
    }).join('');
    skillsSec.style.display = 'flex';
  } else { skillsSec.style.display = 'none'; }

  // Perks
  const perksSec = document.getElementById('jd-perks-sec');
  if (job.perks?.length) {
    document.getElementById('jd-perks').innerHTML = job.perks.map(k => {
      const pd = ALL_PERKS.find(x => x.key === k);
      return pd ? `<span class="jd-perk">${pd.label}</span>` : '';
    }).join('');
    perksSec.style.display = 'flex';
  } else { perksSec.style.display = 'none'; }

  // Description
  const descSec = document.getElementById('jd-desc-sec');
  if (job.description) {
    document.getElementById('jd-desc').textContent = job.description.substring(0, 800) + (job.description.length > 800 ? '…' : '');
    descSec.style.display = 'flex';
  } else { descSec.style.display = 'none'; }

  // Apply link
  const applyBtn = document.getElementById('jd-apply');
  if (job.url) { applyBtn.href = job.url; applyBtn.style.display = 'flex'; }
  else { applyBtn.style.display = 'none'; }

  document.getElementById('jdrawer').classList.add('open');
}

function closeDrawer() {
  document.getElementById('jdrawer').classList.remove('open');
}

// ── Skills ────────────────────────────────────────────────────────────────────
function buildPresets() {
  const c = document.getElementById('presetPills');
  PRESETS.forEach(s => {
    const p = document.createElement('div');
    p.className = 'preset-pill'; p.textContent = s;
    p.addEventListener('click', () => addSkill(s));
    c.appendChild(p);
  });
}

function addSkillFromInput() {
  const val = document.getElementById('skillInput').value.trim();
  if (!val) return;
  val.split(/[,;]+/).map(s => s.trim()).filter(Boolean).forEach(addSkill);
  document.getElementById('skillInput').value = '';
}

export function addSkill(name) {
  const n = normalise(name.trim());
  if (!n || mySkills.some(s => s.toLowerCase() === n.toLowerCase())) return;
  mySkills.push(n);
  renderSkillPills();
  refreshMap();
}

function removeSkill(name) {
  mySkills = mySkills.filter(s => s !== name);
  renderSkillPills();
  refreshMap();
}

function renderSkillPills() {
  const c = document.getElementById('mySkillPills'); c.innerHTML = '';
  mySkills.forEach(s => {
    const p = document.createElement('div'); p.className = 'skill-pill';
    p.innerHTML = `${s}<span class="remove">×</span>`;
    p.querySelector('.remove').addEventListener('click', () => removeSkill(s));
    c.appendChild(p);
  });
}

// ── Resume upload ─────────────────────────────────────────────────────────────
async function handleResumeUpload(e) {
  const file = e.target.files[0]; if (!file) return;
  const st = document.getElementById('resumeStatus');
  st.textContent = `Reading ${file.name}…`; st.className = 'resume-status loading';
  try {
    let text = await file.text();
    if (text.includes('<?xml') || text.includes('<w:')) {
      text = text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    }
    const { skills } = await extractSkills(text.substring(0, 4000), 'resume');
    if (!skills.length) throw new Error('No skills found');
    skills.forEach(s => addSkill(s.skill || s));
    st.textContent = `✓ ${skills.length} skills from ${file.name}`; st.className = 'resume-status ok';
  } catch (err) {
    st.textContent = 'Could not read file — try .txt'; st.className = 'resume-status err';
    console.error(err);
  }
  e.target.value = '';
}

// ── LinkedIn modal ────────────────────────────────────────────────────────────
function openLinkedIn() {
  document.getElementById('liModal').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  setupLinkedInModal();
}

function setupLinkedInModal() {
  const modal = document.getElementById('liModal');
  // Avoid double-binding
  if (modal.dataset.bound) return;
  modal.dataset.bound = '1';

  document.getElementById('liModalClose').addEventListener('click', closeLinkedIn);
  document.getElementById('liCancelBtn').addEventListener('click', closeLinkedIn);
  modal.addEventListener('click', e => { if (e.target === modal) closeLinkedIn(); });

  document.getElementById('dzSkillsInput').addEventListener('change', e => handleLiFile(e, 'skills'));
  document.getElementById('dzPositionsInput').addEventListener('change', e => handleLiFile(e, 'positions'));

  document.getElementById('reviewAllBtn').addEventListener('click', () => toggleAllReview(true));
  document.getElementById('reviewNoneBtn').addEventListener('click', () => toggleAllReview(false));

  document.getElementById('applySkillsBtn').addEventListener('click', () => {
    reviewItems.filter(i => i.on).forEach(i => addSkill(i.skill));
    const count = reviewItems.filter(i => i.on).length;
    closeLinkedIn();
    const st = document.getElementById('resumeStatus');
    st.textContent = `✓ ${count} skills from LinkedIn`; st.className = 'resume-status ok';
  });
}

function closeLinkedIn() {
  document.getElementById('liModal').classList.add('hidden');
  document.body.style.overflow = '';
}

function handleLiFile(e, type) {
  const file = e.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      const rows = parseCSV(ev.target.result);
      liParsed[type] = rows;
      document.getElementById(`dz-${type}`).classList.add('loaded');
      document.getElementById(`dz-${type}-ok`).style.display = 'block';
      processLinkedIn();
    } catch { setParseStatus('Could not read ' + file.name, 'err'); }
  };
  reader.readAsText(file);
}

function processLinkedIn() {
  const found = {};
  liParsed.skills.forEach(row => {
    const s = row['name'] || row['skill name'] || row['skill'] || Object.values(row)[0] || '';
    if (s && s.length > 1 && s.length < 60) {
      const k = s.toLowerCase();
      if (!found[k]) found[k] = { display: s, sources: [] };
      if (!found[k].sources.includes('Skills.csv')) found[k].sources.push('Skills.csv');
    }
  });
  liParsed.positions.forEach(row => {
    const title = row['title'] || row['position'] || '';
    inferFromTitle(title).forEach(s => {
      const k = s.toLowerCase();
      if (!found[k]) found[k] = { display: s, sources: [] };
      const src = 'From: ' + title.substring(0, 25);
      if (!found[k].sources.includes(src) && found[k].sources.length < 2) found[k].sources.push(src);
    });
  });
  if (!Object.keys(found).length) { setParseStatus('No skills found', 'err'); return; }
  reviewItems = Object.entries(found).map(([, v]) => ({ skill: v.display, source: v.sources.join(' · '), on: true }));
  buildReviewUI();
  setParseStatus(`Found ${reviewItems.length} skills — review below`, 'ok');
  document.getElementById('applySkillsBtn').disabled = false;
  document.getElementById('reviewSection').classList.remove('hidden');
}

function setParseStatus(msg, cls = '') {
  const el = document.getElementById('parseStatus');
  el.textContent = msg; el.className = 'parse-status ' + cls;
}

function buildReviewUI() {
  const c = document.getElementById('reviewGroups'); c.innerHTML = '';
  const fromSkills = reviewItems.filter(i => i.source.includes('Skills.csv'));
  const fromPos = reviewItems.filter(i => !i.source.includes('Skills.csv'));
  if (fromSkills.length) c.appendChild(buildReviewGroup('From Skills.csv', fromSkills));
  if (fromPos.length) c.appendChild(buildReviewGroup('Inferred from experience', fromPos));
}

function buildReviewGroup(title, items) {
  const wrap = document.createElement('div'); wrap.className = 'review-group';
  wrap.innerHTML = `<div class="rg-head">${title}</div>`;
  const pills = document.createElement('div'); pills.className = 'review-pills';
  items.forEach(item => {
    const pill = document.createElement('div');
    pill.className = 'review-pill' + (item.on ? '' : ' off');
    pill.innerHTML = `<span class="tick">${item.on ? '✓' : '○'}</span>${item.skill}`;
    pill.addEventListener('click', () => {
      item.on = !item.on;
      pill.classList.toggle('off', !item.on);
      pill.querySelector('.tick').textContent = item.on ? '✓' : '○';
    });
    pills.appendChild(pill);
  });
  wrap.appendChild(pills);
  return wrap;
}

function toggleAllReview(on) {
  reviewItems.forEach(i => i.on = on);
  buildReviewUI();
}
