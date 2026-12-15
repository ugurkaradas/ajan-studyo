(() => {
  const FALLBACK_NAMES = ['Kaan','Zeynep','Defne','Ece','Can','Selin','Emre','Burak','Mert','Elif'];
  const FALLBACK_ROLES = [
    'Genel Müdür','Sosyal Medya & Trend','Senaryo & İçerik','Görsel & UI/UX Tasarım',
    'Video Prodüksiyon','Kalite & Güvenlik','Yazılım & SaaS Mimarı','ERP & CRM Uzmanı',
    'B2B Satış & Müşteri','Finans & Analitik'
  ];
  const DEPTS = [
    ['Yönetim','#f59e0b'],['Medya & Stüdyo','#ec4899'],['Medya & Stüdyo','#ec4899'],
    ['Medya & Stüdyo','#ec4899'],['Medya & Stüdyo','#ec4899'],['Yazılım & SaaS','#38bdf8'],
    ['Yazılım & SaaS','#38bdf8'],['Yazılım & SaaS','#38bdf8'],['Satış & Finans','#10b981'],
    ['Satış & Finans','#10b981']
  ];
  const getNames = () => window.officeData?.names || FALLBACK_NAMES;
  const getRoles = () => window.officeData?.roles || FALLBACK_ROLES;

  let labelMode = 'names'; // 'names' | 'depts' | 'none'
  function updateSpotLabels() {
    const roles = getRoles();
    document.querySelectorAll('.spot').forEach((el, idx) => {
      if (labelMode === 'none') {
        el.style.visibility = 'hidden';
        return;
      }
      el.style.visibility = '';
      if (labelMode === 'depts') {
        const dept = DEPTS[idx]?.[0] || 'Genel';
        if (el.dataset.ultraRole !== dept) el.dataset.ultraRole = dept;
      } else {
        if (roles[idx] && el.dataset.ultraRole !== roles[idx]) el.dataset.ultraRole = roles[idx];
      }
      const st = window.liveRoom?.status?.(idx) || 'Çalışıyor';
      if (el.dataset.ultraCloud !== st) el.dataset.ultraCloud = st;
    });
  }
  const spotStyle = document.createElement('style');
  spotStyle.textContent = `
    .spot[data-ultra-role]::after{content:" (" attr(data-ultra-role) ")";opacity:.82;font-weight:400;margin-left:4px}
    .spot[data-ultra-cloud]::before{
      content:attr(data-ultra-cloud);
      position:absolute;
      left:50%;
      bottom:calc(100% + 8px);
      transform:translateX(-50%);
      width:auto !important;
      height:auto !important;
      min-width:max-content;
      padding:4px 11px;
      border-radius:10px;
      background:rgba(255,253,247,0.95);
      color:#0f172a;
      border:1.5px solid rgba(15,23,42,0.82);
      font:600 11px/1.25 system-ui,-apple-system,sans-serif;
      white-space:nowrap;
      box-shadow:0 4px 12px rgba(0,0,0,0.22);
      pointer-events:none;
    }
    #panel .task .bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px}
    #panel .task .bar > div{display:flex;align-items:center;gap:8px;flex:1;min-width:0}
    #panel .task .bar button{width:auto !important;flex:0 0 auto;padding:6px 12px}
  `;
  document.head.appendChild(spotStyle);
  updateSpotLabels();
  new MutationObserver(updateSpotLabels).observe(document.body, { childList: true, subtree: true, characterData: true });
  setInterval(updateSpotLabels, 800);
  const COLORS = {
    working: '#10b981',
    break: '#f59e0b',
    meeting: '#38bdf8'
  };

  // Inject styles
  const style = document.createElement('style');
  style.textContent = `
    #ultra-toggle-fab {
      position: fixed;
      right: 18px;
      top: 18px;
      z-index: 910;
      width: 38px;
      height: 38px;
      border-radius: 999px;
      background: rgba(18, 20, 26, 0.78);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border: 1px solid rgba(255, 255, 255, 0.14);
      color: #f1f5f9;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
      transition: all 0.18s ease;
    }
    #ultra-toggle-fab:hover, #ultra-toggle-fab.active {
      background: rgba(30, 41, 59, 0.92);
      border-color: rgba(56, 189, 248, 0.5);
    }
    #ultra-dock {
      position: fixed;
      right: 64px;
      top: 18px;
      z-index: 905;
      width: 250px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 10px 12px;
      border-radius: 16px;
      background: rgba(12, 16, 26, 0.82);
      backdrop-filter: blur(16px) saturate(1.4);
      -webkit-backdrop-filter: blur(16px) saturate(1.4);
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow: 0 12px 36px rgba(0, 0, 0, 0.45);
      color: #f1f5f9;
      font: 500 12px/1.2 system-ui, -apple-system, sans-serif;
      user-select: none;
    }
    #ultra-dock.hidden { display: none; }
    .ultra-group {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px;
      padding-bottom: 8px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    .ultra-group:last-child { border-bottom: none; padding-bottom: 0; }
    .ultra-btn {
      background: rgba(255, 255, 255, 0.06);
      color: #cbd5e1;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 10px;
      padding: 6px 10px;
      cursor: pointer;
      font: inherit;
      transition: all 0.18s ease;
    }
    .ultra-btn:hover { background: rgba(255, 255, 255, 0.14); color: #fff; }
    .ultra-btn.active {
      background: linear-gradient(135deg, rgba(56, 189, 248, 0.28), rgba(16, 185, 129, 0.28));
      border-color: rgba(56, 189, 248, 0.55);
      color: #fff;
      box-shadow: 0 0 12px rgba(56, 189, 248, 0.2);
    }
    #ultra-minimap {
      position: fixed;
      right: 18px;
      bottom: 18px;
      z-index: 900;
      width: 210px;
      padding: 10px 12px;
      border-radius: 16px;
      background: rgba(12, 16, 26, 0.76);
      backdrop-filter: blur(16px) saturate(1.4);
      -webkit-backdrop-filter: blur(16px) saturate(1.4);
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow: 0 12px 36px rgba(0, 0, 0, 0.45);
      color: #e2e8f0;
      font: 500 11px/1.3 system-ui, -apple-system, sans-serif;
    }
    #ultra-minimap.hidden { display: none; }
    .ultra-map-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
      font-weight: 600;
      letter-spacing: 0.02em;
      color: #f8fafc;
    }
    #ultra-map-canvas {
      width: 100%;
      height: 130px;
      border-radius: 10px;
      background: radial-gradient(circle at 50% 50%, rgba(30, 41, 59, 0.85), rgba(15, 23, 42, 0.95));
      border: 1px solid rgba(255, 255, 255, 0.08);
      display: block;
    }
    .ultra-legend {
      display: flex;
      justify-content: space-between;
      margin-top: 7px;
      font-size: 10px;
      color: #94a3b8;
    }
    .ultra-dot {
      display: inline-block;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      margin-right: 4px;
    }
  `;
  document.head.appendChild(style);

  // Clean monochrome SVG icons matching the studio toolbar
  const ico = (d) => `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:5px">${d}</svg>`;
  const ICONS = {
    sun: ico('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'),
    moon: ico('<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'),
    film: ico('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 4v16M17 4v16M2 12h20"/>'),
    coffee: ico('<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/>'),
    users: ico('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
    play: ico('<polygon points="5 3 19 12 5 21 5 3"/>'),
    video: ico('<polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/>'),
    volOff: ico('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>'),
    volOn: ico('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>'),
    map: ico('<polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>'),
    fs: ico('<path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>')
  };

  // Build Toggle Button & Dock Popover
  const fab = document.createElement('button');
  fab.id = 'ultra-toggle-fab';
  fab.title = 'Stüdyo Kontrolleri';
  fab.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>`;
  document.body.appendChild(fab);

  const dock = document.createElement('div');
  dock.id = 'ultra-dock';
  dock.className = 'hidden';
  fab.addEventListener('click', () => {
    const hidden = dock.classList.toggle('hidden');
    fab.classList.toggle('active', !hidden);
  });
  dock.innerHTML = `
    <div class="ultra-group" data-group="atmo">
      <button class="ultra-btn active" data-atmo="day" title="Gündüz Işığı">${ICONS.sun}Gündüz</button>
      <button class="ultra-btn" data-atmo="night" title="Gece Modu">${ICONS.moon}Gece</button>
      <button class="ultra-btn" data-atmo="studio" title="Stüdyo Işığı">${ICONS.film}Stüdyo</button>
    </div>
    <div class="ultra-group" data-group="cam">
      <button class="ultra-btn active" data-cam="overview">Genel</button>
      <button class="ultra-btn" data-cam="meeting">Toplantı</button>
      <button class="ultra-btn" data-cam="lounge">Dinlenme</button>
      <button class="ultra-btn" data-cam="wide">Geniş</button>
    </div>
    <div class="ultra-group">
      <button class="ultra-btn" id="ultra-coffee-btn" title="Rastgele Kahve Molası">${ICONS.coffee}Mola</button>
      <button class="ultra-btn" id="ultra-meet-btn" title="Toplantı Başlat / Bitir">${ICONS.users}Toplantı</button>
      <button class="ultra-btn" id="ultra-scenario-btn" title="Sabah Brifingi Senaryosu (B)">${ICONS.play}Senaryo</button>
      <button class="ultra-btn" id="ultra-tour-btn" title="Otomatik Kamera Turu (T)">${ICONS.video}Tur</button>
      <button class="ultra-btn" id="ultra-audio-btn" title="Ortam Sesi (A)">${ICONS.volOff}Ses</button>
      <button class="ultra-btn active" id="ultra-map-btn" title="Canlı Mini Harita (M)">${ICONS.map}Harita</button>
      <button class="ultra-btn active" id="ultra-label-btn" title="Etiket Modu (İsimler / Birimler / Gizli)">Etiket: İsimler</button>
      <button class="ultra-btn" id="ultra-fs-btn" title="Tam Ekran (F)" style="padding:6px 8px">${ICONS.fs.replace('margin-right:5px','margin-right:0')}</button>
    </div>
  `;
  document.body.appendChild(dock);

  // Build Mini-Map
  const minimap = document.createElement('div');
  minimap.id = 'ultra-minimap';
  minimap.innerHTML = `
    <div class="ultra-map-head">
      <span>Canlı Stüdyo Radarı</span>
      <span id="ultra-stats" style="color:#38bdf8;font-weight:600">10/10</span>
    </div>
    <canvas id="ultra-map-canvas" width="186" height="130"></canvas>
    <div class="ultra-legend">
      <span><i class="ultra-dot" style="background:${COLORS.working}"></i>Çalışıyor</span>
      <span><i class="ultra-dot" style="background:${COLORS.break}"></i>Mola</span>
      <span><i class="ultra-dot" style="background:${COLORS.meeting}"></i>Toplantı</span>
    </div>
  `;
  document.body.appendChild(minimap);

  // Atmosphere & Camera handlers
  dock.addEventListener('click', (e) => {
    const btn = e.target.closest('.ultra-btn');
    if (!btn || !window.liveRoom) return;
    if (btn.dataset.atmo) {
      dock.querySelectorAll('[data-atmo]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      window.liveRoom.setAtmosphere?.(btn.dataset.atmo);
    } else if (btn.dataset.cam) {
      dock.querySelectorAll('[data-cam]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      window.liveRoom.setCameraPreset?.(btn.dataset.cam);
    }
  });

  // Mini-map toggle
  const mapBtn = document.getElementById('ultra-map-btn');
  mapBtn.addEventListener('click', () => {
    const hidden = minimap.classList.toggle('hidden');
    mapBtn.classList.toggle('active', !hidden);
  });

  // Procedural Web Audio Ambient Soundscape
  let audioCtx = null, masterGain = null, audioOn = false;
  const audioBtn = document.getElementById('ultra-audio-btn');
  function toggleAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.0001;
      masterGain.connect(audioCtx.destination);

      // Warm ambient chord (Cmaj9 pad)
      [130.81, 164.81, 196.00, 246.94, 293.66].forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = freq;
        g.gain.value = 0.035 / (idx + 1);
        osc.connect(g);
        g.connect(masterGain);
        osc.start();
      });
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    audioOn = !audioOn;
    masterGain.gain.setTargetAtTime(audioOn ? 0.35 : 0.0001, audioCtx.currentTime, 0.4);
    audioBtn.innerHTML = (audioOn ? ICONS.volOn : ICONS.volOff) + 'Ses';
    audioBtn.classList.toggle('active', audioOn);
  }
  audioBtn.addEventListener('click', toggleAudio);

  // Mini-map render loop
  const canvas = document.getElementById('ultra-map-canvas');
  const ctx = canvas.getContext('2d');
  const statsEl = document.getElementById('ultra-stats');

  function drawMap() {
    requestAnimationFrame(drawMap);
    if (minimap.classList.contains('hidden') || !window.liveRoom?.snapshot) return;
    const list = window.liveRoom.snapshot();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Subtle grid
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let x = 23; x < canvas.width; x += 23) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
    }
    for (let y = 26; y < canvas.height; y += 26) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }

    let working = 0;
    for (const a of list) {
      const px = ((a.x + 6.5) / 13) * canvas.width;
      const py = ((a.z + 5.0) / 10) * canvas.height;
      const st = a.status || 'Çalışıyor';
      let col = COLORS.working;
      if (/Toplantı/i.test(st)) col = COLORS.meeting;
      else if (/Mola|Kahve|Yürüyor|Kalkıyor|Oturuyor|sohbet|okuyor|Teras|Dinlenme/i.test(st)) col = COLORS.break;
      else working++;

      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.stroke();

      ctx.fillStyle = 'rgba(241,245,249,0.88)';
      ctx.font = '9px system-ui, sans-serif';
      ctx.fillText(getNames()[a.i] || `#${a.i}`, px + 7, py + 3);
    }
    statsEl.textContent = `${working}/${list.length} Aktif`;
  }
  // Quick actions: random coffee break & meeting toggle
  document.getElementById('ultra-coffee-btn').addEventListener('click', () => {
    const lr = window.liveRoom;
    if (!lr?.eligible?.length) return;
    const idle = lr.eligible.filter(i => !lr.status(i));
    const pick = idle.length ? idle[Math.floor(Math.random() * idle.length)] : lr.eligible[0];
    lr.request?.(pick, 'coffee');
  });

  const meetBtn = document.getElementById('ultra-meet-btn');
  meetBtn.addEventListener('click', () => {
    const lr = window.liveRoom;
    if (!lr?.meet) return;
    lr.meet();
    meetBtn.classList.toggle('active', !!lr.meeting && !lr.ending);
  });

  // Auto-tour mode (cycles camera presets every 6s)
  let tourTimer = null, tourIdx = 0;
  const tourPresets = ['overview', 'meeting', 'lounge', 'wide'];
  const tourBtn = document.getElementById('ultra-tour-btn');
  tourBtn.addEventListener('click', () => {
    if (tourTimer) {
      clearInterval(tourTimer);
      tourTimer = null;
      tourBtn.classList.remove('active');
    } else {
      tourBtn.classList.add('active');
      tourTimer = setInterval(() => {
        tourIdx = (tourIdx + 1) % tourPresets.length;
        dock.querySelector(`[data-cam="${tourPresets[tourIdx]}"]`)?.click();
      }, 6000);
    }
  });

  // Scenario Mode: Morning Briefing (meeting -> camera -> end -> coffee break)
  const scenarioBtn = document.getElementById('ultra-scenario-btn');
  let scenarioRunning = false;
  scenarioBtn.addEventListener('click', () => {
    const lr = window.liveRoom;
    if (!lr || scenarioRunning) return;
    scenarioRunning = true;
    scenarioBtn.classList.add('active');
    if (!lr.meeting) lr.meet?.();
    dock.querySelector('[data-cam="meeting"]')?.click();
    setTimeout(() => {
      if (lr.meeting && !lr.ending) lr.meet?.();
      dock.querySelector('[data-cam="overview"]')?.click();
      const idle = (lr.eligible || []).filter(i => !lr.status(i));
      idle.slice(0, 2).forEach(i => lr.request?.(i, 'coffee'));
      scenarioRunning = false;
      scenarioBtn.classList.remove('active');
    }, 10000);
  });

  // Agent work/break stats tracker (shown in mini-map header)
  const agentStats = Array.from({ length: 10 }, () => ({ workSec: 0, breakSec: 0 }));
  setInterval(() => {
    if (!window.liveRoom?.snapshot) return;
    for (const a of window.liveRoom.snapshot()) {
      const s = agentStats[a.i];
      if (!s) continue;
      if (/Mola|Kahve|sohbet|okuyor|Teras|Dinlenme/i.test(a.status)) s.breakSec++;
      else s.workSec++;
    }
  }, 1000);

  // Label mode cycle: names -> depts -> none
  const labelBtn = document.getElementById('ultra-label-btn');
  labelBtn.addEventListener('click', () => {
    const order = ['names', 'depts', 'none'];
    const labels = { names: 'Etiket: İsimler', depts: 'Etiket: Birimler', none: 'Etiket: Gizli' };
    labelMode = order[(order.indexOf(labelMode) + 1) % order.length];
    labelBtn.textContent = labels[labelMode];
    labelBtn.classList.toggle('active', labelMode !== 'none');
    updateSpotLabels();
  });

  // Fullscreen toggle
  const fsBtn = document.getElementById('ultra-fs-btn');
  fsBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  });

  // Keyboard shortcuts (1-4 cameras, G/N/S atmosphere, M map, A audio, T tour, F fullscreen)
  window.addEventListener('keydown', (e) => {
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    const camMap = { '1': 'overview', '2': 'meeting', '3': 'lounge', '4': 'wide' };
    const atmoMap = { g: 'day', n: 'night', s: 'studio' };
    if (camMap[k]) dock.querySelector(`[data-cam="${camMap[k]}"]`)?.click();
    else if (atmoMap[k]) dock.querySelector(`[data-atmo="${atmoMap[k]}"]`)?.click();
    else if (k === 'm') mapBtn.click();
    else if (k === 'a') audioBtn.click();
    else if (k === 't') tourBtn.click();
    else if (k === 'b') scenarioBtn.click();
    else if (k === 'f') fsBtn.click();
  });

  // Mini-map click to focus agent
  canvas.style.cursor = 'pointer';
  canvas.title = 'Ajana odaklanmak için tıkla';
  canvas.addEventListener('click', (e) => {
    if (!window.liveRoom?.snapshot || !window.liveRoom?.focusAgent) return;
    const rect = canvas.getBoundingClientRect();
    const cx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const cy = (e.clientY - rect.top) * (canvas.height / rect.height);
    let best = -1, bestDist = 18;
    for (const a of window.liveRoom.snapshot()) {
      const px = ((a.x + 6.5) / 13) * canvas.width;
      const py = ((a.z + 5.0) / 10) * canvas.height;
      const d = Math.hypot(cx - px, cy - py);
      if (d < bestDist) { bestDist = d; best = a.i; }
    }
    if (best >= 0) {
      dock.querySelectorAll('[data-cam]').forEach(b => b.classList.remove('active'));
      window.liveRoom.focusAgent(best);
    }
  });

  // Task-to-animation bridge: when an ofis1 task is marked done, reward the agent with a coffee break
  let lastDoneCount = new Map();
  setInterval(() => {
    try {
      const raw = localStorage.getItem('ofis1');
      if (!raw || !window.liveRoom?.request) return;
      const tasks = JSON.parse(raw);
      if (!Array.isArray(tasks)) return;
      const counts = new Map();
      for (const t of tasks) {
        if (t && (t.done || t.status === 'done' || t.status === 'tamamlandi')) {
          const idx = typeof t.agent === 'number' ? t.agent : getNames().findIndex(n => n.toLowerCase() === String(t.agent || t.owner || '').toLowerCase());
          if (idx >= 0) counts.set(idx, (counts.get(idx) || 0) + 1);
        }
      }
      for (const [idx, c] of counts) {
        if (lastDoneCount.has(idx) && c > lastDoneCount.get(idx)) {
          if (window.liveRoom.eligible?.includes(idx) && !window.liveRoom.status(idx)) {
            window.liveRoom.request(idx, 'coffee');
          }
        }
      }
      lastDoneCount = counts;
    } catch {}
  }, 2000);

  // ============================================================================
  // Tabbed Agent Detail Drawer (Görevler / Takım İçi Konuşmalar / Geçmiş)
  // ============================================================================
  const CHAT_KEY = 'ofis_chat_v1';
  const DEFAULT_CHATS = {
    0: [{ from: 'Elif', text: 'Aylık SaaS MRR raporu hazır, onayına sundum.', time: '09:40' }, { from: 'Emre', text: 'E-Ticaret v2.4 canlıya alındı, performans stabil.', time: '10:15' }],
    1: [{ from: 'Defne', text: 'Instagram Reels & YouTube Shorts takvimini paylaştım.', time: '11:05' }],
    2: [{ from: 'Can', text: 'Lansman videosu senaryosu kurguya hazır.', time: '11:20' }],
    3: [{ from: 'Emre', text: 'Yeni CRM dashboard UI bileşenleri Figma’dan aktarıldı.', time: '12:10' }],
    4: [{ from: 'Zeynep', text: 'Stüdyo çekim ışıkları ve ses kaydı tamam.', time: '12:45' }],
    5: [{ from: 'Emre', text: 'CRM API güvenlik taraması temiz çıktı.', time: '13:05' }],
    6: [{ from: 'Burak', text: 'ERP e-fatura entegrasyon endpointleri test ortamında.', time: '13:20' }],
    7: [{ from: 'Mert', text: 'B2B müşteri ERP stok modülü için demo talep etti.', time: '13:35' }],
    8: [{ from: 'Burak', text: 'Müşteri demosu için test hesabı açıldı.', time: '13:50' }],
    9: [{ from: 'Kaan', text: 'Q4 reklam bütçesi ve SaaS abonelik projeksiyonunu güncelleyelim.', time: '14:00' }]
  };
  let chatStore = {};
  try { chatStore = JSON.parse(localStorage.getItem(CHAT_KEY) || 'null') || DEFAULT_CHATS; } catch { chatStore = DEFAULT_CHATS; }
  const saveChats = () => { try { localStorage.setItem(CHAT_KEY, JSON.stringify(chatStore)); } catch {} };

  const activityLog = Array.from({ length: 10 }, (_, i) => [{ time: '09:00', text: `${getNames()[i]} ofise giriş yaptı` }]);
  const prevStatus = Array(10).fill('');
  setInterval(() => {
    if (!window.liveRoom?.status) return;
    const now = new Date().toTimeString().slice(0, 5);
    for (let i = 0; i < 10; i++) {
      const st = window.liveRoom.status(i) || 'Çalışıyor';
      if (st !== prevStatus[i]) {
        if (prevStatus[i]) activityLog[i].unshift({ time: now, text: st });
        if (activityLog[i].length > 25) activityLog[i].pop();
        prevStatus[i] = st;
      }
    }
  }, 1500);

  const drawerStyle = document.createElement('style');
  drawerStyle.textContent = `
    #ultra-agent-drawer{position:fixed;top:18px;right:68px;bottom:18px;width:360px;max-width:calc(100vw - 90px);z-index:920;display:flex;flex-direction:column;border-radius:18px;background:rgba(14,17,24,.9);backdrop-filter:blur(18px) saturate(1.4);-webkit-backdrop-filter:blur(18px) saturate(1.4);border:1px solid rgba(255,255,255,.14);box-shadow:0 18px 48px rgba(0,0,0,.55);color:#f1f5f9;font:400 12.5px/1.4 system-ui,-apple-system,sans-serif;overflow:hidden}
    #ultra-agent-drawer.hidden{display:none}
    .uad-head{display:flex;align-items:center;gap:12px;padding:14px 16px;border-bottom:1px solid rgba(255,255,255,.1)}
    .uad-avatar{width:46px;height:46px;border-radius:50%;object-fit:cover;border:2px solid rgba(255,255,255,.2);flex-shrink:0}
    .uad-meta{flex:1;min-width:0}
    .uad-name{font:600 15px/1.2 system-ui,sans-serif;color:#fff;display:flex;align-items:center;gap:6px}
    .uad-dept{font:600 10px/1 system-ui,sans-serif;padding:3px 7px;border-radius:999px;border:1px solid currentColor}
    .uad-role{color:#94a3b8;font-size:11.5px;margin-top:2px}
    .uad-stats{color:#cbd5e1;font-size:11px;margin-top:4px;display:flex;gap:10px}
    .uad-close{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);color:#e2e8f0;width:28px;height:28px;border-radius:999px;cursor:pointer;display:flex;align-items:center;justify-content:center}
    .uad-close:hover{background:rgba(255,255,255,.18)}
    .uad-tabs{display:flex;gap:4px;padding:8px 12px;border-bottom:1px solid rgba(255,255,255,.08)}
    .uad-tab{flex:1;background:transparent;border:1px solid transparent;color:#94a3b8;padding:7px 8px;border-radius:10px;cursor:pointer;font:500 11.5px/1 system-ui,sans-serif;display:flex;align-items:center;justify-content:center;gap:5px}
    .uad-tab.active{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.14);color:#fff}
    .uad-body{flex:1;overflow-y:auto;padding:12px 14px;display:flex;flex-direction:column;gap:8px}
    .uad-card{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:10px 12px}
    .uad-form{display:flex;gap:6px;padding:10px 14px;border-top:1px solid rgba(255,255,255,.1);background:rgba(0,0,0,.2)}
    .uad-form input{flex:1;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);border-radius:10px;padding:7px 10px;color:#fff;font:inherit;outline:none}
    .uad-form button{background:#f97316;color:#fff;border:none;border-radius:10px;padding:7px 12px;font:600 11.5px/1 system-ui,sans-serif;cursor:pointer}
  `;
  document.head.appendChild(drawerStyle);

  const drawer = document.createElement('div');
  drawer.id = 'ultra-agent-drawer';
  drawer.className = 'hidden';
  document.body.appendChild(drawer);

  const IS_MERKEZ = location.pathname.startsWith('/merkez');
  let activeAgent = -1, activeCustom = null, activeTab = 'tasks';
  const fmtSec = (s) => `${Math.floor(s / 60)}dk ${s % 60}sn`;

  if (IS_MERKEZ) {
    minimap.classList.add('hidden');
    fab.style.display = 'none';
    const mzStyle = document.createElement('style');
    mzStyle.textContent = `
      body > nav:not(#mz-rail){display:none !important}
      #mz-brand{position:fixed;top:16px;left:16px;z-index:30;display:flex;align-items:center;gap:8px;padding:8px 16px;border-radius:999px;background:#231f1cef;border:1px solid #ffffff29;box-shadow:0 6px 24px #190e0326;backdrop-filter:blur(16px);color:#fff;font:600 14px/1 Segoe UI,system-ui,sans-serif;cursor:pointer}
      #mz-brand::before{content:'▶';color:#fd8f43;font-size:12px}
      #mz-rail{position:fixed;left:auto !important;right:16px !important;top:50% !important;transform:translateY(-50%) !important;width:auto !important;z-index:35;display:flex;flex-direction:column;gap:4px;padding:7px;border-radius:999px;background:#231f1cef;border:1px solid #ffffff29;box-shadow:0 6px 24px #190e0326;backdrop-filter:blur(16px)}
      #mz-rail button{width:38px;height:38px;padding:0;border-radius:999px;background:transparent;border:none;color:#f1f5f9;display:flex;align-items:center;justify-content:center;cursor:pointer}
      #mz-rail button:hover{background:#ffffff24}
      #mz-rail svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
      .pin.person[data-ultra-role]::after{content:" (" attr(data-ultra-role) ")";opacity:.8;font-weight:400;margin-left:3px}
      aside.mz-anchored{width:310px !important;max-height:360px !important;z-index:40 !important}
      aside.mz-anchored .mz-white{background:#fff !important;color:#111 !important;font-weight:600;text-align:center !important}
    `;
    document.head.appendChild(mzStyle);

    const brand = document.createElement('button');
    brand.id = 'mz-brand';
    brand.textContent = 'Merkez Ofis';
    brand.onclick = () => document.getElementById('reset')?.click();
    document.body.appendChild(brand);

    const rail = document.createElement('div');
    rail.id = 'mz-rail';
    const railItems = [
      ['Başlangıç açısı', 'M3 11 12 3 21 11V21H3Z', () => document.getElementById('reset')?.click()],
      ['Görevler', 'M4 5H20V21H4Z M8 3V7 M16 3V7 M8 12H16 M8 16H13', () => { resetAside(); document.getElementById('tasks')?.click(); }],
      ['Toplantı', 'M3 4H21V16H3Z M12 16V21 M8 21H16 M7 12L10 9L13 11L17 7', () => document.getElementById('meet')?.click()],
      ['Ekip · 20', 'M2 20Q2 13 9 13T16 20 M9 4A3.5 3.5 0 1 1 8.99 4 M16 5Q22 8 16 11 M17 14Q22 15 22 20', () => { resetAside(); document.getElementById('team')?.click(); }],
      ['Yakınlaştır', 'M5 12H19 M12 5V19', () => document.getElementById('in')?.click()],
      ['Uzaklaştır', 'M5 12H19', () => document.getElementById('out')?.click()],
      ['Masa yakın planı / Stüdyo', 'M3 6H15V18H3Z M15 10L21 7V17L15 14', () => document.getElementById('detail')?.click()],
      ['Etiketler', 'M3 7H9 M13 7H21 M3 17H13 M17 17H21 M9 5H13V9H9Z M13 15H17V19H13Z', () => document.getElementById('tags')?.click()]
    ];
    function resetAside() {
      const aside = document.querySelector('aside');
      if (aside) { aside.classList.remove('mz-anchored'); aside.style.left = ''; aside.style.top = ''; aside.style.right = '68px'; }
    }
    railItems.forEach(([label, path, fn]) => {
      const b = document.createElement('button');
      b.title = label;
      b.setAttribute('aria-label', label);
      b.innerHTML = `<svg viewBox="0 0 24 24"><path d="${path}"></path></svg>`;
      b.onclick = fn;
      rail.appendChild(b);
    });
    document.body.appendChild(rail);

    setInterval(() => {
      document.querySelectorAll('.pin.person').forEach(p => {
        if (p.title && p.dataset.ultraRole !== p.title) p.dataset.ultraRole = p.title;
      });
    }, 600);
  }

  const aiResults = {};
  let aiStatus = { hermes: false, comfy: null };
  fetch('/status').then(r => r.json()).then(s => { aiStatus = s; }).catch(() => {});

  function renderDrawer() {
    if (activeAgent < 0 && !activeCustom) return;
    const isCustom = !!activeCustom;
    const i = isCustom ? activeCustom.id : activeAgent;
    const names = getNames(), roles = getRoles(), portraits = window.officeData?.portraits || [];
    const name = isCustom ? activeCustom.name : names[i];
    const role = isCustom ? activeCustom.role : roles[i];
    const [dept, deptCol] = isCustom ? [activeCustom.dept || 'Merkez', '#38bdf8'] : (DEPTS[i] || ['Genel', '#94a3b8']);
    const st = isCustom ? (activeCustom.status || 'Çalışma yerinde') : (window.liveRoom?.status?.(i) || 'Çalışıyor');
    const stats = agentStats[i] || { workSec: 0, breakSec: 0 };
    const chatKey = isCustom ? 'mz_' + name : i;

    const tabIco = (d) => `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    let bodyHtml = '', formHtml = '';

    if (activeTab === 'tasks') {
      if (IS_MERKEZ) {
        let mzJobs = [];
        try { mzJobs = JSON.parse(localStorage.getItem('merkez.v1') || '[]'); } catch {}
        const mine = mzJobs.filter(j => Array.isArray(j.parts) && j.parts.some(k => k.id === i));
        bodyHtml = mine.length ? mine.map(j => {
          const part = j.parts.find(k => k.id === i);
          return `<div class="uad-card"><div style="font-weight:600;color:#fff">${j.title}</div><div style="font-size:11px;color:#94a3b8;margin-top:3px">${part?.done ? 'Tamamlandı' : 'Devam ediyor'}</div></div>`;
        }).join('') : '<div style="color:#94a3b8;text-align:center;padding:24px 0">Bu ajana atanmış görev yok.</div>';
      } else {
        const allJobs = window.officeData?.getJobs?.() || [];
        const mine = allJobs.filter(j => Number(j.agent) === i);
        bodyHtml = mine.length ? mine.map(j => `
          <div class="uad-card">
            <div style="font-weight:600;color:#fff">${j.title || 'Görev'}</div>
            <div style="font-size:11px;color:#94a3b8;margin-top:3px">${j.project || 'Genel'} · ${['Bekliyor','Çalışılıyor','Onay bekliyor','Tamamlandı'][j.state] || 'Aktif'}</div>
          </div>
        `).join('') : '<div style="color:#94a3b8;text-align:center;padding:24px 0">Bu ajana atanmış görev yok.</div>';
      }
      formHtml = `<form class="uad-form" id="uad-task-form"><input placeholder="${name} için yeni görev…" required><button type="submit">Ekle</button></form>`;
    } else if (activeTab === 'chat') {
      const msgs = chatStore[chatKey] || [];
      bodyHtml = msgs.length ? msgs.map(m => `
        <div class="uad-card">
          <div style="display:flex;justify-content:space-between;font-size:11px;color:#38bdf8;font-weight:600"><span>${m.from}</span><span style="color:#64748b">${m.time}</span></div>
          <div style="margin-top:4px;color:#e2e8f0">${m.text}</div>
        </div>
      `).join('') : '<div style="color:#94a3b8;text-align:center;padding:24px 0">Henüz takım içi konuşma yok.</div>';
      formHtml = `<form class="uad-form" id="uad-chat-form"><input placeholder="${name}’a takım notu yaz…" required><button type="submit">Gönder</button></form>`;
    } else if (activeTab === 'ai') {
      const res = aiResults[chatKey] || {};
      const stLine = `Hermes: ${aiStatus.hermes ? 'Aktif' : 'Yok'} · ComfyUI: ${aiStatus.comfy ? aiStatus.comfy : 'Kapalı'}`;
      bodyHtml = `
        <div class="uad-card" style="font-size:11px;color:#94a3b8;display:flex;justify-content:space-between"><span>AI Üretim Motoru</span><b style="color:#10b981">${stLine}</b></div>
        <textarea id="uad-ai-prompt" rows="3" placeholder="${name} (${role}) için metin taslağı veya görsel promptu yaz…" style="width:100%;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);border-radius:10px;padding:8px 10px;color:#fff;font:inherit;resize:vertical;outline:none">${res.prompt || ''}</textarea>
        <div style="display:flex;gap:6px">
          <button type="button" id="uad-hermes-btn" style="flex:1;background:#f97316;color:#fff;border:none;border-radius:10px;padding:8px 10px;font:600 11.5px/1 system-ui,sans-serif;cursor:pointer">Hermes Taslak</button>
          <button type="button" id="uad-comfy-btn" style="flex:1;background:rgba(56,189,248,.22);border:1px solid rgba(56,189,248,.5);color:#fff;border-radius:10px;padding:8px 10px;font:600 11.5px/1 system-ui,sans-serif;cursor:pointer">ComfyUI Görsel</button>
        </div>
        <div id="uad-ai-msg" style="font-size:11.5px;color:#cbd5e1">${res.msg || ''}</div>
        ${res.text ? `<div class="uad-card" style="white-space:pre-wrap;font-size:12px;color:#f1f5f9;max-height:220px;overflow:auto">${res.text.replace(/</g,'&lt;')}</div>` : ''}
        ${res.img ? `<img src="${res.img}" alt="ComfyUI Çıktı" style="width:100%;border-radius:10px;border:1px solid rgba(255,255,255,.14);cursor:pointer" onclick="window.open(this.src,'_blank')">` : ''}
      `;
    } else {
      const logs = (!isCustom && activityLog[i]) ? activityLog[i] : [{ time: new Date().toTimeString().slice(0, 5), text: `${name} • ${st}` }];
      bodyHtml = logs.map(l => `
        <div class="uad-card" style="display:flex;justify-content:space-between;align-items:center">
          <span>${l.text}</span><span style="font-size:11px;color:#64748b">${l.time}</span>
        </div>
      `).join('');
    }

    const peers = isCustom ? [] : DEPTS.map((d, idx) => d[0] === dept && idx !== i ? idx : -1).filter(idx => idx >= 0);
    const peersHtml = peers.length ? `<div style="display:flex;gap:4px;flex-wrap:wrap;padding:6px 12px;border-bottom:1px solid rgba(255,255,255,.08);align-items:center"><span style="font-size:10.5px;color:#94a3b8;margin-right:4px">Birim:</span>${peers.map(p => `<button class="uad-peer" data-peer="${p}" style="background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);color:#e2e8f0;border-radius:999px;padding:3px 9px;font:500 11px/1.2 system-ui,sans-serif;cursor:pointer">${names[p]}</button>`).join('')}</div>` : '';
    const avatarHtml = (!isCustom && portraits[i])
      ? `<img class="uad-avatar" src="${portraits[i]}" alt="${name}">`
      : `<div class="uad-avatar" style="display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.1);font:700 17px/1 system-ui,sans-serif;color:#fff">${(name || '?')[0]}</div>`;

    drawer.innerHTML = `
      <div class="uad-head">
        ${avatarHtml}
        <div class="uad-meta">
          <div class="uad-name">${name} <span class="uad-dept" style="color:${deptCol}">${dept}</span></div>
          <div class="uad-role">${role}</div>
          <div class="uad-stats"><span>Durum: <b style="color:#fff">${st}</b></span>${isCustom ? '' : `<span>Çalışma: ${fmtSec(stats.workSec)}</span>`}</div>
        </div>
        <button class="uad-close" id="uad-close" title="Kapat">✕</button>
      </div>
      ${peersHtml}
      <div class="uad-tabs">
        <button class="uad-tab ${activeTab==='tasks'?'active':''}" data-tab="tasks">${tabIco('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>')}Görevler</button>
        <button class="uad-tab ${activeTab==='chat'?'active':''}" data-tab="chat">${tabIco('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>')}Konuşma</button>
        <button class="uad-tab ${activeTab==='ai'?'active':''}" data-tab="ai">${tabIco('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>')}AI Üretim</button>
        <button class="uad-tab ${activeTab==='history'?'active':''}" data-tab="history">${tabIco('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>')}Geçmiş</button>
      </div>
      <div class="uad-body">${bodyHtml}</div>
      ${formHtml}
    `;

    drawer.querySelector('#uad-close').onclick = () => { drawer.classList.add('hidden'); activeAgent = -1; activeCustom = null; };
    drawer.querySelectorAll('.uad-peer').forEach(b => b.onclick = () => window.openAgentDrawer(Number(b.dataset.peer)));
    drawer.querySelectorAll('.uad-tab').forEach(b => b.onclick = () => { activeTab = b.dataset.tab; renderDrawer(); });
    drawer.querySelector('#uad-task-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = e.target.querySelector('input');
      const title = inp.value.trim();
      if (!title) return;
      if (IS_MERKEZ) {
        let mzJobs = [];
        try { mzJobs = JSON.parse(localStorage.getItem('merkez.v1') || '[]'); } catch {}
        mzJobs.unshift({ title, parts: [{ id: i, done: false }] });
        localStorage.setItem('merkez.v1', JSON.stringify(mzJobs));
      } else if (window.officeData?.getJobs) {
        window.officeData.getJobs().unshift({ id: crypto.randomUUID(), agent: i, project: dept, lang: 'TR', title, state: 1 });
        window.officeData.saveJobs?.();
        activityLog[i].unshift({ time: new Date().toTimeString().slice(0, 5), text: `Yeni görev: ${title}` });
      }
      renderDrawer();
    });
    drawer.querySelector('#uad-chat-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = e.target.querySelector('input');
      const text = inp.value.trim();
      if (!text) return;
      chatStore[chatKey] = chatStore[chatKey] || [];
      chatStore[chatKey].unshift({ from: 'Kaan (Müdür)', text, time: new Date().toTimeString().slice(0, 5) });
      saveChats();
      renderDrawer();
    });
    const runAI = async (mode) => {
      const promptEl = drawer.querySelector('#uad-ai-prompt');
      const msgEl = drawer.querySelector('#uad-ai-msg');
      const prompt = promptEl?.value?.trim();
      if (!prompt) { if (msgEl) msgEl.textContent = 'Lütfen bir görev veya görsel açıklaması yaz.'; return; }
      aiResults[chatKey] = { ...(aiResults[chatKey] || {}), prompt, msg: mode === 'draft' ? 'Hermes taslak üretiyor…' : 'ComfyUI görsel üretiyor…' };
      renderDrawer();
      try {
        const payload = mode === 'draft' ? `${name} (${dept} / ${role}) olarak yanıtla: ${prompt}` : prompt;
        const r = await fetch('/produce', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode, text: payload }) });
        const data = await r.json();
        if (!r.ok || data.error) throw Error(data.error || 'Üretim başarısız');
        if (mode === 'draft') {
          aiResults[chatKey] = { ...aiResults[chatKey], text: data.text, msg: 'Hermes taslağı hazır.' };
          renderDrawer();
        } else if (data.id) {
          const id = data.id;
          for (let tries = 0; tries < 40; tries++) {
            await new Promise(ok => setTimeout(ok, 1500));
            const cr = await fetch('/produce', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'check', id }) });
            const cdata = await cr.json();
            if (cdata.error) throw Error(cdata.error);
            if (cdata.url) {
              aiResults[chatKey] = { ...aiResults[chatKey], img: cdata.url, msg: 'ComfyUI görseli hazır.' };
              renderDrawer();
              return;
            }
          }
          throw Error('Görsel üretimi zaman aşımına uğradı.');
        }
      } catch (err) {
        aiResults[chatKey] = { ...(aiResults[chatKey] || {}), msg: 'Hata: ' + err.message };
        renderDrawer();
      }
    };
    drawer.querySelector('#uad-hermes-btn')?.addEventListener('click', () => runAI('draft'));
    drawer.querySelector('#uad-comfy-btn')?.addEventListener('click', () => runAI('image'));
  }

  window.openAgentDrawer = (idxOrObj) => {
    if (typeof idxOrObj === 'object' && idxOrObj) {
      activeCustom = idxOrObj;
      activeAgent = idxOrObj.id ?? 0;
    } else {
      activeCustom = null;
      activeAgent = Number(idxOrObj);
    }
    activeTab = 'tasks';
    drawer.classList.remove('hidden');
    drawer.style.left = '';
    drawer.style.top = '18px';
    drawer.style.right = '68px';
    drawer.style.bottom = '18px';
    drawer.style.maxHeight = '';
    renderDrawer();
  };

  // Open Agent Detail Drawer directly when clicking any agent's .spot (/) or .pin.person (/merkez)
  document.addEventListener('click', (e) => {
    const spot = e.target.closest?.('.spot');
    if (spot) {
      const spots = [...document.querySelectorAll('.spot')];
      const idx = spots.indexOf(spot);
      if (idx >= 0) window.openAgentDrawer(idx);
      return;
    }
    if (IS_MERKEZ) {
      const navBtn = e.target.closest?.('nav button');
      if (navBtn) {
        const aside = document.querySelector('aside');
        if (aside) { aside.classList.remove('mz-anchored'); aside.style.left = ''; aside.style.top = ''; aside.style.right = ''; }
        return;
      }
      const pin = e.target.closest?.('.pin.person');
      if (pin) {
        const pins = [...document.querySelectorAll('.pin.person')];
        const idx = pins.indexOf(pin);
        const rect = pin.getBoundingClientRect();
        const name = pin.textContent.trim();
        const role = pin.title || '';
        setTimeout(() => {
          const aside = document.querySelector('aside');
          let dept = 'Merkez', status = 'Çalışma yerinde';
          if (aside && !aside.hidden) {
            const pTxt = aside.querySelector('p')?.textContent || '';
            if (pTxt.includes('·')) dept = pTxt.split('·')[0].trim();
            status = aside.querySelector('small')?.textContent?.trim() || status;
            const left = Math.max(14, Math.min(window.innerWidth - 720, rect.left - 110));
            const top = Math.max(72, Math.min(window.innerHeight - 320, rect.bottom + 14));
            aside.classList.add('mz-anchored');
            aside.style.left = `${left}px`;
            aside.style.top = `${top}px`;
            aside.style.right = 'auto';
            if (!aside.querySelector('.mz-white')) {
              const give = document.createElement('button');
              give.className = 'mz-white';
              give.textContent = 'Kaan’a iş ver';
              give.onclick = () => { const inp = document.querySelector('form input'); if (inp) { inp.focus(); inp.placeholder = `${name} için iş yaz…`; } };
              aside.appendChild(give);
            }
          }
          window.openAgentDrawer({ id: idx, name, role, dept, status });
        }, 0);
      }
    }
  });

  // Inject "Detay & Konuşmalar" button into #panel.profile when opened
  const panelEl = document.getElementById('panel');
  if (panelEl) {
    new MutationObserver(() => {
      if (!panelEl.hidden && panelEl.classList.contains('profile') && !panelEl.querySelector('#uad-open-btn')) {
        const title = panelEl.querySelector('h2')?.textContent?.trim();
        const idx = getNames().findIndex(n => title?.includes(n));
        if (idx >= 0) {
          const btn = document.createElement('button');
          btn.id = 'uad-open-btn';
          btn.textContent = 'Görevler & Takım Konuşmaları';
          btn.style.marginTop = '6px';
          btn.onclick = () => window.openAgentDrawer(idx);
          panelEl.appendChild(btn);
        }
      }
    }).observe(panelEl, { childList: true });
  }
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !drawer.classList.contains('hidden')) { drawer.classList.add('hidden'); activeAgent = -1; } });

  drawMap();
})();
