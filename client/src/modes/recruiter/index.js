import { extractSkills } from '../../api.js';
import { scoreToColor, drawHeatspots, syncCanvas } from '../../lib/heatmap.js';
import { normalise } from '../../lib/skills.js';

// ── Talent density dataset ────────────────────────────────────────────────────
const TALENT_REGIONS = [
  { id:'sf',       name:'San Francisco', country:'USA',        region:'north-america', lat:37.77, lng:-122.4,  pool:280000, salaryUSD:155000, colIndex:98,  skills:{React:.97,JavaScript:.96,TypeScript:.95,Python:.96,AWS:.97,Docker:.92,Kubernetes:.93,ML:.97,Swift:.97,'React Native':.88,SQL:.88,Figma:.9,DevOps:.93} },
  { id:'nyc',      name:'New York City', country:'USA',        region:'north-america', lat:40.71, lng:-74.01,  pool:210000, salaryUSD:140000, colIndex:96,  skills:{React:.93,JavaScript:.94,Python:.91,SQL:.95,AWS:.9,Docker:.85,TypeScript:.88,Figma:.89,ML:.86} },
  { id:'seattle',  name:'Seattle',       country:'USA',        region:'north-america', lat:47.6,  lng:-122.33, pool:140000, salaryUSD:148000, colIndex:88,  skills:{React:.92,JavaScript:.93,Python:.94,AWS:.97,Docker:.91,Kubernetes:.9,ML:.95,TypeScript:.91,SQL:.88} },
  { id:'austin',   name:'Austin',        country:'USA',        region:'north-america', lat:30.27, lng:-97.74,  pool:95000,  salaryUSD:125000, colIndex:68,  skills:{React:.91,JavaScript:.92,Python:.88,AWS:.88,Docker:.84,TypeScript:.86,SQL:.85} },
  { id:'toronto',  name:'Toronto',       country:'Canada',     region:'north-america', lat:43.65, lng:-79.38,  pool:110000, salaryUSD:105000, colIndex:70,  skills:{React:.9,JavaScript:.91,Python:.89,AWS:.87,SQL:.88,TypeScript:.85,ML:.85} },
  { id:'london',   name:'London',        country:'UK',         region:'europe',        lat:51.5,  lng:-0.12,   pool:200000, salaryUSD:120000, colIndex:90,  skills:{React:.93,JavaScript:.94,Python:.9,AWS:.88,SQL:.9,TypeScript:.88,Figma:.88,Docker:.84} },
  { id:'berlin',   name:'Berlin',        country:'Germany',    region:'europe',        lat:52.52, lng:13.4,    pool:95000,  salaryUSD:90000,  colIndex:72,  skills:{React:.89,JavaScript:.9,Python:.87,Docker:.9,Kubernetes:.88,AWS:.83,TypeScript:.86,ML:.84} },
  { id:'amsterdam',name:'Amsterdam',     country:'Netherlands',region:'europe',        lat:52.37, lng:4.9,     pool:70000,  salaryUSD:95000,  colIndex:80,  skills:{React:.88,JavaScript:.89,Python:.85,AWS:.84,Docker:.86,TypeScript:.84} },
  { id:'warsaw',   name:'Warsaw',        country:'Poland',     region:'europe',        lat:52.23, lng:21.01,   pool:85000,  salaryUSD:55000,  colIndex:50,  skills:{JavaScript:.9,React:.87,'C#':.88,Python:.84,SQL:.87,Docker:.85} },
  { id:'prague',   name:'Prague',        country:'Czechia',    region:'europe',        lat:50.08, lng:14.44,   pool:60000,  salaryUSD:52000,  colIndex:52,  skills:{JavaScript:.88,React:.84,'C#':.87,Python:.82,SQL:.86,Docker:.83} },
  { id:'lisbon',   name:'Lisbon',        country:'Portugal',   region:'europe',        lat:38.72, lng:-9.14,   pool:45000,  salaryUSD:48000,  colIndex:48,  skills:{React:.84,JavaScript:.85,Python:.8,AWS:.76,Docker:.78} },
  { id:'barcelona',name:'Barcelona',     country:'Spain',      region:'europe',        lat:41.39, lng:2.17,    pool:55000,  salaryUSD:56000,  colIndex:58,  skills:{React:.85,JavaScript:.86,Python:.81,SQL:.82} },
  { id:'stockholm',name:'Stockholm',     country:'Sweden',     region:'europe',        lat:59.33, lng:18.07,   pool:62000,  salaryUSD:88000,  colIndex:82,  skills:{React:.9,JavaScript:.9,Python:.86,AWS:.84,Docker:.85,TypeScript:.86} },
  { id:'tallinn',  name:'Tallinn',       country:'Estonia',    region:'europe',        lat:59.44, lng:24.75,   pool:22000,  salaryUSD:44000,  colIndex:42,  skills:{React:.85,JavaScript:.86,Python:.81,Docker:.82} },
  { id:'bangalore',name:'Bengaluru',     country:'India',      region:'asia',          lat:12.97, lng:77.59,   pool:550000, salaryUSD:22000,  colIndex:18,  skills:{Python:.96,Java:.95,JavaScript:.91,React:.88,SQL:.94,AWS:.9,Docker:.87,ML:.93} },
  { id:'hyderabad',name:'Hyderabad',     country:'India',      region:'asia',          lat:17.38, lng:78.49,   pool:320000, salaryUSD:19000,  colIndex:16,  skills:{Python:.94,Java:.93,JavaScript:.88,SQL:.93,AWS:.87,ML:.9} },
  { id:'singapore',name:'Singapore',     country:'Singapore',  region:'asia',          lat:1.35,  lng:103.82,  pool:88000,  salaryUSD:110000, colIndex:95,  skills:{Python:.9,JavaScript:.88,React:.86,AWS:.9,Docker:.88,SQL:.88,ML:.86} },
  { id:'tokyo',    name:'Tokyo',         country:'Japan',      region:'asia',          lat:35.68, lng:139.69,  pool:180000, salaryUSD:72000,  colIndex:82,  skills:{JavaScript:.88,Python:.85,Java:.9,SQL:.9,React:.82,Docker:.82} },
  { id:'seoul',    name:'Seoul',         country:'S. Korea',   region:'asia',          lat:37.57, lng:126.98,  pool:130000, salaryUSD:65000,  colIndex:72,  skills:{JavaScript:.89,Python:.87,Java:.88,React:.85,ML:.84} },
  { id:'beijing',  name:'Beijing',       country:'China',      region:'asia',          lat:39.9,  lng:116.4,   pool:400000, salaryUSD:45000,  colIndex:55,  skills:{Python:.93,Java:.92,JavaScript:.86,SQL:.91,'C++':.91,ML:.95} },
  { id:'saopaulo', name:'São Paulo',     country:'Brazil',     region:'latam',         lat:-23.55,lng:-46.63,  pool:160000, salaryUSD:28000,  colIndex:30,  skills:{JavaScript:.9,React:.87,Python:.82,SQL:.85,Java:.84} },
  { id:'bogota',   name:'Bogotá',        country:'Colombia',   region:'latam',         lat:4.71,  lng:-74.07,  pool:75000,  salaryUSD:22000,  colIndex:24,  skills:{JavaScript:.87,React:.84,Python:.78,SQL:.82} },
  { id:'mexico',   name:'Mexico City',   country:'Mexico',     region:'latam',         lat:19.43, lng:-99.13,  pool:95000,  salaryUSD:25000,  colIndex:28,  skills:{JavaScript:.88,React:.85,Python:.8,SQL:.83} },
  { id:'lagos',    name:'Lagos',         country:'Nigeria',    region:'africa',        lat:6.52,  lng:3.38,    pool:55000,  salaryUSD:15000,  colIndex:15,  skills:{JavaScript:.88,React:.84,Python:.78,SQL:.8} },
  { id:'nairobi',  name:'Nairobi',       country:'Kenya',      region:'africa',        lat:-1.29, lng:36.82,   pool:38000,  salaryUSD:16000,  colIndex:16,  skills:{JavaScript:.85,React:.8,Python:.76,SQL:.79} },
  { id:'cairo',    name:'Cairo',         country:'Egypt',      region:'africa',        lat:30.04, lng:31.24,   pool:65000,  salaryUSD:14000,  colIndex:14,  skills:{JavaScript:.87,Python:.82,React:.78,SQL:.81} },
  { id:'capetown', name:'Cape Town',     country:'S. Africa',  region:'africa',        lat:-33.93,lng:18.42,   pool:30000,  salaryUSD:25000,  colIndex:28,  skills:{JavaScript:.84,React:.8,Python:.78,SQL:.8} },
];

