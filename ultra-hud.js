(() => {
  const NAMES = [
    'Kaan (Koordinatör)', 'Emre (Kod & Mimari)', 'Defne (Tasarım)',
    'Zeynep (Trend araştırması)', 'Mert (Veri & Analiz)', 'Kerem (Güvenlik)',
    'Elif (İçerik)', 'Burak (Altyapı)', 'Selin (Test & QA)', 'Deniz (Yayın & Kurgu)'
  ];
  const TR_MAP = {
    Atlas: ['Kaan', 'Koordinatör'], Vega: ['Emre', 'Kod & Mimari'], Luna: ['Defne', 'Tasarım'],
    Nova: ['Zeynep', 'Trend araştırması'], Orion: ['Mert', 'Veri & Analiz'], Kaya: ['Kerem', 'Güvenlik'],
    Maya: ['Elif', 'İçerik'], Titan: ['Burak', 'Altyapı'], Echo: ['Selin', 'Test & QA'],
    Mira: ['Deniz', 'Yayın & Kurgu'], Pixel: ['Ece', 'Görsel Tasarım'], Max: ['Can', 'Kamera & Kurgu']
  };
  function updateSpotLabels() {
    document.querySelectorAll('.spot').forEach((el, idx) => {
      if (!el.dataset.baseName) {
        const raw = el.textContent.trim().split(' (')[0].trim();
        if (TR_MAP[raw]) el.dataset.baseName = raw;
      }
      const base = el.dataset.baseName;
      if (!base) return;
      const [trName, role] = TR_MAP[base];
      if (el.dataset.ultraRole !== role) el.dataset.ultraRole = role;
      const st = window.liveRoom?.status?.(idx) || 'Çalışıyor';
      if (el.dataset.ultraCloud !== st) el.dataset.ultraCloud = st;
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (node.nodeValue.trim().length > 0) {
          if (node.nodeValue.trim() !== trName) node.nodeValue = trName;
          break;
        }
      }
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
    #ultra-dock {
      position: fixed;
      left: 18px;
      bottom: 18px;
      z-index: 900;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      border-radius: 16px;
      background: rgba(12, 16, 26, 0.72);
      backdrop-filter: blur(16px) saturate(1.4);
      -webkit-backdrop-filter: blur(16px) saturate(1.4);
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow: 0 12px 36px rgba(0, 0, 0, 0.42);
      color: #f1f5f9;
      font: 500 12px/1.2 system-ui, -apple-system, sans-serif;
      user-select: none;
    }
    .ultra-group {
      display: flex;
      align-items: center;
      gap: 4px;
      padding-right: 8px;
      border-right: 1px solid rgba(255, 255, 255, 0.12);
    }
    .ultra-group:last-child { border-right: none; padding-right: 0; }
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

  // Build Dock
  const dock = document.createElement('div');
  dock.id = 'ultra-dock';
  dock.innerHTML = `
    <div class="ultra-group" data-group="atmo">
      <button class="ultra-btn active" data-atmo="day" title="Gündüz Işığı">☀️ Gündüz</button>
      <button class="ultra-btn" data-atmo="night" title="Gece Modu">🌙 Gece</button>
      <button class="ultra-btn" data-atmo="studio" title="Stüdyo Işığı">🎬 Stüdyo</button>
    </div>
    <div class="ultra-group" data-group="cam">
      <button class="ultra-btn active" data-cam="overview">Genel</button>
      <button class="ultra-btn" data-cam="meeting">Toplantı</button>
      <button class="ultra-btn" data-cam="lounge">Dinlenme</button>
      <button class="ultra-btn" data-cam="wide">Geniş</button>
    </div>
    <div class="ultra-group">
      <button class="ultra-btn" id="ultra-coffee-btn" title="Rastgele Kahve Molası">☕ Mola</button>
      <button class="ultra-btn" id="ultra-meet-btn" title="Toplantı Başlat / Bitir">📢 Toplantı</button>
      <button class="ultra-btn" id="ultra-scenario-btn" title="Sabah Brifingi Senaryosu (B)">🚀 Senaryo</button>
      <button class="ultra-btn" id="ultra-tour-btn" title="Otomatik Kamera Turu (T)">🎥 Tur</button>
      <button class="ultra-btn" id="ultra-audio-btn" title="Ortam Sesi (A)">🔇 Ses</button>
      <button class="ultra-btn active" id="ultra-map-btn" title="Canlı Mini Harita (M)">🗺️ Harita</button>
      <button class="ultra-btn" id="ultra-fs-btn" title="Tam Ekran (F)">⛶</button>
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
    audioBtn.textContent = audioOn ? '🔊 Ses' : '🔇 Ses';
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

      ctx.fillStyle = 'rgba(241,245,249,0.85)';
      ctx.font = '9px system-ui, sans-serif';
      ctx.fillText(NAMES[a.i] || `#${a.i}`, px + 7, py + 3);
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
          const idx = typeof t.agent === 'number' ? t.agent : NAMES.findIndex(n => n.toLowerCase() === String(t.agent || t.owner || '').toLowerCase());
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

  drawMap();
})();
