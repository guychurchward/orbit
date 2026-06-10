import{e as Q,n as A}from"./skills-CGUT3I5R.js";import{s as F,a as M,d as W}from"./heatmap-BcifPHgs.js";const b=[{id:"sf",name:"San Francisco",country:"USA",region:"north-america",lat:37.77,lng:-122.4,pool:28e4,salaryUSD:155e3,colIndex:98,skills:{React:.97,JavaScript:.96,TypeScript:.95,Python:.96,AWS:.97,Docker:.92,Kubernetes:.93,ML:.97,Swift:.97,"React Native":.88,SQL:.88,Figma:.9,DevOps:.93}},{id:"nyc",name:"New York City",country:"USA",region:"north-america",lat:40.71,lng:-74.01,pool:21e4,salaryUSD:14e4,colIndex:96,skills:{React:.93,JavaScript:.94,Python:.91,SQL:.95,AWS:.9,Docker:.85,TypeScript:.88,Figma:.89,ML:.86}},{id:"seattle",name:"Seattle",country:"USA",region:"north-america",lat:47.6,lng:-122.33,pool:14e4,salaryUSD:148e3,colIndex:88,skills:{React:.92,JavaScript:.93,Python:.94,AWS:.97,Docker:.91,Kubernetes:.9,ML:.95,TypeScript:.91,SQL:.88}},{id:"austin",name:"Austin",country:"USA",region:"north-america",lat:30.27,lng:-97.74,pool:95e3,salaryUSD:125e3,colIndex:68,skills:{React:.91,JavaScript:.92,Python:.88,AWS:.88,Docker:.84,TypeScript:.86,SQL:.85}},{id:"toronto",name:"Toronto",country:"Canada",region:"north-america",lat:43.65,lng:-79.38,pool:11e4,salaryUSD:105e3,colIndex:70,skills:{React:.9,JavaScript:.91,Python:.89,AWS:.87,SQL:.88,TypeScript:.85,ML:.85}},{id:"london",name:"London",country:"UK",region:"europe",lat:51.5,lng:-.12,pool:2e5,salaryUSD:12e4,colIndex:90,skills:{React:.93,JavaScript:.94,Python:.9,AWS:.88,SQL:.9,TypeScript:.88,Figma:.88,Docker:.84}},{id:"berlin",name:"Berlin",country:"Germany",region:"europe",lat:52.52,lng:13.4,pool:95e3,salaryUSD:9e4,colIndex:72,skills:{React:.89,JavaScript:.9,Python:.87,Docker:.9,Kubernetes:.88,AWS:.83,TypeScript:.86,ML:.84}},{id:"amsterdam",name:"Amsterdam",country:"Netherlands",region:"europe",lat:52.37,lng:4.9,pool:7e4,salaryUSD:95e3,colIndex:80,skills:{React:.88,JavaScript:.89,Python:.85,AWS:.84,Docker:.86,TypeScript:.84}},{id:"warsaw",name:"Warsaw",country:"Poland",region:"europe",lat:52.23,lng:21.01,pool:85e3,salaryUSD:55e3,colIndex:50,skills:{JavaScript:.9,React:.87,"C#":.88,Python:.84,SQL:.87,Docker:.85}},{id:"prague",name:"Prague",country:"Czechia",region:"europe",lat:50.08,lng:14.44,pool:6e4,salaryUSD:52e3,colIndex:52,skills:{JavaScript:.88,React:.84,"C#":.87,Python:.82,SQL:.86,Docker:.83}},{id:"lisbon",name:"Lisbon",country:"Portugal",region:"europe",lat:38.72,lng:-9.14,pool:45e3,salaryUSD:48e3,colIndex:48,skills:{React:.84,JavaScript:.85,Python:.8,AWS:.76,Docker:.78}},{id:"barcelona",name:"Barcelona",country:"Spain",region:"europe",lat:41.39,lng:2.17,pool:55e3,salaryUSD:56e3,colIndex:58,skills:{React:.85,JavaScript:.86,Python:.81,SQL:.82}},{id:"stockholm",name:"Stockholm",country:"Sweden",region:"europe",lat:59.33,lng:18.07,pool:62e3,salaryUSD:88e3,colIndex:82,skills:{React:.9,JavaScript:.9,Python:.86,AWS:.84,Docker:.85,TypeScript:.86}},{id:"tallinn",name:"Tallinn",country:"Estonia",region:"europe",lat:59.44,lng:24.75,pool:22e3,salaryUSD:44e3,colIndex:42,skills:{React:.85,JavaScript:.86,Python:.81,Docker:.82}},{id:"bangalore",name:"Bengaluru",country:"India",region:"asia",lat:12.97,lng:77.59,pool:55e4,salaryUSD:22e3,colIndex:18,skills:{Python:.96,Java:.95,JavaScript:.91,React:.88,SQL:.94,AWS:.9,Docker:.87,ML:.93}},{id:"hyderabad",name:"Hyderabad",country:"India",region:"asia",lat:17.38,lng:78.49,pool:32e4,salaryUSD:19e3,colIndex:16,skills:{Python:.94,Java:.93,JavaScript:.88,SQL:.93,AWS:.87,ML:.9}},{id:"singapore",name:"Singapore",country:"Singapore",region:"asia",lat:1.35,lng:103.82,pool:88e3,salaryUSD:11e4,colIndex:95,skills:{Python:.9,JavaScript:.88,React:.86,AWS:.9,Docker:.88,SQL:.88,ML:.86}},{id:"tokyo",name:"Tokyo",country:"Japan",region:"asia",lat:35.68,lng:139.69,pool:18e4,salaryUSD:72e3,colIndex:82,skills:{JavaScript:.88,Python:.85,Java:.9,SQL:.9,React:.82,Docker:.82}},{id:"seoul",name:"Seoul",country:"S. Korea",region:"asia",lat:37.57,lng:126.98,pool:13e4,salaryUSD:65e3,colIndex:72,skills:{JavaScript:.89,Python:.87,Java:.88,React:.85,ML:.84}},{id:"beijing",name:"Beijing",country:"China",region:"asia",lat:39.9,lng:116.4,pool:4e5,salaryUSD:45e3,colIndex:55,skills:{Python:.93,Java:.92,JavaScript:.86,SQL:.91,"C++":.91,ML:.95}},{id:"saopaulo",name:"São Paulo",country:"Brazil",region:"latam",lat:-23.55,lng:-46.63,pool:16e4,salaryUSD:28e3,colIndex:30,skills:{JavaScript:.9,React:.87,Python:.82,SQL:.85,Java:.84}},{id:"bogota",name:"Bogotá",country:"Colombia",region:"latam",lat:4.71,lng:-74.07,pool:75e3,salaryUSD:22e3,colIndex:24,skills:{JavaScript:.87,React:.84,Python:.78,SQL:.82}},{id:"mexico",name:"Mexico City",country:"Mexico",region:"latam",lat:19.43,lng:-99.13,pool:95e3,salaryUSD:25e3,colIndex:28,skills:{JavaScript:.88,React:.85,Python:.8,SQL:.83}},{id:"lagos",name:"Lagos",country:"Nigeria",region:"africa",lat:6.52,lng:3.38,pool:55e3,salaryUSD:15e3,colIndex:15,skills:{JavaScript:.88,React:.84,Python:.78,SQL:.8}},{id:"nairobi",name:"Nairobi",country:"Kenya",region:"africa",lat:-1.29,lng:36.82,pool:38e3,salaryUSD:16e3,colIndex:16,skills:{JavaScript:.85,React:.8,Python:.76,SQL:.79}},{id:"cairo",name:"Cairo",country:"Egypt",region:"africa",lat:30.04,lng:31.24,pool:65e3,salaryUSD:14e3,colIndex:14,skills:{JavaScript:.87,Python:.82,React:.78,SQL:.81}},{id:"capetown",name:"Cape Town",country:"S. Africa",region:"africa",lat:-33.93,lng:18.42,pool:3e4,salaryUSD:25e3,colIndex:28,skills:{JavaScript:.84,React:.8,Python:.78,SQL:.8}}],u=e=>String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),D="orbit_recruiter";function y(){try{return JSON.parse(localStorage.getItem(D)||"{}")}catch{return{}}}function k(e){localStorage.setItem(D,JSON.stringify(e))}let s,h,w,x=[],S=[],g=[],m=[],B="all",R=null,d=[];function I(e,n){if(!n.length)return 0;let t=0,i=0;return n.forEach(({skill:a,weight:o})=>{const r=A(a);let l=e.skills[r];if(l===void 0){const c=Object.keys(e.skills).find(p=>p.toLowerCase()===r.toLowerCase());l=c?e.skills[c]:.3}t+=l*(o||1),i+=o||1}),i>0?Math.round(t/i*100):0}function q(e,n){return Math.round(n*(100-e.colIndex)/100)}function J(){return B==="all"?b:b.filter(e=>e.region===B)}function re(e,n){const t=y();d=t.offices||[],e.innerHTML=`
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
                ${t.avatar?`<img src="${t.avatar}" alt="avatar"/>`:"👤"}
                <input type="file" id="rAvatarInput" accept="image/*" style="display:none"/>
              </div>
              <div style="flex:1;display:flex;flex-direction:column;gap:5px">
                <input id="rProfName" class="s-input" type="text" placeholder="Your name" value="${u(t.name||"")}" style="font-size:11px;padding:5px 8px"/>
                <input id="rProfEmail" class="s-input" type="email" placeholder="Email" value="${u(t.email||"")}" style="font-size:11px;padding:5px 8px"/>
              </div>
            </div>
            <input id="rProfCompany" class="s-input" type="text" placeholder="Company name" value="${u(t.company||"")}" style="font-size:11px;padding:5px 8px;width:100%;margin-bottom:8px"/>
            <button id="rProfSaveBtn" style="width:100%;background:linear-gradient(135deg,var(--blue),#6366f1);color:#fff;border:none;border-radius:8px;padding:7px 0;font-family:'Syne',sans-serif;font-weight:800;font-size:11px;cursor:pointer">💾 Save profile</button>
            <div id="rProfStatus" style="font-size:10px;color:var(--green);height:14px;margin-top:5px;text-align:center"></div>
          </div>
        </div>

        <!-- ── Office locations accordion ── -->
        <div class="r-acc" id="rAccOffices">
          <div class="r-acc-header" id="rAccOfficesToggle">
            <span class="r-label" style="margin:0">🏢 My offices <span id="rOfficeCount" style="font-size:9px;color:var(--dim);font-weight:400">${d.length?`(${d.length})`:""}</span></span>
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
    </div>`,n.innerHTML=`
    <div style="font-size:11px;color:var(--muted)">Paste a job description → AI extracts skills → global talent heatmap updates</div>
    <div class="hdr-spacer"></div>
    <div style="display:flex;align-items:center;gap:6px;font-size:10px;color:var(--muted)">
      <div style="width:50px;height:6px;border-radius:3px;background:linear-gradient(to right,rgba(59,130,246,.4),#3b82f6,#a78bfa,#f59e0b,#22c55e)"></div>
      Low → High talent density
    </div>`,K(),G(),C(),E(),m=["React","JavaScript","Python","AWS","SQL"],$(),f(v())}function ce(){s&&(s.remove(),s=null),x=[],S=[],g=[],m=[],d=[]}function K(){s=L.map("recruiterMapLeaflet",{zoomControl:!0}).setView([20,10],2),L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:'© <a href="https://openstreetmap.org">OpenStreetMap</a>',maxZoom:10}).addTo(s),h=document.getElementById("recruiterMapCanvas"),w=h.getContext("2d");const e=()=>{F(s,h,document.getElementById("recruiterMapLeaflet")),O()};s.on("moveend zoomend resize",e),window.addEventListener("resize",e),setTimeout(e,200)}function G(){document.getElementById("rAccProfileToggle").addEventListener("click",()=>{const e=document.getElementById("rAccProfile").classList.toggle("r-acc-open");document.querySelector("#rAccProfileToggle .r-acc-chevron").style.transform=e?"rotate(90deg)":""}),document.getElementById("rAccOfficesToggle").addEventListener("click",()=>{const e=document.getElementById("rAccOffices").classList.toggle("r-acc-open");document.querySelector("#rAccOfficesToggle .r-acc-chevron").style.transform=e?"rotate(90deg)":""}),document.getElementById("rAvatarCircle").addEventListener("click",()=>document.getElementById("rAvatarInput").click()),document.getElementById("rAvatarInput").addEventListener("change",e=>{const n=e.target.files[0];if(!n)return;const t=new FileReader;t.onload=i=>{const a=document.getElementById("rAvatarCircle");let o=a.querySelector("img");if(!o){o=document.createElement("img"),o.alt="avatar",a.innerHTML="",a.appendChild(o);const l=document.createElement("input");l.type="file",l.id="rAvatarInput",l.accept="image/*",l.style.display="none",a.appendChild(l),l.addEventListener("change",c=>document.getElementById("rAvatarInput").dispatchEvent(new Event("change")))}o.src=i.target.result;const r=y();k({...r,avatar:i.target.result})},t.readAsDataURL(n)}),document.getElementById("rProfSaveBtn").addEventListener("click",()=>{const e=y();k({...e,name:document.getElementById("rProfName").value.trim(),email:document.getElementById("rProfEmail").value.trim(),company:document.getElementById("rProfCompany").value.trim()});const n=document.getElementById("rProfStatus");n.textContent="✓ Saved",setTimeout(()=>n.textContent="",2e3)}),document.getElementById("rAddOfficeBtn").addEventListener("click",T),document.getElementById("rOfficeCityInput").addEventListener("keydown",e=>{e.key==="Enter"&&T()}),document.getElementById("analyseBtn").addEventListener("click",ae),document.getElementById("jdFileInput").addEventListener("change",oe),document.getElementById("regionBtns").addEventListener("click",e=>{const n=e.target.closest(".rgn-btn");n&&(document.querySelectorAll("#regionBtns .rgn-btn").forEach(t=>t.classList.remove("active")),n.classList.add("active"),B=n.dataset.region,f(v()))}),document.getElementById("rAddSkillBtn").addEventListener("click",P),document.getElementById("rSkillInput").addEventListener("keydown",e=>{e.key==="Enter"&&P()})}async function Y(e){const n=`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(e)}&format=json&limit=1`,i=await(await fetch(n,{headers:{"Accept-Language":"en","User-Agent":"OrbitApp/1.0"}})).json();if(!i.length)throw new Error("Location not found");return{lat:parseFloat(i[0].lat),lng:parseFloat(i[0].lon),display:i[0].display_name.split(",").slice(0,2).join(", ")}}async function T(){const e=document.getElementById("rOfficeNameInput").value.trim(),n=document.getElementById("rOfficeCityInput").value.trim();if(!n)return;const t=document.getElementById("rOfficeStatus");t.textContent="Locating…",t.style.color="var(--muted)";try{const{lat:i,lng:a,display:o}=await Y(n),r={id:Date.now().toString(),name:e||o,city:o,lat:i,lng:a};d.push(r);const l=y();k({...l,offices:d}),document.getElementById("rOfficeNameInput").value="",document.getElementById("rOfficeCityInput").value="",t.textContent=`✓ ${r.name} added`,t.style.color="var(--green)",document.getElementById("rOfficeCount").textContent=`(${d.length})`,C(),E(),s.flyTo([i,a],Math.max(s.getZoom(),4),{duration:1})}catch{t.textContent="Could not find location — try a different city name",t.style.color="var(--red)"}}function _(e){d=d.filter(t=>t.id!==e);const n=y();k({...n,offices:d}),document.getElementById("rOfficeCount").textContent=d.length?`(${d.length})`:"",C(),E()}function C(){const e=document.getElementById("rOfficeList");e&&(e.innerHTML="",d.forEach(n=>{const t=document.createElement("div");t.style.cssText="display:flex;align-items:center;gap:6px;padding:6px 8px;background:var(--bg);border:1px solid var(--border);border-radius:8px;margin-bottom:5px",t.innerHTML=`<span style="font-size:14px">🏢</span>
      <div style="flex:1;min-width:0">
        <div style="font-family:'Syne',sans-serif;font-weight:800;font-size:11px;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${u(n.name)}</div>
        <div style="font-size:9px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${u(n.city)}</div>
      </div>
      <span class="r-office-remove" data-id="${n.id}" style="cursor:pointer;color:var(--dim);font-size:14px;flex-shrink:0" title="Remove">×</span>`,t.querySelector(".r-office-remove").addEventListener("click",i=>{i.stopPropagation(),_(n.id)}),t.addEventListener("click",()=>s==null?void 0:s.flyTo([n.lat,n.lng],6,{duration:1})),e.appendChild(t)}))}function E(){s&&(S.forEach(e=>s.removeLayer(e)),S=[],d.forEach(e=>{const n=V(e.lat,e.lng),t=L.divIcon({className:"",html:`<div style="display:flex;flex-direction:column;align-items:center;filter:drop-shadow(0 2px 6px rgba(0,0,0,.6))">
        <div style="background:#1c2128;border:2px solid var(--teal, #2dd4bf);border-radius:8px;padding:3px 6px;
          font-family:'Syne',sans-serif;font-weight:800;font-size:9px;color:#e6edf3;white-space:nowrap;
          box-shadow:0 0 10px rgba(45,212,191,.4)">
          🏢 ${u(e.name)}${n!==null?` <span style="color:#2dd4bf">${n}%</span>`:""}
        </div>
        <div style="width:2px;height:8px;background:var(--teal,#2dd4bf)"></div>
        <div style="width:8px;height:8px;border-radius:50%;background:var(--teal,#2dd4bf);box-shadow:0 0 8px rgba(45,212,191,.8)"></div>
      </div>`,iconSize:[120,36],iconAnchor:[60,36]}),i=L.marker([e.lat,e.lng],{icon:t,zIndexOffset:1e3}).addTo(s).bindTooltip(`<strong>${e.name}</strong><br/>${e.city}${n!==null?`<br/>Nearest talent score: <strong>${n}%</strong>`:""}`,{direction:"top",offset:[0,-38]});S.push(i)}))}function V(e,n){const t=v();if(!t.length)return null;let i=null,a=1/0;return b.forEach(o=>{const r=Math.hypot(o.lat-e,o.lng-n);r<a&&(a=r,i=o)}),i?I(i,t):null}function v(){return g.length?g:m.map(e=>({skill:e,weight:1}))}function P(){const e=document.getElementById("rSkillInput").value.trim();e&&(e.split(/[,;]+/).map(n=>n.trim()).filter(Boolean).forEach(n=>{const t=A(n);!t||m.some(i=>i.toLowerCase()===t.toLowerCase())||m.push(t)}),document.getElementById("rSkillInput").value="",$(),f(v()))}function $(){const e=document.getElementById("rSkillPills");e.innerHTML="",m.forEach(n=>{const t=document.createElement("div");t.className="r-skill-pill",t.innerHTML=`${n}<span class="remove">×</span>`,t.querySelector(".remove").addEventListener("click",()=>{m=m.filter(i=>i!==n),$(),f(v())}),e.appendChild(t)})}function O(){if(!s||!w)return;const n=J().map(t=>({lat:t.lat,lng:t.lng,score:I(t,g),pool:t.pool}));W(w,s,n,h)}function f(e){g=e,x.forEach(a=>s.removeLayer(a)),x=[];const t=J().map(a=>({...a,score:I(a,e),gem:q(a,I(a,e))})).sort((a,o)=>o.score-a.score),i=Math.max(...t.map(a=>a.score),1);t.forEach(a=>{const o=a.score/i,r=M(o),l=a.gem>60&&a.colIndex<55,c=Math.max(10,Math.min(28,Math.round(10+a.pool/55e4*18))),p=a.pool>=1e3?`${(a.pool/1e3).toFixed(0)}k`:a.pool,z=L.divIcon({className:"",html:`<div style="position:relative;width:${c}px;height:${c}px">
        <div style="width:${c}px;height:${c}px;border-radius:50%;background:${r};border:${l?"2px solid rgba(167,139,250,.8)":"1px solid rgba(0,0,0,.5)"};box-shadow:0 0 ${l?14:8}px ${r.replace(")",",0.55)").replace("rgb","rgba")};cursor:pointer;display:flex;align-items:center;justify-content:center">
          ${c>=16?`<span style="font-size:${c>=22?8:7}px;font-family:'Syne',sans-serif;font-weight:700;color:rgba(0,0,0,.7);line-height:1">${p}</span>`:""}
        </div>
      </div>`,iconSize:[c,c],iconAnchor:[c/2,c/2]}),N=L.marker([a.lat,a.lng],{icon:z}).addTo(s).on("mouseover",H=>Z(H,a,a.score,a.gem)).on("mouseout",X).on("click",()=>j(a.id));x.push(N)}),O(),ee(t),E()}function Z(e,n,t,i){const a=document.getElementById("mapTooltip");document.getElementById("ttName").textContent=`${n.name}, ${n.country}`,document.getElementById("ttScore").innerHTML=`🎯 <strong>Skill match: ${t}%</strong>`,document.getElementById("ttPool").innerHTML=`👥 <strong>${(n.pool/1e3).toFixed(0)}k</strong> developers`,document.getElementById("ttSal").innerHTML=`💰 Avg <strong>$${(n.salaryUSD/1e3).toFixed(0)}k/yr</strong>`,document.getElementById("ttCoL").innerHTML=`🏙️ Cost of living: <strong>${n.colIndex}</strong>/100`,document.getElementById("ttGem").innerHTML=i>60&&n.colIndex<55?"💎 <strong>Hidden gem!</strong>":"",a.style.display="block",document.addEventListener("mousemove",U)}function U(e){const n=document.getElementById("mapTooltip");n.style.left=e.clientX+16+"px",n.style.top=e.clientY-10+"px"}function X(){document.getElementById("mapTooltip").style.display="none",document.removeEventListener("mousemove",U)}function j(e){var t,i;R=e,document.querySelectorAll(".region-card").forEach(a=>a.classList.remove("sel")),(t=document.getElementById("rc-"+e))==null||t.classList.add("sel"),(i=document.getElementById("rc-"+e))==null||i.scrollIntoView({behavior:"smooth",block:"nearest"});const n=b.find(a=>a.id===e);n&&s.flyTo([n.lat,n.lng],Math.max(s.getZoom(),5),{duration:1})}function ee(e){var a;const n=document.getElementById("insightsList"),t=((a=e[0])==null?void 0:a.score)||100,i=Math.max(...e.map(o=>o.pool));n.innerHTML="",e.forEach(o=>{const r=o.score/t,l=M(r),c=o.gem>60&&o.colIndex<55,p=document.createElement("div");p.className="region-card"+(R===o.id?" sel":""),p.id="rc-"+o.id,p.innerHTML=`
      <div class="rc-top">
        <div>
          <div class="rc-name">${o.name}${c?" 💎":""}</div>
          <div class="rc-country">${o.country} · ${o.region.replace("-"," ")}</div>
        </div>
        <div class="rc-score" style="background:${l}22;color:${l}">${o.score}%</div>
      </div>
      <div class="rc-stats">
        <span class="rc-tag rc-tag-pool">👥 ${(o.pool/1e3).toFixed(0)}k devs</span>
        <span class="rc-tag rc-tag-sal">💰 $${(o.salaryUSD/1e3).toFixed(0)}k avg</span>
        <span class="rc-tag rc-tag-col">🏙️ CoL ${o.colIndex}/100</span>
        ${c?'<span class="rc-tag rc-tag-gem">💎 Hidden gem</span>':""}
      </div>
      <div class="rc-bar-wrap">
        <div class="rc-bar-row"><div class="rc-bar-label">Skill match</div><div class="rc-bar-track"><div class="rc-bar-fill" style="width:${o.score}%;background:${l}"></div></div></div>
        <div class="rc-bar-row"><div class="rc-bar-label">Talent pool</div><div class="rc-bar-track"><div class="rc-bar-fill" style="width:${Math.round(o.pool/i*100)}%;background:var(--blue)"></div></div></div>
        <div class="rc-bar-row"><div class="rc-bar-label">Value index</div><div class="rc-bar-track"><div class="rc-bar-fill" style="width:${o.gem}%;background:var(--purple)"></div></div></div>
      </div>`,p.addEventListener("click",()=>j(o.id)),n.appendChild(p)})}const te=["python","javascript","typescript","java","go","golang","rust","c++","c#","ruby","php","swift","kotlin","scala","r","matlab","perl","bash","shell","sql","html","css","react","vue","angular","svelte","next.js","nextjs","nuxt","gatsby","webpack","vite","tailwind","sass","scss","redux","graphql","rest","api","node.js","nodejs","express","fastify","django","flask","fastapi","spring","rails","laravel","asp.net",".net","grpc","kafka","rabbitmq","celery","machine learning","deep learning","nlp","llm","pytorch","tensorflow","keras","scikit-learn","pandas","numpy","spark","hadoop","airflow","dbt","mlflow","computer vision","reinforcement learning","data science","data engineering","etl","feature engineering","statistics","aws","gcp","azure","kubernetes","k8s","docker","terraform","ansible","helm","ci/cd","devops","sre","linux","unix","nginx","cloudformation","pulumi","jenkins","github actions","gitlab ci","datadog","prometheus","grafana","elasticsearch","redis","memcached","cdn","postgresql","postgres","mysql","mongodb","dynamodb","cassandra","snowflake","bigquery","redshift","databricks","sqlite","oracle","neo4j","firestore","ios","android","react native","flutter","swiftui","objective-c","xcode","cybersecurity","penetration testing","soc","siem","oauth","saml","zero trust","devsecops","iam","encryption","ssl","tls","agile","scrum","kanban","tdd","bdd","microservices","event-driven","distributed systems","system design","technical leadership","team lead","mentoring","cross-functional","stakeholder","product sense","roadmap","okr"];function ne(e){const n=e.toLowerCase(),t={};for(const a of te){const o=a.replace(/[.+*?[\](){}|^$\\]/g,"\\$&"),r=new RegExp(`\\b${o}\\b`,"g"),l=n.match(r);l&&(t[a]=(t[a]||0)+l.length)}const i=Object.values(t).reduce((a,o)=>a+o,0)||1;return Object.entries(t).sort((a,o)=>o[1]-a[1]).slice(0,20).map(([a,o])=>({skill:a,weight:Math.min(o/i*4,1)}))}async function ae(){const e=document.getElementById("jdInput").value.trim();if(!e)return;const n=document.getElementById("analyseBtn"),t=document.getElementById("analyseStatus");n.disabled=!0,document.getElementById("analyseBtnText").textContent="⟳ Analysing…",t.textContent="Scanning role description…",t.className="analyse-status thinking";let i=[],a=!1;try{i=(await Q(e,"jd")).skills||[],a=!0}catch{}if(i.length||(i=ne(e)),!i.length){t.textContent="No recognisable skills found in the description",t.className="analyse-status err",n.disabled=!1,document.getElementById("analyseBtnText").textContent="✦ Analyse with AI";return}g=i.map(o=>({...o,skill:A(o.skill)})),ie(g),f(g),t.textContent=`✓ ${i.length} skills mapped${a?" via AI":""}`,t.className="analyse-status ok",document.getElementById("insightsTitle").textContent="Best regions for this role",document.getElementById("insightsSub").textContent=`${i.length} skills mapped`,n.disabled=!1,document.getElementById("analyseBtnText").textContent="✦ Analyse with AI"}function ie(e){document.getElementById("extractedSkillsWrap").style.display="block";const n=document.getElementById("extractedSkills");n.innerHTML="",e.forEach(({skill:t,weight:i})=>{const a=document.createElement("div");a.className="ext-skill",a.innerHTML=`${t}<span class="w">${Math.round(i*100)}%</span>`,n.appendChild(a)})}async function oe(e){const n=e.target.files[0];if(!n)return;const t=document.getElementById("jdFileStatus");t.textContent=`Reading ${n.name}…`,t.className="jd-file-status loading";try{let i=await n.text();(i.includes("<?xml")||i.includes("<w:"))&&(i=i.replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim()),document.getElementById("jdInput").value=i.substring(0,4e3),t.textContent=`✓ ${n.name} loaded — click Analyse`,t.className="jd-file-status ok"}catch{t.textContent="Could not read file — try .txt",t.className="jd-file-status err"}e.target.value=""}export{re as mount,ce as unmount};
