import { strategicAnalysis } from '../../api.js';
import { scoreToColor, drawHeatspots, syncCanvas } from '../../lib/heatmap.js';
import { PRESETS, normalise } from '../../lib/skills.js';
import { TALENT_REGIONS } from './talentRegions.js';
import { PROPERTY_DATA, scoreLocation } from './scoring.js';

// ── State ─────────────────────────────────────────────────────────────────────
let sMap, sCanvas, sCtx, sMarkers = [];
let sSkills = [], sHeadcount = 100, sRegion = 'all', sOfficeType = 'any', sSelectedId = null;
let tourActive = false, tourTimeouts = [];

// ── Mount ─────────────────────────────────────────────────────────────────────
export function mount(container, headerSlot) {
  container.innerHTML = `
    <div class="s-panel">
      <div class="s-controls">
        <div>
          <div class="s-label">Skills you need to hire</div>
          <div style="display:flex;gap:6px">
            <input id="sSkillInput" class="s-input" type="text" placeholder="e.g. Python, React, ML…" style="flex:1"/>
            <button id="sAddSkillBtn" style="background:rgba(245,166,35,.15);border:1px solid rgba(245,166,35,.35);color:var(--amber);border-radius:8px;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap">Add</button>
          </div>
          <div class="s-skill-pills" id="sSkillPills"></div>
          <div style="margin-top:7px">
            <div class="s-label" style="margin-bottom:3px">Quick-add</div>
            <div class="s-preset-pills" id="sPresetPills"></div>
          </div>
        </div>
        <div>
          <div class="s-label">Headcount needed</div>
          <div class="headcount-row">
            <input id="headcountSlider" type="range" min="10" max="5000" value="100" step="10"/>
            <div class="headcount-val" id="headcountVal">100 people</div>
          </div>
        </div>
        <div>
          <div class="s-label">Office type preference</div>
          <div style="display:flex;gap:5px;flex-wrap:wrap" id="officeTypeBtns">
            <div class="rgn-btn active" data-type="any">Any</div>
            <div class="rgn-btn" data-type="office">🏢 Office space</div>
            <div class="rgn-btn" data-type="land">🌱 Land to build</div>
            <div class="rgn-btn" data-type="mixed">🏙️ Mixed-use</div>
          </div>
        </div>
        <div>
          <div class="s-label">Region focus</div>
          <div class="region-btns" id="sRegionBtns">
            <div class="rgn-btn active" data-region="all">🌍 Global</div>
            <div class="rgn-btn" data-region="north-america">🇺🇸 Americas</div>
            <div class="rgn-btn" data-region="europe">🇪🇺 Europe</div>
            <div class="rgn-btn" data-region="asia">🌏 Asia-Pac</div>
          </div>
        </div>
        <button class="analyse-btn-amber" id="sAnalyseBtn">
          <span id="sAnalyseBtnText">✦ Find best locations</span>
        </button>
        <div class="s-status" id="sStatus"></div>
      </div>
      <div class="s-results-header">
        <div style="font-family:'Syne',sans-serif;font-weight:800;font-size:13px;color:var(--text)" id="sResultsTitle">Location recommendations</div>
        <div style="font-size:10px;color:var(--muted)" id="sResultsSub">Enter skills above to begin</div>
      </div>
      <div class="s-results-list" id="sResultsList">
        <div class="empty-state"><div class="ei">🏗️</div>
          <p>Add the skills you need and your headcount — we'll score every city globally for talent, property, cost and risk.</p>
        </div>
      </div>
    </div>
    <div id="strategicMap">
      <div id="sMapLeaflet"></div>
      <canvas id="sMapCanvas"></canvas>
      <div class="s-heat-legend">
        <div style="font-size:10px;font-weight:600;color:var(--text);margin-bottom:4px">Overall opportunity score</div>
        <div class="s-heat-bar"></div>
        <div class="s-heat-labels"><span>Low</span><span>Medium</span><span>High</span></div>
      </div>
      <div id="tourBar">
        <span id="tourLabel" style="font-size:12px;color:var(--amber);font-weight:700"></span>
        <button id="skipTourBtn" style="background:rgba(245,166,35,.15);border:1px solid rgba(245,166,35,.3);color:var(--amber);border-radius:7px;padding:4px 12px;font-family:'Syne',sans-serif;font-weight:800;font-size:11px;cursor:pointer">Skip ✕</button>
      </div>
    </div>`;

  headerSlot.innerHTML = `
    <div style="font-size:11px;color:var(--amber)">🏗️ Strategic Facility Planner</div>
    <div style="font-size:11px;color:var(--muted)">Enter required skills + headcount → AI scores every city for talent, property &amp; cost</div>
    <div class="hdr-spacer"></div>
    <div style="display:flex;align-items:center;gap:6px;font-size:10px;color:var(--muted)">
      <span style="color:var(--blue)">🟦</span> Office &nbsp;
      <span style="color:var(--green)">🟩</span> Land &nbsp;
      <span style="color:var(--amber)">🟧</span> Mixed-use
    </div>`;

  initMap();
  bindEvents();
  buildPresets();
}