const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

// ── Recruiter profile storage ─────────────────────────────────────────────────
const RECRUITER_KEY = 'orbit_recruiter';
function loadProfile() { try { return JSON.parse(localStorage.getItem(RECRUITER_KEY) || '{}'); } catch { return {}; } }
function saveProfile(data) { localStorage.setItem(RECRUITER_KEY, JSON.stringify(data)); }

// ── State ─────────────────────────────────────────────────────────────────────
let rMap, heatCanvas, heatCtx, regionMarkers = [], officeMarkers = [];
let extractedSkills = [], manualSkills = [], activeRegion = 'all', selectedRegionId = null;
let offices = [];

// ── Score helpers ─────────────────────────────────────────────────────────────
function scoreRegion(region, skills) {
  if (!skills.length) return 0;
  let total = 0, count = 0;
  skills.forEach(({ skill, weight }) => {
    const norm = normalise(skill);
    let val = region.skills[norm];
    if (val === undefined) {
      const key = Object.keys(region.skills).find(k => k.toLowerCase() === norm.toLowerCase());
      val = key ? region.skills[key] : 0.3;
    }
    total += val * (weight || 1);
    count += (weight || 1);
  });
  return count > 0 ? Math.round(total / count * 100) : 0;
}

function gemScore(region, skillScore) {
  return Math.round(skillScore * (100 - region.colIndex) / 100);
}

