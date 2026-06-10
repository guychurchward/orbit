import{P as z,n as C,p as P,e as w,i as D}from"./skills-CGUT3I5R.js";const S="orbit_profile";function h(){try{return JSON.parse(localStorage.getItem(S)||"{}")}catch{return{}}}function L(n){localStorage.setItem(S,JSON.stringify(n))}function Y(){return h()}let c=[],p={skills:[],positions:[],education:[],certifications:[],profile:[]},v=[],f=[];function q(n,t){const i=h();c=i.skills||[],n.innerHTML=`
    <div class="prof-wrap">
      <div class="prof-panel">

        <section class="prof-section">
          <div class="prof-section-title">👤 Personal details</div>
          <div class="avatar-area">
            <div class="avatar-circle" id="avatarCircle" title="Click to upload photo">
              ${i.avatar?`<img src="${i.avatar}" alt="avatar"/>`:"👤"}
              <input type="file" id="avatarInput" accept="image/*" style="display:none"/>
            </div>
            <div class="avatar-hint">Click the circle to upload a profile photo.<br/>Stored locally — never leaves your device.</div>
          </div>
          <div class="prof-row">
            <label class="prof-label">Your name</label>
            <input id="profName" class="prof-input" type="text" placeholder="e.g. Alex Johnson" value="${r(i.name||"")}"/>
          </div>
          <div class="prof-row">
            <label class="prof-label">Home postcode / ZIP</label>
            <input id="profZip" class="prof-input" type="text" placeholder="e.g. 94102 or SW1A 1AA" value="${r(i.zip||"")}"/>
          </div>
          <div class="prof-row">
            <label class="prof-label">Current title / headline</label>
            <input id="profTitle" class="prof-input" type="text" placeholder="e.g. Senior Software Engineer" value="${r(i.title||"")}"/>
          </div>
        </section>

        <section class="prof-section">
          <div class="prof-section-title">🚗 Commute preferences</div>
          <div class="prof-row">
            <label class="prof-label">Preferred transport</label>
            <div class="prof-transport-grid" id="profTransport">
              ${[["🚗","Car","car"],["🚌","Bus","bus"],["🚆","Train","train"],["🚶","Walk","walk"],["🚲","Cycle","cycle"]].map(([o,s,e])=>`<div class="prof-transport-btn${(i.transport||"car")===e?" active":""}" data-val="${e}">
                  <span class="ptb-icon">${o}</span><span class="ptb-label">${s}</span>
                </div>`).join("")}
            </div>
          </div>
          <div class="prof-row">
            <label class="prof-label">Max commute radius: <strong id="profRadiusVal">${i.radius||30} mi</strong></label>
            <input id="profRadius" type="range" min="5" max="100" step="5" value="${i.radius||30}" style="width:100%;margin-top:6px;accent-color:var(--blue)"/>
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
              ${["Full-time","Part-time","Contract","Remote"].map(o=>`<div class="prof-toggle${(i.jobTypes||["Full-time"]).includes(o)?" active":""}" data-val="${o}">${o}</div>`).join("")}
            </div>
          </div>
          <div class="prof-row">
            <label class="prof-label">Min salary (USD / yr): <strong id="profSalVal">$${((i.minSalary||0)/1e3).toFixed(0)}k</strong></label>
            <input id="profSal" type="range" min="0" max="250000" step="5000" value="${i.minSalary||0}" style="width:100%;margin-top:6px;accent-color:var(--blue)"/>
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
    </div>`,t.innerHTML=`
    <div style="font-size:11px;color:var(--blue)">👤 My Profile</div>
    <div style="font-size:11px;color:var(--muted)">Saved locally — auto-fills job search</div>`,k(),j(),g(),T()}function J(){p={skills:[],positions:[],education:[],certifications:[],profile:[]},v=[],f=[]}function T(){document.getElementById("accImportToggle").addEventListener("click",()=>{const n=document.getElementById("accImport"),t=document.querySelector("#accImportToggle .prof-acc-chevron"),i=n.classList.toggle("prof-acc-open");t.style.transform=i?"rotate(90deg)":""}),document.querySelectorAll(".prof-acc-tab").forEach(n=>{n.addEventListener("click",()=>{document.querySelectorAll(".prof-acc-tab").forEach(i=>i.classList.remove("active")),n.classList.add("active");const t=n.dataset.tab;document.getElementById("tabLinkedin").style.display=t==="linkedin"?"block":"none",document.getElementById("tabResume").style.display=t==="resume"?"block":"none"})}),document.getElementById("profTransport").addEventListener("click",n=>{const t=n.target.closest(".prof-transport-btn");t&&(document.querySelectorAll(".prof-transport-btn").forEach(i=>i.classList.remove("active")),t.classList.add("active"))}),document.getElementById("profRadius").addEventListener("input",n=>{document.getElementById("profRadiusVal").textContent=n.target.value+" mi"}),document.getElementById("profSal").addEventListener("input",n=>{document.getElementById("profSalVal").textContent="$"+(n.target.value/1e3).toFixed(0)+"k"}),document.getElementById("profJobTypes").addEventListener("click",n=>{const t=n.target.closest(".prof-toggle");t&&t.classList.toggle("active")}),document.getElementById("profDzSkillsInput").addEventListener("change",n=>b(n,"skills","Skills")),document.getElementById("profDzPositionsInput").addEventListener("change",n=>b(n,"positions","Positions")),document.getElementById("profDzEducationInput").addEventListener("change",n=>b(n,"education","Education")),document.getElementById("profDzCertsInput").addEventListener("change",n=>b(n,"certifications","Certs")),document.getElementById("profDzProfileInput").addEventListener("change",n=>b(n,"profile","Profile")),document.getElementById("profLiApplyBtn").addEventListener("click",N),document.getElementById("profLiCancelBtn").addEventListener("click",()=>{document.getElementById("profLiPreview").style.display="none",p={skills:[],positions:[],education:[],certifications:[],profile:[]},v=[],f=[]}),document.getElementById("profResumeInput").addEventListener("change",R),document.getElementById("profAddSkill").addEventListener("click",()=>{const n=document.getElementById("profSkillInput").value.trim();n&&(n.split(/[,;]+/).map(t=>t.trim()).filter(Boolean).forEach($),document.getElementById("profSkillInput").value="")}),document.getElementById("profSkillInput").addEventListener("keydown",n=>{n.key==="Enter"&&document.getElementById("profAddSkill").click()}),document.getElementById("avatarCircle").addEventListener("click",()=>document.getElementById("avatarInput").click()),document.getElementById("avatarInput").addEventListener("change",n=>{const t=n.target.files[0];if(!t)return;const i=new FileReader;i.onload=o=>{const s=o.target.result,e=h();L({...e,avatar:s});const l=document.getElementById("avatarCircle");let a=l.querySelector("img");a||(a=document.createElement("img"),a.alt="avatar",l.innerHTML="",l.appendChild(a)),a.src=s,g()},i.readAsDataURL(t)}),document.getElementById("profSaveBtn").addEventListener("click",M),document.getElementById("profClearBtn").addEventListener("click",()=>{confirm("Clear your entire profile?")&&(c=[],localStorage.removeItem(S),document.getElementById("profName").value="",document.getElementById("profZip").value="",document.getElementById("profTitle").value="",document.getElementById("profRadius").value=30,document.getElementById("profRadiusVal").textContent="30 mi",document.getElementById("profSal").value=0,document.getElementById("profSalVal").textContent="$0k",document.querySelectorAll(".prof-transport-btn").forEach((n,t)=>n.classList.toggle("active",t===0)),document.querySelectorAll(".prof-toggle").forEach(n=>n.classList.remove("active")),k(),g(),B("Profile cleared"))})}function b(n,t,i){const o=n.target.files[0];if(!o)return;const s=new FileReader;s.onload=e=>{try{p[t]=P(e.target.result),document.getElementById(`profDz${i}`).classList.add("prof-dz-loaded"),document.getElementById(`profDz${i}Ok`).style.display="block",O()}catch{E("Could not read "+o.name,"err")}},s.readAsText(o)}function O(){v=p.positions.map(e=>{const l=e["Company Name"]||e["company name"]||e.company||"",a=e.Title||e.title||e.position||"",d=e.Location||e.location||"",m=e["Started On"]||e["started on"]||e["start date"]||"",x=e["Finished On"]||e["finished on"]||e["end date"]||"",I=e.Description||e.description||"";return{company:l,title:a,location:d,startedOn:m,finishedOn:x,desc:I}}).filter(e=>e.company||e.title);const n=p.education.map(e=>({school:e["School Name"]||e["school name"]||e.school||"",degree:e["Degree Name"]||e["degree name"]||e.degree||"",field:e["Field Of Study"]||e["field of study"]||"",startYear:e["Start Date"]||e["start year"]||"",endYear:e["End Date"]||e["end year"]||e["graduation year"]||"",activities:e["Activities And Societies"]||"",notes:e.Notes||""})).filter(e=>e.school),t=p.certifications.map(e=>({name:e.Name||e.name||e["certification name"]||"",authority:e.Authority||e.authority||e["issuing organization"]||"",startedOn:e["Started On"]||e["started on"]||"",finishedOn:e["Finished On"]||e["finished on"]||e["expires on"]||"",licenseNum:e["License Number"]||e["license number"]||"",url:e.Url||e.url||""})).filter(e=>e.name);let i=null;if(p.profile.length){const e=p.profile[0];i={firstName:e["First Name"]||e["first name"]||"",lastName:e["Last Name"]||e["last name"]||"",headline:e.Headline||e.headline||"",location:e["Geo Location"]||e["geo location"]||e.location||"",summary:e.Summary||e.summary||""}}const o={};if(p.skills.forEach(e=>{const l=e.Name||e.name||e["skill name"]||e.skill||Object.values(e)[0]||"";if(l&&l.length>1&&l.length<80){const a=l.toLowerCase();o[a]||(o[a]={display:l,source:"Skills.csv"})}}),v.forEach(e=>{D(e.title).forEach(l=>{const a=l.toLowerCase();o[a]||(o[a]={display:l,source:"Inferred from: "+e.title.substring(0,30)})})}),f=Object.values(o).map(e=>({...e,on:!0})),!(v.length+n.length+t.length+f.length)){E("No data found — check the files match LinkedIn export format","err");return}E(`Parsed: ${v.length} positions · ${n.length} education · ${t.length} certs · ${f.length} skills`,"ok"),A(v,n,t,i,f),document.getElementById("profLiPreview").style.display="block",document.getElementById("profLiApplyBtn").disabled=!1}function A(n,t,i,o,s){const e=document.getElementById("profLiPreviewContent");if(e.innerHTML="",o&&(o.firstName||o.headline)&&e.insertAdjacentHTML("beforeend",`
      <div class="li-preview-section">
        <div class="li-preview-head">👤 Profile info</div>
        ${o.firstName?`<div class="li-preview-row"><span class="li-lbl">Name</span><span>${o.firstName} ${o.lastName}</span></div>`:""}
        ${o.headline?`<div class="li-preview-row"><span class="li-lbl">Headline</span><span>${r(o.headline)}</span></div>`:""}
        ${o.location?`<div class="li-preview-row"><span class="li-lbl">Location</span><span>${r(o.location)}</span></div>`:""}
        ${o.summary?`<div class="li-preview-row" style="align-items:flex-start"><span class="li-lbl">Summary</span><span style="font-size:10px;color:var(--muted);line-height:1.5">${r(o.summary.substring(0,200))}${o.summary.length>200?"…":""}</span></div>`:""}
      </div>`),n.length){const l=n.map(a=>`
      <div class="li-pos-card">
        <div class="li-pos-title">${r(a.title)}</div>
        <div class="li-pos-co">${r(a.company)}${a.location?" · "+r(a.location):""}</div>
        <div class="li-pos-dates">${y(a.startedOn)} – ${a.finishedOn?y(a.finishedOn):"Present"}</div>
        ${a.desc?`<div class="li-pos-desc">${r(a.desc.substring(0,180))}${a.desc.length>180?"…":""}</div>`:""}
      </div>`).join("");e.insertAdjacentHTML("beforeend",`
      <div class="li-preview-section">
        <div class="li-preview-head">💼 Work history (${n.length})</div>
        ${l}
      </div>`)}if(t.length){const l=t.map(a=>`
      <div class="li-pos-card">
        <div class="li-pos-title">${r(a.school)}</div>
        <div class="li-pos-co">${[a.degree,a.field].filter(Boolean).map(r).join(" · ")}</div>
        ${a.startYear||a.endYear?`<div class="li-pos-dates">${a.startYear||""}${a.endYear?" – "+a.endYear:""}</div>`:""}
        ${a.activities?`<div class="li-pos-desc">${r(a.activities.substring(0,120))}</div>`:""}
      </div>`).join("");e.insertAdjacentHTML("beforeend",`
      <div class="li-preview-section">
        <div class="li-preview-head">🎓 Education (${t.length})</div>
        ${l}
      </div>`)}if(i.length){const l=i.map(a=>`
      <div class="li-pos-card">
        <div class="li-pos-title">${r(a.name)}</div>
        ${a.authority?`<div class="li-pos-co">${r(a.authority)}</div>`:""}
        ${a.startedOn?`<div class="li-pos-dates">${y(a.startedOn)}${a.finishedOn?" – "+y(a.finishedOn):""}</div>`:""}
      </div>`).join("");e.insertAdjacentHTML("beforeend",`
      <div class="li-preview-section">
        <div class="li-preview-head">📜 Certifications (${i.length})</div>
        ${l}
      </div>`)}if(s.length){e.insertAdjacentHTML("beforeend",`
      <div class="li-preview-section">
        <div class="li-preview-head">🎯 Skills (${s.length}) — click to deselect</div>
        <div id="liSkillPillsWrap" style="display:flex;flex-wrap:wrap;gap:5px"></div>
      </div>`);const l=document.getElementById("liSkillPillsWrap");s.forEach(a=>{const d=document.createElement("div");d.className="prof-skill-pill",d.style.cursor="pointer",d.textContent=a.display,d.addEventListener("click",()=>{a.on=!a.on,d.style.opacity=a.on?"1":"0.35",d.style.textDecoration=a.on?"":"line-through"}),l.appendChild(d)})}e._education=t,e._certs=i,e._profileInfo=o}function N(){const n=document.getElementById("profLiPreviewContent"),t=n._education||[],i=n._certs||[],o=n._profileInfo;if(o){const a=document.getElementById("profName");!a.value&&(o.firstName||o.lastName)&&(a.value=[o.firstName,o.lastName].filter(Boolean).join(" "));const d=document.getElementById("profTitle");!d.value&&o.headline&&(d.value=o.headline);const m=document.getElementById("profZip");!m.value&&o.location&&(m.value=o.location)}f.filter(a=>a.on).forEach(a=>$(a.display));const e={...h(),positions:v,education:t,certifications:i,linkedInImportedAt:new Date().toISOString()};L(e),g();const l=f.filter(a=>a.on).length;E(`✓ Saved: ${v.length} positions, ${t.length} education, ${i.length} certs, ${l} skills`,"ok"),document.getElementById("profLiPreview").style.display="none",p={skills:[],positions:[],education:[],certifications:[],profile:[]},v=[],f=[],B("✓ LinkedIn profile imported")}async function R(n){const t=n.target.files[0];if(!t)return;const i=document.getElementById("profResumeStatus");i.textContent=`Reading ${t.name}…`,i.style.color="var(--muted)",document.getElementById("profResumeLabel").textContent="⏳ Extracting skills…";try{let o=await t.text();(o.includes("<?xml")||o.includes("<w:"))&&(o=o.replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim());const{skills:s}=await w(o.substring(0,4e3),"resume");if(!s.length)throw new Error("No skills found");s.forEach(e=>$(e.skill||e)),i.textContent=`✓ ${s.length} skills extracted from ${t.name}`,i.style.color="var(--green)"}catch{i.textContent="Could not extract skills — try a plain .txt file",i.style.color="var(--red)"}document.getElementById("profResumeLabel").textContent="📄 Choose file (PDF, DOC, TXT)",n.target.value=""}function $(n){const t=C(n);!t||c.some(i=>i.toLowerCase()===t.toLowerCase())||(c.push(t),k(),g())}function k(){const n=document.getElementById("profSkillPills");n.innerHTML="",c.forEach(t=>{const i=document.createElement("div");i.className="prof-skill-pill",i.innerHTML=`${t}<span class="remove">×</span>`,i.querySelector(".remove").addEventListener("click",()=>{c=c.filter(o=>o!==t),k(),g()}),n.appendChild(i)})}function j(){const n=document.getElementById("profPresets");z.forEach(t=>{const i=document.createElement("div");i.className="prof-preset-pill",i.textContent=t,i.addEventListener("click",()=>$(t)),n.appendChild(i)})}function M(){var s;const n=((s=document.querySelector(".prof-transport-btn.active"))==null?void 0:s.dataset.val)||"car",t=[...document.querySelectorAll(".prof-toggle.active")].map(e=>e.dataset.val),o={...h(),name:document.getElementById("profName").value.trim(),zip:document.getElementById("profZip").value.trim(),title:document.getElementById("profTitle").value.trim(),transport:n,radius:parseInt(document.getElementById("profRadius").value),minSalary:parseInt(document.getElementById("profSal").value),jobTypes:t,skills:c,savedAt:new Date().toISOString()};L(o),g(),B("✓ Profile saved")}function g(){var o;const n=document.getElementById("profSummary"),t=h();if(!t.name&&!t.zip&&!c.length&&!((o=t.positions)!=null&&o.length)){n.innerHTML='<div style="color:var(--muted);font-size:11px;text-align:center;padding:20px 0">No profile saved yet</div>';return}let i="";t.avatar&&(i+=`<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;padding-bottom:10px;border-bottom:1px solid var(--border)">
      <div class="prof-avatar-display"><img src="${t.avatar}" alt="avatar"/></div>
      <div>${t.name?`<div style="font-family:'Syne',sans-serif;font-weight:800;font-size:13px;color:var(--text)">${r(t.name)}</div>`:""}
      ${t.title?`<div style="font-size:10px;color:var(--muted);margin-top:2px">${r(t.title)}</div>`:""}</div>
    </div>`),t.name&&(i+=u("Name",r(t.name))),t.title&&(i+=u("Title",r(t.title))),t.zip&&(i+=u("Location",r(t.zip))),t.transport&&(i+=u("Transport",t.transport)),t.radius&&(i+=u("Radius",t.radius+" mi")),t.minSalary&&(i+=u("Min salary","$"+(t.minSalary/1e3).toFixed(0)+"k")),(t.jobTypes||[]).length&&(i+=u("Job types",t.jobTypes.join(", "))),c.length&&(i+=`<div class="ps-row" style="align-items:flex-start"><span class="ps-lbl">Skills</span><span class="ps-val" style="display:flex;flex-wrap:wrap;gap:3px">${c.map(s=>`<span class="prof-skill-tag">${r(s)}</span>`).join("")}</span></div>`),(t.positions||[]).length&&(i+=`<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border)">
      <div style="font-family:'Syne',sans-serif;font-weight:800;font-size:11px;color:var(--text);margin-bottom:10px">💼 Work history</div>
      <div class="wh-timeline">`,t.positions.forEach((s,e)=>{const l=!s.finishedOn,a=F(s.startedOn,s.finishedOn);i+=`<div class="wh-node ${l?"":"past"}">
        <div class="wh-role">${r(s.title)}</div>
        <div class="wh-co">${r(s.company)}${s.location?" · "+r(s.location):""}</div>
        <div class="wh-dates">
          <span>${y(s.startedOn)} – ${l?'<strong style="color:var(--teal)">Present</strong>':y(s.finishedOn)}</span>
          ${a?`<span class="wh-dur">${a}</span>`:""}
        </div>
      </div>`}),i+="</div></div>"),(t.education||[]).length&&(i+=`<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border)">
      <div style="font-family:'Syne',sans-serif;font-weight:800;font-size:11px;color:var(--text);margin-bottom:8px">🎓 Education</div>`,t.education.forEach(s=>{i+=`<div class="ps-pos">
        <div class="ps-pos-title">${r(s.school)}</div>
        <div class="ps-pos-co">${[s.degree,s.field].filter(Boolean).map(r).join(" · ")}</div>
        ${s.startYear||s.endYear?`<div class="ps-pos-dates">${s.startYear||""}${s.endYear?" – "+s.endYear:""}</div>`:""}
      </div>`}),i+="</div>"),(t.certifications||[]).length&&(i+=`<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border)">
      <div style="font-family:'Syne',sans-serif;font-weight:800;font-size:11px;color:var(--text);margin-bottom:8px">📜 Certifications</div>`,t.certifications.forEach(s=>{i+=`<div class="ps-pos">
        <div class="ps-pos-title">${r(s.name)}</div>
        ${s.authority?`<div class="ps-pos-co">${r(s.authority)}</div>`:""}
      </div>`}),i+="</div>"),t.savedAt&&(i+=`<div style="margin-top:12px;font-size:9px;color:var(--dim)">Last saved ${new Date(t.savedAt).toLocaleDateString()}</div>`),n.innerHTML=i}function u(n,t){return`<div class="ps-row"><span class="ps-lbl">${n}</span><span class="ps-val">${t}</span></div>`}function E(n,t){const i=document.getElementById("profImportStatus");i.textContent=n,i.style.color=t==="ok"?"var(--green)":t==="err"?"var(--red)":"var(--muted)"}function B(n){const t=document.getElementById("profStatus");t.textContent=n,setTimeout(()=>{t.textContent=""},2500)}function y(n){return n?n.replace(/(\d{4})-(\d{2})/,(t,i,o)=>(["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][parseInt(o)-1]||o)+" "+i):""}function F(n,t){if(!n)return"";const i=d=>{if(!d)return new Date;const m=d.match(/(\d{4})-(\d{2})/);if(m)return new Date(parseInt(m[1]),parseInt(m[2])-1);const x=d.match(/([A-Za-z]+)\s+(\d{4})/);if(x){const I=["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];return new Date(parseInt(x[2]),I.indexOf(x[1].toLowerCase()))}return new Date},o=i(n),s=i(t||""),e=(s.getFullYear()-o.getFullYear())*12+(s.getMonth()-o.getMonth());if(e<1)return"";if(e<12)return`${e}mo`;const l=Math.floor(e/12),a=e%12;return a?`${l}y ${a}mo`:`${l}y`}function r(n){return String(n||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}export{Y as getProfile,q as mount,J as unmount};