export function unmount() {
  skipTour();
  if (sMap) { sMap.remove(); sMap = null; }
  sMarkers = [];
}

function initMap() {
  sMap = L.map('sMapLeaflet', { zoomControl: true }).setView([20, 10], 2);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://openstreetmap.org">OpenStreetMap</a>', maxZoom: 10,
  }).addTo(sMap);

  sCanvas = document.getElementById('sMapCanvas');
  sCtx = sCanvas.getContext('2d');

  const sync = () => { syncCanvas(sMap, sCanvas, document.getElementById('sMapLeaflet')); drawHeat(); };
  sMap.on('moveend zoomend resize', sync);
  window.addEventListener('resize', sync);
  setTimeout(sync, 200);
}

function bindEvents() {
  document.getElementById('sAddSkillBtn').addEventListener('click', () => {
    const val = document.getElementById('sSkillInput').value.trim();
    if (val) { val.split(/[,;]+/).map(s => s.trim()).filter(Boolean).forEach(addSSkill); document.getElementById('sSkillInput').value = ''; }
  });
  document.getElementById('sSkillInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('sAddSkillBtn').click();
  });
  document.getElementById('headcountSlider').addEventListener('input', () => {
    sHeadcount = parseInt(document.getElementById('headcountSlider').value);
    document.getElementById('headcountVal').textContent = sHeadcount >= 1000
      ? `${(sHeadcount / 1000).toFixed(1)}k people` : `${sHeadcount} people`;
  });
  document.getElementById('officeTypeBtns').addEventListener('click', e => {
    const btn = e.target.closest('.rgn-btn');
    if (!btn) return;
    document.querySelectorAll('#officeTypeBtns .rgn-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    sOfficeType = btn.dataset.type;
  });
  document.getElementById('sRegionBtns').addEventListener('click', e => {
    const btn = e.target.closest('.rgn-btn');
    if (!btn) return;
    document.querySelectorAll('#sRegionBtns .rgn-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    sRegion = btn.dataset.region;
  });
  document.getElementById('sAnalyseBtn').addEventListener('click', analyse);
  document.getElementById('skipTourBtn').addEventListener('click', skipTour);
}

function buildPresets() {
  const c = document.getElementById('sPresetPills');
  PRESETS.forEach(s => {
    const p = document.createElement('div'); p.className = 's-preset-pill'; p.textContent = s;
    p.addEventListener('click', () => addSSkill(s));
    c.appendChild(p);
  });
}

function addSSkill(s) {
  const n = normalise(s);
  if (!n || sSkills.some(x => x.toLowerCase() === n.toLowerCase())) return;
  sSkills.push(n);
  renderSSkillPills();
}

function renderSSkillPills() {
  const c = document.getElementById('sSkillPills'); c.innerHTML = '';
  sSkills.forEach(s => {
    const p = document.createElement('div'); p.className = 's-skill-pill';
    p.innerHTML = `${s}<span class="remove">×</span>`;
    p.querySelector('.remove').addEventListener('click', () => {
      sSkills = sSkills.filter(x => x !== s);
      renderSSkillPills();
    });
    c.appendChild(p);
  });
}

function drawHeat() {
  if (!sMap || !sCtx || !sSkills.length) return;
  const regions = getSRegions();
  const spots = regions.map(r => {
    const { composite } = scoreLocation(r, sSkills, sHeadcount, sOfficeType);
    return { lat: r.lat, lng: r.lng, score: composite, pool: r.pool };
  });
  drawHeatspots(sCtx, sMap, spots, sCanvas);
}

function getSRegions() {
  return sRegion === 'all' ? TALENT_REGIONS : TALENT_REGIONS.filter(r => r.region === sRegion);
}

// ── Analysis ──────────────────────────────────────────────────────────────────
async function analyse() {
  if (!sSkills.length) { setSStatus('Add at least one required skill', 'err'); return; }
  const btn = document.getElementById('sAnalyseBtn');
  btn.disabled = true;
  document.getElementById('sAnalyseBtnText').textContent = '⟳ Analysing…';
  setSStatus('Scoring locations for talent, property & investment risk…', 'loading');

  try {
    const result = await strategicAnalysis({ skills: sSkills, headcount: sHeadcount, officeType: sOfficeType });
    if (result.refinedSkills?.length) { sSkills = result.refinedSkills; renderSSkillPills(); }
    if (result.insight) document.getElementById('sResultsSub').textContent = '💡 ' + result.insight;
  } catch { /* use skills as-is */ }

  renderResults();
  btn.disabled = false;
  document.getElementById('sAnalyseBtnText').textContent = '✦ Find best locations';
  setSStatus(`✓ ${getSRegions().length} cities scored`, 'ok');
}

function setSStatus(msg, cls = '') {
  const el = document.getElementById('sStatus');
  el.textContent = msg; el.className = 's-status ' + cls;
}

function renderResults() {
  const regions = getSRegions();
  const scored = regions.map(r => {
    const s = scoreLocation(r, sSkills, sHeadcount, sOfficeType);
    return { ...r, ...s };
  }).sort((a, b) => b.composite - a.composite);

  if (!scored.length) return;
  const maxC = scored[0].composite || 100;
  const maxPool = Math.max(...scored.map(r => r.pool));

  // Place markers
  sMarkers.forEach(m => sMap.removeLayer(m)); sMarkers = [];
  scored.forEach((r, idx) => {
    const norm = r.composite / maxC;
    const col = scoreToColor(norm);
    const prop = r.prop;
    const isTop3 = idx < 3;
    const isGem = r.composite >= 70 && prop.buildCost < 40 && prop.riskIndex < 35;
    const label = isTop3 ? ['🥇','🥈','🥉'][idx] : (isGem ? '💎' : (prop.propTypes.includes('land') ? '🌱' : prop.propTypes.includes('mixed') ? '🏙️' : '🏢'));
    const size = isTop3 ? 22 : isGem ? 16 : 11;

    const html = isTop3
      ? `<div class="pulse-wrap" style="width:${size+16}px;height:${size+16}px">
           <div class="pulse-ring" style="width:${size}px;height:${size}px;border:2.5px solid ${col};animation-delay:${idx*0.3}s"></div>
           <div class="pulse-dot" style="width:${size}px;height:${size}px;background:${col};border:2.5px solid #0d1117;box-shadow:0 0 14px ${col.replace(')', ',0.7)').replace('rgb', 'rgba')}">${label}</div>
         </div>`
      : `<div class="prop-marker" style="width:${size}px;height:${size}px;background:${col}">${label}</div>`;

    const anchor = isTop3 ? (size + 16) / 2 : size / 2;
    const icon = L.divIcon({ className: '', html, iconSize: [isTop3 ? size + 16 : size, isTop3 ? size + 16 : size], iconAnchor: [anchor, anchor] });
    const m = L.marker([r.lat, r.lng], { icon, zIndexOffset: isTop3 ? 1000 : 0 })
      .addTo(sMap)
      .bindPopup(buildPopup(r, col, prop), { maxWidth: 260 })
      .on('mouseover', e => {
        document.getElementById('ttName').textContent = `${r.name}, ${r.country}`;
        document.getElementById('ttScore').innerHTML = `🎯 <strong>${r.composite}% opportunity</strong>`;
        document.getElementById('ttPool').innerHTML = `👥 <strong>${(r.pool/1000).toFixed(0)}k</strong> devs`;
        document.getElementById('ttSal').innerHTML = `💰 <strong>$${(r.salaryUSD/1000).toFixed(0)}k</strong> avg salary`;
        document.getElementById('ttCoL').innerHTML = `🏢 <strong>$${prop.buildCost}/sqft</strong>`;
        document.getElementById('ttGem').innerHTML = isGem ? '💎 <strong>Value gem</strong>' : '';
        const tt = document.getElementById('mapTooltip');
        tt.style.display = 'block';
        document.addEventListener('mousemove', moveTT);
      })
      .on('mouseout', () => {
        document.getElementById('mapTooltip').style.display = 'none';
        document.removeEventListener('mousemove', moveTT);
      })
      .on('click', () => selectSRegion(r.id));
    sMarkers.push(m);
  });

  const bounds = L.latLngBounds(scored.map(r => [r.lat, r.lng])).pad(0.15);
  sMap.flyToBounds(bounds, { duration: 1.4, padding: [40, 40] });
  setTimeout(() => flyTour(scored, maxC), 2000);
  setTimeout(() => { syncCanvas(sMap, sCanvas, document.getElementById('sMapLeaflet')); drawHeat(); }, 1600);
  sMap.once('moveend', () => { syncCanvas(sMap, sCanvas, document.getElementById('sMapLeaflet')); drawHeat(); });

  document.getElementById('sResultsTitle').textContent = `Top ${Math.min(scored.length, 30)} locations`;
  renderSList(scored, maxC, maxPool);
}

function moveTT(e) {
  const tt = document.getElementById('mapTooltip');
  tt.style.left = (e.clientX + 16) + 'px';
  tt.style.top = (e.clientY - 10) + 'px';
}

function buildPopup(r, col, prop) {
  return `
    <div class="pu-title">${r.name}</div>
    <div class="pu-co">${r.country} · ${r.region.replace('-', ' ')}</div>
    <div style="margin-top:6px;display:inline-block;padding:3px 8px;border-radius:5px;background:${col}22;color:${col};font-family:'Syne',sans-serif;font-weight:800;font-size:13px">${r.composite}% opportunity</div>
    <div class="pu-row" style="margin-top:6px">🧠 <strong>Talent ${r.talentScore}%</strong></div>
    <div class="pu-row">👥 <strong>${(r.pool/1000).toFixed(0)}k</strong> developer pool</div>
    <div class="pu-row">🏢 <strong>$${prop.buildCost}/sqft</strong> build cost</div>
    <div class="pu-row">💰 <strong>$${(r.salaryUSD/1000).toFixed(0)}k</strong> avg salary</div>
    <div class="pu-row">⚡ Risk: <strong>${prop.riskIndex}/100</strong></div>
    <div style="margin-top:7px;font-size:10px;color:#8b949e;line-height:1.5">${prop.note}</div>`;
}

function selectSRegion(id) {
  sSelectedId = id;
  document.querySelectorAll('.s-card').forEach(c => c.classList.remove('sel'));
  document.getElementById('sc-' + id)?.classList.add('sel');
  document.getElementById('sc-' + id)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  const r = TALENT_REGIONS.find(x => x.id === id);
  if (!r) return;
  sMap.flyTo([r.lat, r.lng], 6, { duration: 1.4, easeLinearity: 0.3 });
  setTimeout(() => {
    sMarkers.find(m => {
      const ll = m.getLatLng();
      return Math.abs(ll.lat - r.lat) < 0.05 && Math.abs(ll.lng - r.lng) < 0.05;
    })?.openPopup();
  }, 1500);
  showLocationSummary(r);
}

function showLocationSummary(r) {
  const el = document.getElementById('sc-' + r.id);
  if (!el) return;

  // Remove any existing summary
  el.querySelectorAll('.loc-summary').forEach(x => x.remove());

  const { talentScore, poolSufficiency, costScore, safetyScore, composite, prop } = scoreLocation(r, sSkills, sHeadcount, sOfficeType);

  // Skill breakdown for selected skills
  const skillRows = sSkills.length
    ? sSkills.slice(0, 6).map(s => {
        const norm = s.toLowerCase();
        const val = Object.entries(r.skills).find(([k]) => k.toLowerCase() === norm)?.[1] ?? 0.3;
        const pct = Math.round(val * 100);
        const bar = `<div style="flex:1;height:4px;background:rgba(255,255,255,.06);border-radius:2px"><div style="width:${pct}%;height:100%;background:var(--teal);border-radius:2px"></div></div>`;
        return `<div style="display:flex;align-items:center;gap:6px;font-size:9px;color:var(--muted);margin-bottom:3px"><span style="width:60px;flex-shrink:0">${s}</span>${bar}<span style="width:28px;text-align:right;color:var(--text);font-weight:600">${pct}%</span></div>`;
      }).join('')
    : '';

  // Verdict logic
  const riskHigh = prop.riskIndex > 40;
  const isBargain = costScore > 65 && talentScore > 60;
  const isExpensive = costScore < 25;
  let verdict, cls;
  if (riskHigh) {
    verdict = `⚠️ Elevated risk (${prop.riskIndex}/100). Thorough due diligence recommended before committing capital. ${prop.note}`;
    cls = 'risk';
  } else if (isBargain) {
    verdict = `💎 Strong value play — high talent availability at below-average cost. ${prop.note}`;
    cls = 'good';
  } else if (isExpensive) {
    verdict = `💰 Premium location — top-tier talent but high property and salary costs. Justify with productivity gains or brand positioning. ${prop.note}`;
    cls = 'caution';
  } else {
    verdict = `✓ Balanced profile. ${prop.note}`;
    cls = composite >= 65 ? 'good' : 'caution';
  }

  // Hiring time estimate
  const months = sHeadcount <= 20 ? '2–4' : sHeadcount <= 100 ? '4–9' : sHeadcount <= 500 ? '9–18' : '18–36';
  const annualCost = Math.round(r.salaryUSD * sHeadcount / 1000);

  const div = document.createElement('div');
  div.className = 'loc-summary visible';
  div.innerHTML = `
    <div class="loc-sum-title">📊 ${r.name} at a glance</div>
    <div class="loc-sum-row">👥 <span><strong>${(r.pool/1000).toFixed(0)}k</strong> tech workers · pool sufficiency ${poolSufficiency}%</span></div>
    <div class="loc-sum-row">💰 <span>Avg salary <strong>$${(r.salaryUSD/1000).toFixed(0)}k/yr</strong> · est. annual payroll for ${sHeadcount} people: <strong>~$${annualCost}k</strong></span></div>
    <div class="loc-sum-row">🏢 <span>Build cost <strong>$${prop.buildCost}/sqft</strong> · risk index <strong>${prop.riskIndex}/100</strong></span></div>
    <div class="loc-sum-row">⏱ <span>Est. hiring timeline for ${sHeadcount} roles: <strong>${months} months</strong></span></div>
    ${skillRows ? `<div style="margin-top:8px;margin-bottom:4px;font-size:9px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.07em">Skill availability</div>${skillRows}` : ''}
    <div class="loc-sum-verdict ${cls}">${verdict}</div>`;
  el.appendChild(div);
}

function renderSList(scored, maxC, maxPool) {
  const el = document.getElementById('sResultsList'); el.innerHTML = '';
  scored.forEach((r, idx) => {
    const col = scoreToColor(r.composite / maxC);
    const prop = r.prop;
    const isGem = r.composite >= 70 && prop.buildCost < 40 && prop.riskIndex < 35;
    const medal = idx < 3 ? ['🥇','🥈','🥉'][idx] + ' ' : '';
    const card = document.createElement('div');
    card.className = 's-card' + (sSelectedId === r.id ? ' sel' : '');
    card.id = 'sc-' + r.id;
    card.innerHTML = `
      <div class="s-card-top">
        <div>
          <div class="s-card-name">${medal}${r.name}${isGem ? ' 💎' : ''}</div>
          <div class="s-card-country">${r.country} · ${r.region.replace('-', ' ')}</div>
        </div>
        <div class="s-score-badge" style="background:${col}22;color:${col}">${r.composite}%</div>
      </div>
      <div class="s-tags">
        <span class="s-tag s-tag-talent">🧠 ${r.talentScore}%</span>
        <span class="s-tag s-tag-prop">🏢 $${prop.buildCost}/sqft</span>
        <span class="s-tag s-tag-cost">💰 $${(r.salaryUSD/1000).toFixed(0)}k sal</span>
        <span class="s-tag s-tag-risk">⚡ ${prop.riskIndex}/100</span>
        ${isGem ? '<span class="s-tag s-tag-gem">💎 Value gem</span>' : ''}
      </div>
      <div class="s-bar-wrap">
        <div class="s-bar-row"><div class="s-bar-label">Talent</div><div class="s-bar-track"><div class="s-bar-fill" style="width:${r.talentScore}%;background:var(--teal)"></div></div></div>
        <div class="s-bar-row"><div class="s-bar-label">Pool size</div><div class="s-bar-track"><div class="s-bar-fill" style="width:${Math.round(r.pool/maxPool*100)}%;background:var(--blue)"></div></div></div>
        <div class="s-bar-row"><div class="s-bar-label">Value</div><div class="s-bar-track"><div class="s-bar-fill" style="width:${r.costScore}%;background:var(--green)"></div></div></div>
        <div class="s-bar-row"><div class="s-bar-label">Safety</div><div class="s-bar-track"><div class="s-bar-fill" style="width:${r.safetyScore}%;background:var(--amber)"></div></div></div>
      </div>
      <div style="margin-top:6px;font-size:9px;color:var(--dim);line-height:1.5">${prop.note}</div>`;
    card.addEventListener('click', () => selectSRegion(r.id));
    el.appendChild(card);
  });
}

// ── Tour ──────────────────────────────────────────────────────────────────────
function flyTour(scored, maxC) {
  tourActive = true;
  const top = scored.slice(0, Math.min(3, scored.length));
  let i = 0;
  const tourBar = document.getElementById('tourBar');

  function next() {
    if (!tourActive) return;
    if (i >= top.length) {
      tourBar.style.display = 'none';
      tourActive = false;
      const bounds = L.latLngBounds(scored.map(r => [r.lat, r.lng])).pad(0.2);
      sMap.flyToBounds(bounds, { duration: 1.8, padding: [40, 40] });
      return;
    }
    const r = top[i];
    const medals = ['🥇 #1 Best match', '🥈 #2 Runner-up', '🥉 #3 Third choice'];
    document.getElementById('tourLabel').textContent = `${medals[i]}: ${r.name}, ${r.country} — ${r.composite}%`;
    tourBar.style.display = 'flex';
    sMap.flyTo([r.lat, r.lng], 6, { duration: 1.6, easeLinearity: 0.25 });
    const t1 = setTimeout(() => {
      if (!tourActive) return;
      sMarkers.find(m => {
        const ll = m.getLatLng();
        return Math.abs(ll.lat - r.lat) < 0.05 && Math.abs(ll.lng - r.lng) < 0.05;
      })?.openPopup();
      syncCanvas(sMap, sCanvas, document.getElementById('sMapLeaflet')); drawHeat();
    }, 1800);
    tourTimeouts.push(t1);
    i++;
    const t2 = setTimeout(next, 4200);
    tourTimeouts.push(t2);
  }
  next();
}

function skipTour() {
  tourActive = false;
  tourTimeouts.forEach(t => clearTimeout(t));
  tourTimeouts = [];
  const tourBar = document.getElementById('tourBar');
  if (tourBar) tourBar.style.display = 'none';
  if (sMarkers.length) {
    const bounds = L.latLngBounds(sMarkers.map(m => m.getLatLng())).pad(0.2);
    sMap.flyToBounds(bounds, { duration: 1.2, padding: [40, 40] });
  }
}