function getFilteredRegions() {
  return activeRegion === 'all' ? TALENT_REGIONS : TALENT_REGIONS.filter(r => r.region === activeRegion);
}

// ── Mount ─────────────────────────────────────────────────────────────────────
export function mount(container, headerSlot) {
  const prof = loadProfile();
  offices = prof.offices || [];

  container.innerHTML = `
    <div class="r-panel">
      <div class="r-controls">

        <!-- ── Recruiter profile accordion ── -->
        <div class="r-acc" id="rAccProfile">
          <div class="r-acc-header" id="rAccProfileToggle">
            <span class="r-label" style="margin:0">👤 My profile</span>
            <span class="r-acc-chevron">›</span>
          </div>
          <div class="r-acc-body" id="rAccProfileBody">
            <div class="avatar-area" style="margin-bottom:10px">
              <div class="avatar-circle" id="rAvatarCircle" title="Click to upload photo" style="width:52px;height:52px;font-size:20px">
                ${prof.avatar ? `<img src="${prof.avatar}" alt="avatar"/>` : '👤'}
                <input type="file" id="rAvatarInput" accept="image/*" style="display:none"/>
              </div>
              <div style="flex:1;display:flex;flex-direction:column;gap:5px">
                <input id="rProfName" class="s-input" type="text" placeholder="Your name" value="${esc(prof.name||'')}" style="font-size:11px;padding:5px 8px"/>
                <input id="rProfEmail" class="s-input" type="email" placeholder="Email" value="${esc(prof.email||'')}" style="font-size:11px;padding:5px 8px"/>
              </div>
            </div>
            <input id="rProfCompany" class="s-input" type="text" placeholder="Company name" value="${esc(prof.company||'')}" style="font-size:11px;padding:5px 8px;width:100%;margin-bottom:8px"/>
            <button id="rProfSaveBtn" style="width:100%;background:linear-gradient(135deg,var(--blue),#6366f1);color:#fff;border:none;border-radius:8px;padding:7px 0;font-family:'Syne',sans-serif;font-weight:800;font-size:11px;cursor:pointer">💾 Save profile</button>
            <div id="rProfStatus" style="font-size:10px;color:var(--green);height:14px;margin-top:5px;text-align:center"></div>
          </div>
        </div>

        <!-- ── Office locations accordion ── -->
        <div class="r-acc" id="rAccOffices">
          <div class="r-acc-header" id="rAccOfficesToggle">
            <span class="r-label" style="margin:0">🏢 My offices <span id="rOfficeCount" style="font-size:9px;color:var(--dim);font-weight:400">${offices.length ? `(${offices.length})` : ''}</span></span>
            <span class="r-acc-chevron">›</span>
          </div>
          <div class="r-acc-body" id="rAccOfficesBody">
            <div style="font-size:10px;color:var(--muted);margin-bottom:8px;line-height:1.5">Add office locations to see them on the heatmap alongside talent density.</div>
            <div style="display:flex;gap:5px;margin-bottom:6px">
              <input id="rOfficeNameInput" class="s-input" type="text" placeholder="Office name (e.g. Pune HQ)" style="flex:1;font-size:10px;padding:5px 8px"/>
            </div>
            <div style="display:flex;gap:5px;margin-bottom:8px">
              <input id="rOfficeCityInput" class="s-input" type="text" placeholder="City or address" style="flex:1;font-size:10px;padding:5px 8px"/>
              <button id="rAddOfficeBtn" style="background:rgba(45,212,191,.15);border:1px solid rgba(45,212,191,.35);color:var(--teal);border-radius:8px;padding:5px 10px;font-size:10px;font-weight:700;cursor:pointer;white-space:nowrap">Add</button>
            </div>
            <div id="rOfficeStatus" style="font-size:10px;color:var(--muted);min-height:13px;margin-bottom:6px"></div>
            <div id="rOfficeList"></div>
          </div>
        </div>

        <!-- ── JD & skills ── -->
        <div>
          <div class="r-label">Role description</div>
          <div class="jd-import-row">
            <label class="jd-upload-btn" for="jdFileInput">📎 Upload JD
              <input id="jdFileInput" type="file" accept=".pdf,.doc,.docx,.txt" style="display:none"/>
            </label>
            <div class="jd-file-status" id="jdFileStatus"></div>
          </div>
          <textarea id="jdInput" placeholder="…or paste a job description here&#10;&#10;e.g. 'Senior React developer with TypeScript and AWS…'" style="margin-top:8px"></textarea>
          <button id="analyseBtn" class="analyse-btn-purple" style="margin-top:8px">
            <span id="analyseBtnText">✦ Analyse with AI</span>
          </button>
          <div class="analyse-status" id="analyseStatus"></div>
        </div>
        <div>
          <div class="r-label">Skills to find <span style="font-size:9px;color:var(--dim);font-weight:400">(type to add, map updates live)</span></div>
          <div class="r-skill-input-row">
            <input id="rSkillInput" class="s-input" type="text" placeholder="e.g. Python, React, ML…" style="flex:1"/>
            <button id="rAddSkillBtn" style="background:rgba(167,139,250,.15);border:1px solid rgba(167,139,250,.35);color:#a78bfa;border-radius:8px;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap">Add</button>
          </div>
          <div class="r-skill-pills" id="rSkillPills"></div>
        </div>
        <div id="extractedSkillsWrap" style="display:none">
          <div class="r-label">Skills from JD analysis</div>
          <div class="extracted-skills" id="extractedSkills"></div>
        </div>
        <div>
          <div class="r-label">Filter region</div>
          <div class="region-btns" id="regionBtns">
            <div class="rgn-btn active" data-region="all">🌍 Global</div>
            <div class="rgn-btn" data-region="north-america">🇺🇸 N. America</div>
            <div class="rgn-btn" data-region="europe">🇪🇺 Europe</div>
            <div class="rgn-btn" data-region="asia">🌏 Asia</div>
            <div class="rgn-btn" data-region="latam">🌎 LatAm</div>
            <div class="rgn-btn" data-region="africa">🌍 Africa</div>
          </div>
        </div>
      </div>
      <div class="insights-header">
        <div class="ins-title" id="insightsTitle">Top talent regions</div>
        <div class="ins-sub" id="insightsSub">Ranked by skill density</div>
      </div>
      <div class="insights-list" id="insightsList">
        <div class="empty-state"><div class="ei">🔭</div>
          <p>Paste a job description and click Analyse — AI extracts skills and shows where that talent lives worldwide.</p>
        </div>
      </div>
    </div>
    <div id="recruiterMap">
      <div id="recruiterMapLeaflet"></div>
      <canvas id="recruiterMapCanvas"></canvas>
      <div class="heat-legend">
        <div style="font-size:10px;font-weight:600;color:var(--text);margin-bottom:4px">Talent density</div>
        <div class="heat-legend-bar"></div>
        <div class="heat-legend-labels"><span>Low</span><span>Medium</span><span>High</span></div>
      </div>
    </div>`;

  headerSlot.innerHTML = `
    <div style="font-size:11px;color:var(--muted)">Paste a job description → AI extracts skills → global talent heatmap updates</div>
    <div class="hdr-spacer"></div>
    <div style="display:flex;align-items:center;gap:6px;font-size:10px;color:var(--muted)">
      <div style="width:50px;height:6px;border-radius:3px;background:linear-gradient(to right,rgba(59,130,246,.4),#3b82f6,#a78bfa,#f59e0b,#22c55e)"></div>
      Low → High talent density
    </div>`;

  initMap();
  bindEvents();
  renderOfficeList();
  renderOfficeMarkers();
  manualSkills = ['React', 'JavaScript', 'Python', 'AWS', 'SQL'];
  renderManualPills();
  renderWithSkills(getActiveSkills());
}

export function unmount() {
  if (rMap) { rMap.remove(); rMap = null; }
  regionMarkers = []; officeMarkers = [];
  extractedSkills = []; manualSkills = []; offices = [];
}

function initMap() {
  rMap = L.map('recruiterMapLeaflet', { zoomControl: true }).setView([20, 10], 2);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://openstreetmap.org">OpenStreetMap</a>', maxZoom: 10,
  }).addTo(rMap);

  heatCanvas = document.getElementById('recruiterMapCanvas');
  heatCtx = heatCanvas.getContext('2d');

  const sync = () => { syncCanvas(rMap, heatCanvas, document.getElementById('recruiterMapLeaflet')); drawHeat(); };
  rMap.on('moveend zoomend resize', sync);
  window.addEventListener('resize', sync);
  setTimeout(sync, 200);
}

function bindEvents() {
  // Profile accordion
  document.getElementById('rAccProfileToggle').addEventListener('click', () => {
    const open = document.getElementById('rAccProfile').classList.toggle('r-acc-open');
    document.querySelector('#rAccProfileToggle .r-acc-chevron').style.transform = open ? 'rotate(90deg)' : '';
  });
  // Offices accordion
  document.getElementById('rAccOfficesToggle').addEventListener('click', () => {
    const open = document.getElementById('rAccOffices').classList.toggle('r-acc-open');
    document.querySelector('#rAccOfficesToggle .r-acc-chevron').style.transform = open ? 'rotate(90deg)' : '';
  });

  // Avatar upload
  document.getElementById('rAvatarCircle').addEventListener('click', () => document.getElementById('rAvatarInput').click());
  document.getElementById('rAvatarInput').addEventListener('change', e => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const circle = document.getElementById('rAvatarCircle');
      let img = circle.querySelector('img');
      if (!img) { img = document.createElement('img'); img.alt = 'avatar'; circle.innerHTML = ''; circle.appendChild(img); const inp = document.createElement('input'); inp.type='file'; inp.id='rAvatarInput'; inp.accept='image/*'; inp.style.display='none'; circle.appendChild(inp); inp.addEventListener('change', e => document.getElementById('rAvatarInput').dispatchEvent(new Event('change'))); }
      img.src = ev.target.result;
      const p = loadProfile(); saveProfile({ ...p, avatar: ev.target.result });
    };
    reader.readAsDataURL(file);
  });

  // Profile save
  document.getElementById('rProfSaveBtn').addEventListener('click', () => {
    const p = loadProfile();
    saveProfile({ ...p, name: document.getElementById('rProfName').value.trim(), email: document.getElementById('rProfEmail').value.trim(), company: document.getElementById('rProfCompany').value.trim() });
    const st = document.getElementById('rProfStatus'); st.textContent = '✓ Saved'; setTimeout(() => st.textContent = '', 2000);
  });

  // Add office
  document.getElementById('rAddOfficeBtn').addEventListener('click', addOffice);
  document.getElementById('rOfficeCityInput').addEventListener('keydown', e => { if (e.key === 'Enter') addOffice(); });

  // JD & skills
  document.getElementById('analyseBtn').addEventListener('click', analyseJD);
  document.getElementById('jdFileInput').addEventListener('change', handleJDFile);
  document.getElementById('regionBtns').addEventListener('click', e => {
    const btn = e.target.closest('.rgn-btn');
    if (!btn) return;
    document.querySelectorAll('#regionBtns .rgn-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeRegion = btn.dataset.region;
    renderWithSkills(getActiveSkills());
  });
  document.getElementById('rAddSkillBtn').addEventListener('click', addManualSkill);
  document.getElementById('rSkillInput').addEventListener('keydown', e => { if (e.key === 'Enter') addManualSkill(); });
}

// ── Office geocoding & management ─────────────────────────────────────────────
async function geocodeCity(query) {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`;
  const res = await fetch(url, { headers: { 'Accept-Language': 'en', 'User-Agent': 'OrbitApp/1.0' } });
  const data = await res.json();
  if (!data.length) throw new Error('Location not found');
  return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon), display: data[0].display_name.split(',').slice(0,2).join(', ') };
}

async function addOffice() {
  const name = document.getElementById('rOfficeNameInput').value.trim();
  const city = document.getElementById('rOfficeCityInput').value.trim();
  if (!city) return;
  const st = document.getElementById('rOfficeStatus');
  st.textContent = 'Locating…'; st.style.color = 'var(--muted)';
  try {
    const { lat, lng, display } = await geocodeCity(city);
    const office = { id: Date.now().toString(), name: name || display, city: display, lat, lng };
    offices.push(office);
    const p = loadProfile(); saveProfile({ ...p, offices });
    document.getElementById('rOfficeNameInput').value = '';
    document.getElementById('rOfficeCityInput').value = '';
    st.textContent = `✓ ${office.name} added`;
    st.style.color = 'var(--green)';
    document.getElementById('rOfficeCount').textContent = `(${offices.length})`;
    renderOfficeList();
    renderOfficeMarkers();
    rMap.flyTo([lat, lng], Math.max(rMap.getZoom(), 4), { duration: 1 });
  } catch {
    st.textContent = 'Could not find location — try a different city name';
    st.style.color = 'var(--red)';
  }
}

function removeOffice(id) {
  offices = offices.filter(o => o.id !== id);
  const p = loadProfile(); saveProfile({ ...p, offices });
  document.getElementById('rOfficeCount').textContent = offices.length ? `(${offices.length})` : '';
  renderOfficeList();
  renderOfficeMarkers();
}

function renderOfficeList() {
  const el = document.getElementById('rOfficeList'); if (!el) return;
  el.innerHTML = '';
  offices.forEach(o => {
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;align-items:center;gap:6px;padding:6px 8px;background:var(--bg);border:1px solid var(--border);border-radius:8px;margin-bottom:5px';
    row.innerHTML = `<span style="font-size:14px">🏢</span>
      <div style="flex:1;min-width:0">
        <div style="font-family:\'Syne\',sans-serif;font-weight:800;font-size:11px;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(o.name)}</div>
        <div style="font-size:9px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(o.city)}</div>
      </div>
      <span class="r-office-remove" data-id="${o.id}" style="cursor:pointer;color:var(--dim);font-size:14px;flex-shrink:0" title="Remove">×</span>`;
    row.querySelector('.r-office-remove').addEventListener('click', e => { e.stopPropagation(); removeOffice(o.id); });
    row.addEventListener('click', () => rMap?.flyTo([o.lat, o.lng], 6, { duration: 1 }));
    el.appendChild(row);
  });
}

function renderOfficeMarkers() {
  if (!rMap) return;
  officeMarkers.forEach(m => rMap.removeLayer(m));
  officeMarkers = [];
  offices.forEach(o => {
    const nearbyScore = nearestRegionScore(o.lat, o.lng);
    const icon = L.divIcon({
      className: '',
      html: `<div style="display:flex;flex-direction:column;align-items:center;filter:drop-shadow(0 2px 6px rgba(0,0,0,.6))">
        <div style="background:#1c2128;border:2px solid var(--teal, #2dd4bf);border-radius:8px;padding:3px 6px;
          font-family:\'Syne\',sans-serif;font-weight:800;font-size:9px;color:#e6edf3;white-space:nowrap;
          box-shadow:0 0 10px rgba(45,212,191,.4)">
          🏢 ${esc(o.name)}${nearbyScore !== null ? ` <span style="color:#2dd4bf">${nearbyScore}%</span>` : ''}
        </div>
        <div style="width:2px;height:8px;background:var(--teal,#2dd4bf)"></div>
        <div style="width:8px;height:8px;border-radius:50%;background:var(--teal,#2dd4bf);box-shadow:0 0 8px rgba(45,212,191,.8)"></div>
      </div>`,
      iconSize: [120, 36], iconAnchor: [60, 36],
    });
    const m = L.marker([o.lat, o.lng], { icon, zIndexOffset: 1000 })
      .addTo(rMap)
      .bindTooltip(`<strong>${o.name}</strong><br/>${o.city}${nearbyScore !== null ? `<br/>Nearest talent score: <strong>${nearbyScore}%</strong>` : ''}`, { direction: 'top', offset: [0, -38] });
    officeMarkers.push(m);
  });
}

function nearestRegionScore(lat, lng) {
  const skills = getActiveSkills();
  if (!skills.length) return null;
  let best = null, bestDist = Infinity;
  TALENT_REGIONS.forEach(r => {
    const d = Math.hypot(r.lat - lat, r.lng - lng);
    if (d < bestDist) { bestDist = d; best = r; }
  });
  return best ? scoreRegion(best, skills) : null;
}

function getActiveSkills() {
  return extractedSkills.length ? extractedSkills : manualSkills.map(s => ({ skill: s, weight: 1 }));
}

function addManualSkill() {
  const val = document.getElementById('rSkillInput').value.trim();
  if (!val) return;
  val.split(/[,;]+/).map(s => s.trim()).filter(Boolean).forEach(s => {
    const n = normalise(s);
    if (!n || manualSkills.some(x => x.toLowerCase() === n.toLowerCase())) return;
    manualSkills.push(n);
  });
  document.getElementById('rSkillInput').value = '';
  renderManualPills();
  renderWithSkills(getActiveSkills());
}

function renderManualPills() {
  const c = document.getElementById('rSkillPills'); c.innerHTML = '';
  manualSkills.forEach(s => {
    const p = document.createElement('div'); p.className = 'r-skill-pill';
    p.innerHTML = `${s}<span class="remove">×</span>`;
    p.querySelector('.remove').addEventListener('click', () => {
      manualSkills = manualSkills.filter(x => x !== s);
      renderManualPills();
      renderWithSkills(getActiveSkills());
    });
    c.appendChild(p);
  });
}

function drawHeat() {
  if (!rMap || !heatCtx) return;
  const regions = getFilteredRegions();
  const spots = regions.map(r => ({ lat: r.lat, lng: r.lng, score: scoreRegion(r, extractedSkills), pool: r.pool }));
  drawHeatspots(heatCtx, rMap, spots, heatCanvas);
}

function renderWithSkills(skills) {
  extractedSkills = skills;
  regionMarkers.forEach(m => rMap.removeLayer(m));
  regionMarkers = [];

  const regions = getFilteredRegions();
  const scored = regions.map(r => ({
    ...r,
    score: scoreRegion(r, skills),
    gem: gemScore(r, scoreRegion(r, skills)),
  })).sort((a, b) => b.score - a.score);

  const maxScore = Math.max(...scored.map(s => s.score), 1);

  scored.forEach(r => {
    const norm = r.score / maxScore;
    const col = scoreToColor(norm);
    const isGem = r.gem > 60 && r.colIndex < 55;
    const size = Math.max(10, Math.min(28, Math.round(10 + (r.pool / 550000) * 18)));
    const countLabel = r.pool >= 1000 ? `${(r.pool/1000).toFixed(0)}k` : r.pool;
    const icon = L.divIcon({
      className: '',
      html: `<div style="position:relative;width:${size}px;height:${size}px">
        <div style="width:${size}px;height:${size}px;border-radius:50%;background:${col};border:${isGem ? '2px solid rgba(167,139,250,.8)' : '1px solid rgba(0,0,0,.5)'};box-shadow:0 0 ${isGem ? 14 : 8}px ${col.replace(')', ',0.55)').replace('rgb', 'rgba')};cursor:pointer;display:flex;align-items:center;justify-content:center">
          ${size >= 16 ? `<span style="font-size:${size >= 22 ? 8 : 7}px;font-family:'Syne',sans-serif;font-weight:700;color:rgba(0,0,0,.7);line-height:1">${countLabel}</span>` : ''}
        </div>
      </div>`,
      iconSize: [size, size], iconAnchor: [size / 2, size / 2],
    });
    const m = L.marker([r.lat, r.lng], { icon })
      .addTo(rMap)
      .on('mouseover', e => showTooltip(e, r, r.score, r.gem))
      .on('mouseout', hideTooltip)
      .on('click', () => selectRegion(r.id));
    regionMarkers.push(m);
  });

  drawHeat();
  renderInsightsList(scored);
  renderOfficeMarkers();
}

function showTooltip(e, r, score, gem) {
  const tt = document.getElementById('mapTooltip');
  document.getElementById('ttName').textContent = `${r.name}, ${r.country}`;
  document.getElementById('ttScore').innerHTML = `🎯 <strong>Skill match: ${score}%</strong>`;
  document.getElementById('ttPool').innerHTML = `👥 <strong>${(r.pool / 1000).toFixed(0)}k</strong> developers`;
  document.getElementById('ttSal').innerHTML = `💰 Avg <strong>$${(r.salaryUSD / 1000).toFixed(0)}k/yr</strong>`;
  document.getElementById('ttCoL').innerHTML = `🏙️ Cost of living: <strong>${r.colIndex}</strong>/100`;
  document.getElementById('ttGem').innerHTML = gem > 60 && r.colIndex < 55 ? `💎 <strong>Hidden gem!</strong>` : '';
  tt.style.display = 'block';
  document.addEventListener('mousemove', moveTooltip);
}
function moveTooltip(e) {
  const tt = document.getElementById('mapTooltip');
  tt.style.left = (e.clientX + 16) + 'px';
  tt.style.top = (e.clientY - 10) + 'px';
}
function hideTooltip() {
  document.getElementById('mapTooltip').style.display = 'none';
  document.removeEventListener('mousemove', moveTooltip);
}

function selectRegion(id) {
  selectedRegionId = id;
  document.querySelectorAll('.region-card').forEach(c => c.classList.remove('sel'));
  document.getElementById('rc-' + id)?.classList.add('sel');
  document.getElementById('rc-' + id)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  const r = TALENT_REGIONS.find(x => x.id === id);
  if (r) rMap.flyTo([r.lat, r.lng], Math.max(rMap.getZoom(), 5), { duration: 1 });
}

function renderInsightsList(scored) {
  const el = document.getElementById('insightsList');
  const maxScore = scored[0]?.score || 100;
  const maxPool = Math.max(...scored.map(r => r.pool));
  el.innerHTML = '';
  scored.forEach(r => {
    const norm = r.score / maxScore;
    const col = scoreToColor(norm);
    const isGem = r.gem > 60 && r.colIndex < 55;
    const card = document.createElement('div');
    card.className = 'region-card' + (selectedRegionId === r.id ? ' sel' : '');
    card.id = 'rc-' + r.id;
    card.innerHTML = `
      <div class="rc-top">
        <div>
          <div class="rc-name">${r.name}${isGem ? ' 💎' : ''}</div>
          <div class="rc-country">${r.country} · ${r.region.replace('-', ' ')}</div>
        </div>
        <div class="rc-score" style="background:${col}22;color:${col}">${r.score}%</div>
      </div>
      <div class="rc-stats">
        <span class="rc-tag rc-tag-pool">👥 ${(r.pool / 1000).toFixed(0)}k devs</span>
        <span class="rc-tag rc-tag-sal">💰 $${(r.salaryUSD / 1000).toFixed(0)}k avg</span>
        <span class="rc-tag rc-tag-col">🏙️ CoL ${r.colIndex}/100</span>
        ${isGem ? '<span class="rc-tag rc-tag-gem">💎 Hidden gem</span>' : ''}
      </div>
      <div class="rc-bar-wrap">
        <div class="rc-bar-row"><div class="rc-bar-label">Skill match</div><div class="rc-bar-track"><div class="rc-bar-fill" style="width:${r.score}%;background:${col}"></div></div></div>
        <div class="rc-bar-row"><div class="rc-bar-label">Talent pool</div><div class="rc-bar-track"><div class="rc-bar-fill" style="width:${Math.round(r.pool / maxPool * 100)}%;background:var(--blue)"></div></div></div>
        <div class="rc-bar-row"><div class="rc-bar-label">Value index</div><div class="rc-bar-track"><div class="rc-bar-fill" style="width:${r.gem}%;background:var(--purple)"></div></div></div>
      </div>`;
    card.addEventListener('click', () => selectRegion(r.id));
    el.appendChild(card);
  });
}

// ── Client-side JD keyword extraction (no API key required) ───────────────────
const SKILL_KEYWORDS = [
  'python','javascript','typescript','java','go','golang','rust','c++','c#','ruby','php','swift','kotlin','scala','r','matlab','perl','bash','shell','sql','html','css',
  'react','vue','angular','svelte','next.js','nextjs','nuxt','gatsby','webpack','vite','tailwind','sass','scss','redux','graphql','rest','api',
  'node.js','nodejs','express','fastify','django','flask','fastapi','spring','rails','laravel','asp.net','.net','grpc','kafka','rabbitmq','celery',
  'machine learning','deep learning','nlp','llm','pytorch','tensorflow','keras','scikit-learn','pandas','numpy','spark','hadoop','airflow','dbt','mlflow','computer vision','reinforcement learning','data science','data engineering','etl','feature engineering','statistics',
  'aws','gcp','azure','kubernetes','k8s','docker','terraform','ansible','helm','ci/cd','devops','sre','linux','unix','nginx','cloudformation','pulumi','jenkins','github actions','gitlab ci','datadog','prometheus','grafana','elasticsearch','redis','memcached','cdn',
  'postgresql','postgres','mysql','mongodb','dynamodb','cassandra','snowflake','bigquery','redshift','databricks','sqlite','oracle','neo4j','firestore',
  'ios','android','react native','flutter','swiftui','objective-c','xcode',
  'cybersecurity','penetration testing','soc','siem','oauth','saml','zero trust','devsecops','iam','encryption','ssl','tls',
  'agile','scrum','kanban','tdd','bdd','microservices','event-driven','distributed systems','system design','technical leadership','team lead','mentoring','cross-functional','stakeholder','product sense','roadmap','okr',
];

function extractSkillsLocally(jd) {
  const lower = jd.toLowerCase();
  const counts = {};
  for (const kw of SKILL_KEYWORDS) {
    const escaped = kw.replace(/[.+*?[\](){}|^$\\]/g, '\\$&');
    const re = new RegExp(`\\b${escaped}\\b`, 'g');
    const matches = lower.match(re);
    if (matches) counts[kw] = (counts[kw] || 0) + matches.length;
  }
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([skill, count]) => ({ skill, weight: Math.min(count / total * 4, 1) }));
}

// ── JD analysis ───────────────────────────────────────────────────────────────
async function analyseJD() {
  const jd = document.getElementById('jdInput').value.trim();
  if (!jd) return;
  const btn = document.getElementById('analyseBtn');
  const statusEl = document.getElementById('analyseStatus');
  btn.disabled = true;
  document.getElementById('analyseBtnText').textContent = '⟳ Analysing…';
  statusEl.textContent = 'Scanning role description…';
  statusEl.className = 'analyse-status thinking';

  let skills = [];
  let usedAI = false;

  try {
    const result = await extractSkills(jd, 'jd');
    skills = result.skills || [];
    usedAI = true;
  } catch { /* API unavailable — fall back to local keyword scan */ }

  if (!skills.length) skills = extractSkillsLocally(jd);

  if (!skills.length) {
    statusEl.textContent = 'No recognisable skills found in the description';
    statusEl.className = 'analyse-status err';
    btn.disabled = false;
    document.getElementById('analyseBtnText').textContent = '✦ Analyse with AI';
    return;
  }

  extractedSkills = skills.map(s => ({ ...s, skill: normalise(s.skill) }));
  showExtractedSkills(extractedSkills);
  renderWithSkills(extractedSkills);
  statusEl.textContent = `✓ ${skills.length} skills mapped${usedAI ? ' via AI' : ''}`;
  statusEl.className = 'analyse-status ok';
  document.getElementById('insightsTitle').textContent = 'Best regions for this role';
  document.getElementById('insightsSub').textContent = `${skills.length} skills mapped`;
  btn.disabled = false;
  document.getElementById('analyseBtnText').textContent = '✦ Analyse with AI';
}

function showExtractedSkills(skills) {
  document.getElementById('extractedSkillsWrap').style.display = 'block';
  const c = document.getElementById('extractedSkills'); c.innerHTML = '';
  skills.forEach(({ skill, weight }) => {
    const span = document.createElement('div'); span.className = 'ext-skill';
    span.innerHTML = `${skill}<span class="w">${Math.round(weight * 100)}%</span>`;
    c.appendChild(span);
  });
}

async function handleJDFile(e) {
  const file = e.target.files[0]; if (!file) return;
  const st = document.getElementById('jdFileStatus');
  st.textContent = `Reading ${file.name}…`; st.className = 'jd-file-status loading';
  try {
    let text = await file.text();
    if (text.includes('<?xml') || text.includes('<w:')) {
      text = text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    }
    document.getElementById('jdInput').value = text.substring(0, 4000);
    st.textContent = `✓ ${file.name} loaded — click Analyse`; st.className = 'jd-file-status ok';
  } catch {
    st.textContent = 'Could not read file — try .txt'; st.className = 'jd-file-status err';
  }
  e.target.value = '';
}
