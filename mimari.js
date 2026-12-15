(async () => {
  const T = THREE, V = T.Vector3, Q = T.Quaternion, pi = Math.PI;
  const canvas = document.getElementById('scene-canvas');
  const labelsLayer = document.getElementById('labels-layer');
  const gpu = new T.WebGLRenderer({ canvas, antialias: true });
  gpu.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  gpu.setSize(window.innerWidth, window.innerHeight, false);
  gpu.shadowMap.enabled = true;
  gpu.shadowMap.type = T.PCFSoftShadowMap;
  gpu.toneMapping = T.ACESFilmicToneMapping;
  gpu.toneMappingExposure = 1.08;

  const scene = new T.Scene();
  scene.background = new T.Color(0x131720);
  scene.fog = new T.Fog(0x131720, 32, 70);

  const camera = new T.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.2, 120);
  const camTarget = new V(0, 0.8, 0);
  const camGoalPos = new V(0, 15.5, 19.5);
  const camGoalTarget = new V(0, 0.8, 0);
  camera.position.copy(camGoalPos);
  camera.lookAt(camTarget);

  // Lighting
  const hemi = new T.HemisphereLight(0xfff5ea, 0x3b322c, 1.15);
  scene.add(hemi);
  const sun = new T.DirectionalLight(0xffe6cc, 1.65);
  sun.position.set(-10, 16, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0005;
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 14, bottom: -14, near: 1, far: 45 });
  scene.add(sun);
  const rim = new T.DirectionalLight(0x7dd3fc, 0.45);
  rim.position.set(12, 8, -10);
  scene.add(rim);

  const atmoModes = ['day', 'night', 'studio'];
  let atmoIdx = 0;
  function setAtmosphere(mode) {
    if (mode === 'night') {
      scene.background.setHex(0x090d16); scene.fog.color.setHex(0x090d16);
      hemi.color.setHex(0x3b4d7a); hemi.groundColor.setHex(0x111522); hemi.intensity = 0.7;
      sun.color.setHex(0x6c8cff); sun.intensity = 0.65;
      rim.color.setHex(0x38bdf8); rim.intensity = 1.0;
      gpu.toneMappingExposure = 0.95;
    } else if (mode === 'studio') {
      scene.background.setHex(0x16161d); scene.fog.color.setHex(0x16161d);
      hemi.color.setHex(0xffffff); hemi.groundColor.setHex(0x2a262c); hemi.intensity = 1.05;
      sun.color.setHex(0xfff0dd); sun.intensity = 1.9;
      rim.color.setHex(0xf472b6); rim.intensity = 0.8;
      gpu.toneMappingExposure = 1.15;
    } else {
      scene.background.setHex(0x131720); scene.fog.color.setHex(0x131720);
      hemi.color.setHex(0xfff5ea); hemi.groundColor.setHex(0x3b322c); hemi.intensity = 1.15;
      sun.color.setHex(0xffe6cc); sun.intensity = 1.65;
      rim.color.setHex(0x7dd3fc); rim.intensity = 0.45;
      gpu.toneMappingExposure = 1.08;
    }
  }

  // Materials
  const floorMat = new T.MeshStandardMaterial({ color: 0xe6dfd5, roughness: 0.78, metalness: 0.04 });
  const woodMat = new T.MeshStandardMaterial({ color: 0xc99c6b, roughness: 0.62 });
  const darkWoodMat = new T.MeshStandardMaterial({ color: 0x3b2d23, roughness: 0.65 });
  const wallMat = new T.MeshStandardMaterial({ color: 0xd7cfc4, roughness: 0.85 });
  const frameMat = new T.MeshStandardMaterial({ color: 0x1b1e24, metalness: 0.55, roughness: 0.35 });
  const glassMat = new T.MeshStandardMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.16, roughness: 0.1, metalness: 0.15, depthWrite: false, side: T.DoubleSide });
  const screenMat = new T.MeshStandardMaterial({ color: 0x1e293b, emissive: 0x0ea5e9, emissiveIntensity: 0.32, roughness: 0.25 });
  const chairMat = new T.MeshStandardMaterial({ color: 0x26262a, roughness: 0.75 });
  const rugMat = new T.MeshStandardMaterial({ color: 0x8ea184, roughness: 0.95 });

  function box(parent, w, h, d, mat, x = 0, y = 0, z = 0, shadow = true) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = shadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  // Main Floor (24m x 15m)
  const floor = box(scene, 24, 0.2, 15, floorMat, 0, -0.1, 0, false);
  floor.receiveShadow = true;

  // Back Architectural Wall with Wood Slats
  box(scene, 24, 3.2, 0.25, wallMat, 0, 1.6, -7.5);
  for (let x = -11.5; x <= 11.5; x += 0.35) {
    box(scene, 0.08, 3.0, 0.06, darkWoodMat, x, 1.55, -7.35, false);
  }

  // 4 Glass-Walled Rooms
  // Left-Back: Yönetim & Toplantı (x: -11.5..-4.2, z: -7.2..-0.8)
  // Right-Back: Yazılım & SaaS & ERP (x: -3.8..11.5, z: -7.2..-0.8)
  // Left-Front: Medya & YouTube Stüdyosu (x: -11.5..1.8, z: 0.8..7.2)
  // Right-Front: Satış & Finans (x: 2.2..11.5, z: 0.8..7.2)
  function addGlassWall(x1, z1, x2, z2, accentHex) {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const g = new T.Group();
    g.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
    g.rotation.y = Math.atan2(x2 - x1, z2 - z1) - pi / 2;
    box(g, 0.06, 2.3, 0.06, frameMat, -len / 2, 1.15, 0);
    box(g, 0.06, 2.3, 0.06, frameMat, len / 2, 1.15, 0);
    box(g, len, 0.06, 0.06, frameMat, 0, 2.27, 0);
    box(g, len, 0.05, 0.06, frameMat, 0, 0.025, 0);
    const gl = new T.Mesh(new T.BoxGeometry(len - 0.06, 2.18, 0.02), glassMat);
    gl.position.set(0, 1.14, 0);
    g.add(gl);
    const strip = new T.Mesh(new T.BoxGeometry(len, 0.025, 0.03), new T.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0.7 }));
    strip.position.set(0, 2.31, 0);
    g.add(strip);
    scene.add(g);
  }

  // Room glass dividers (leaving wide doorways into central corridor z: -0.8..0.8)
  addGlassWall(-4.0, -7.2, -4.0, -0.8, 0xf59e0b); // Yönetim | Yazılım
  addGlassWall(-11.5, -0.8, -5.8, -0.8, 0xf59e0b); // Yönetim front
  addGlassWall(-2.0, -0.8, 11.5, -0.8, 0x38bdf8); // Yazılım front
  addGlassWall(2.0, 0.8, 2.0, 7.2, 0x10b981); // Medya | Satış
  addGlassWall(-11.5, 0.8, -1.5, 0.8, 0xec4899); // Medya front
  addGlassWall(3.8, 0.8, 11.5, 0.8, 0x10b981); // Satış front

  // Area rugs
  box(scene, 6.2, 0.015, 5.2, rugMat, -7.8, 0.008, -4.0, false);
  box(scene, 13.0, 0.015, 5.2, rugMat, 3.8, 0.008, -4.0, false);
  box(scene, 11.5, 0.015, 5.2, rugMat, -4.8, 0.008, 4.0, false);
  box(scene, 7.8, 0.015, 5.2, rugMat, 6.8, 0.008, 4.0, false);

  // Decorative plants
  const potMat = new T.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.7 });
  const leafMat = new T.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.6 });
  function addPlant(x, z) {
    const p = new T.Group(); p.position.set(x, 0, z);
    const pot = new T.Mesh(new T.CylinderGeometry(0.26, 0.2, 0.45, 14), potMat);
    pot.position.y = 0.225; pot.castShadow = true; p.add(pot);
    for (let i = 0; i < 5; i++) {
      const leaf = new T.Mesh(new T.ConeGeometry(0.22, 0.7, 7), leafMat);
      leaf.position.set(Math.cos(i * 1.25) * 0.14, 0.65 + (i % 2) * 0.15, Math.sin(i * 1.25) * 0.14);
      leaf.rotation.z = (i % 2 ? 1 : -1) * 0.25;
      leaf.castShadow = true; p.add(leaf);
    }
    scene.add(p);
  }
  [[-10.8, -6.5], [-4.6, -6.5], [10.8, -6.5], [-10.8, 6.5], [1.4, 6.5], [10.8, 6.5]].forEach(([x, z]) => addPlant(x, z));

  // Workstation builder
  function buildWorkstation(x, z, yaw) {
    const g = new T.Group();
    g.position.set(x, 0, z);
    g.rotation.y = yaw;
    // Desk
    box(g, 1.55, 0.05, 0.78, woodMat, 0, 0.74, 0.42);
    box(g, 0.06, 0.74, 0.72, frameMat, -0.7, 0.37, 0.42);
    box(g, 0.06, 0.74, 0.72, frameMat, 0.7, 0.37, 0.42);
    // Monitor
    box(g, 0.68, 0.4, 0.03, frameMat, 0, 1.06, 0.56);
    box(g, 0.64, 0.36, 0.01, screenMat, 0, 1.06, 0.54, false);
    box(g, 0.06, 0.16, 0.05, frameMat, 0, 0.84, 0.58);
    // Keyboard
    box(g, 0.38, 0.018, 0.14, frameMat, 0, 0.77, 0.24, false);
    // Ergonomic Chair
    box(g, 0.48, 0.08, 0.46, chairMat, 0, 0.46, -0.08);
    box(g, 0.46, 0.52, 0.07, chairMat, 0, 0.76, -0.28);
    const stem = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.38, 10), frameMat);
    stem.position.set(0, 0.23, -0.08); g.add(stem);
    box(g, 0.46, 0.04, 0.46, frameMat, 0, 0.04, -0.08);
    scene.add(g);
  }

  // 18 Physical Workstations across 4 Rooms
  const ROOMS = {
    all: { name: 'Tüm Ofis', pos: [0, 15.5, 19.5], target: [0, 0.8, 0] },
    mgmt: { name: 'Yönetim & Toplantı', pos: [-7.8, 7.5, 4.5], target: [-7.8, 0.8, -4.0], color: '#f59e0b', tagPos: [-7.8, 2.6, -4.2] },
    tech: { name: 'Yazılım · SaaS · ERP', pos: [3.8, 8.8, 6.2], target: [3.8, 0.8, -4.0], color: '#38bdf8', tagPos: [3.8, 2.6, -4.2] },
    media: { name: 'Medya & YouTube Stüdyosu', pos: [-4.8, 8.5, 12.2], target: [-4.8, 0.8, 4.0], color: '#ec4899', tagPos: [-4.8, 2.6, 4.0] },
    sales: { name: 'Satış & Finans', pos: [6.8, 8.0, 11.5], target: [6.8, 0.8, 4.0], color: '#10b981', tagPos: [6.8, 2.6, 4.0] }
  };

  const SEATS = [
    // Yönetim (2 seats)
    { id: 0, room: 'mgmt', x: -8.6, z: -4.6, yaw: 0 },
    { id: 1, room: 'mgmt', x: -6.4, z: -4.6, yaw: 0 },
    // Yazılım & SaaS & ERP (6 seats)
    { id: 2, room: 'tech', x: -1.6, z: -4.8, yaw: 0 },
    { id: 3, room: 'tech', x: 1.0, z: -4.8, yaw: 0 },
    { id: 4, room: 'tech', x: 3.6, z: -4.8, yaw: 0 },
    { id: 5, room: 'tech', x: 6.2, z: -4.8, yaw: 0 },
    { id: 6, room: 'tech', x: 8.8, z: -4.8, yaw: 0 },
    { id: 7, room: 'tech', x: 3.6, z: -2.4, yaw: pi },
    // Medya & YouTube Stüdyosu (6 seats)
    { id: 8, room: 'media', x: -9.2, z: 3.4, yaw: 0 },
    { id: 9, room: 'media', x: -6.6, z: 3.4, yaw: 0 },
    { id: 10, room: 'media', x: -4.0, z: 3.4, yaw: 0 },
    { id: 11, room: 'media', x: -1.4, z: 3.4, yaw: 0 },
    { id: 12, room: 'media', x: -6.6, z: 5.6, yaw: pi },
    { id: 13, room: 'media', x: -4.0, z: 5.6, yaw: pi },
    // Satış & Finans (4 seats)
    { id: 14, room: 'sales', x: 4.4, z: 3.4, yaw: 0 },
    { id: 15, room: 'sales', x: 7.4, z: 3.4, yaw: 0 },
    { id: 16, room: 'sales', x: 4.4, z: 5.6, yaw: pi },
    { id: 17, room: 'sales', x: 7.4, z: 5.6, yaw: pi }
  ];
  SEATS.forEach(s => buildWorkstation(s.x, s.z, s.yaw));

  // Populate Hire Modal Seat Select
  const seatSelect = document.getElementById('hire-seat-select');

  // Load Renderpeople Models
  const get = async (f, m = 'json') => { const r = await fetch('live/' + f); if (!r.ok) throw Error(f); return r[m](); };
  const tex = async (f) => { const t = await new T.TextureLoader().loadAsync('live/' + f + '.jpg'); t.colorSpace = T.SRGBColorSpace; return t; };
  const models = {};
  await Promise.all(['manuel', 'nathan', 'sophia'].map(async (k) => {
    const [[n, bones], buf, map] = await Promise.all([get(k + '.json'), get(k + '.bin', 'arrayBuffer'), tex(k)]);
    const g = new T.BufferGeometry(), data = new T.InterleavedBuffer(new Float32Array(buf, 0, 16 * n), 16);
    for (const [name, size, off] of [['position', 3, 0], ['normal', 3, 3], ['skinIndex', 4, 6], ['skinWeight', 4, 10], ['uv', 2, 14]]) {
      g.setAttribute(name, new T.InterleavedBufferAttribute(data, size, off));
    }
    g.setIndex(new T.BufferAttribute(new Uint32Array(buf, n * 64), 1));
    models[k] = { bones, g, map };
  }));

  // Initial 10 Corporate Agents + Persisted Custom Hires
  const CREW_KEY = 'ofis_mimari_crew_v1';
  const DEFAULT_AGENTS = [
    { seatId: 0, name: 'Kaan', role: 'Genel Müdür', model: 'nathan', palette: '.24,.34,.14', status: 'Yönetimde' },
    { seatId: 2, name: 'Emre', role: 'Yazılım & SaaS Mimarı', model: 'manuel', palette: '.07,.13,.2', status: 'Çalışıyor' },
    { seatId: 3, name: 'Burak', role: 'ERP & CRM Uzmanı', model: 'nathan', palette: '.39,.12,.07', status: 'Çalışıyor' },
    { seatId: 4, name: 'Selin', role: 'Kalite & Güvenlik', model: 'sophia', palette: '.08,.09,.09', status: 'Testte' },
    { seatId: 8, name: 'Zeynep', role: 'Sosyal Medya & Trend', model: 'sophia', palette: '.06,.15,.32', status: 'Çalışıyor' },
    { seatId: 9, name: 'Defne', role: 'Senaryo & İçerik', model: 'sophia', palette: '1.,.73,.56', status: 'Çalışıyor' },
    { seatId: 10, name: 'Ece', role: 'Görsel & UI/UX Tasarım', model: 'sophia', palette: '.51,.29,.12', status: 'Tasarlıyor' },
    { seatId: 11, name: 'Can', role: 'Video Prodüksiyon', model: 'manuel', palette: '.06,.06,.08', status: 'Kurguda' },
    { seatId: 14, name: 'Mert', role: 'B2B Satış & Müşteri', model: 'nathan', palette: '.12,.11,.16', status: 'Görüşmede' },
    { seatId: 15, name: 'Elif', role: 'Finans & Analitik', model: 'sophia', palette: '.29,.41,.24', status: 'Raporluyor' }
  ];
  let customAgents = [];
  try { customAgents = JSON.parse(localStorage.getItem(CREW_KEY) || '[]'); } catch { customAgents = []; }
  const agents = [];

  const X = new V(1, 0, 0), Y = new V(0, 1, 0), Z = new V(0, 0, 1);
  const q = (v, t) => new Q().setFromAxisAngle(v, t);

  function spawnAgent(cfg, idx) {
    const seat = SEATS.find(s => s.id === cfg.seatId);
    if (!seat) return null;
    const { bones, g, map } = models[cfg.model] || models.nathan;
    const root = new T.Group();
    root.position.set(seat.x, 0, seat.z - 0.08);
    root.rotation.y = seat.yaw;
    scene.add(root);

    const pal = cfg.palette || '.18,.28,.45';
    const mat = new T.MeshStandardMaterial({ map, roughness: 0.85 });
    mat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>\n float spread=(max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b)-min(min(diffuseColor.r,diffuseColor.g),diffuseColor.b))/max(.01,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))); diffuseColor.rgb*=mix(vec3(${pal}),vec3(1.),smoothstep(.21,.46,spread));`
      );
    };
    mat.customProgramCacheKey = () => 'm_' + idx;
    const body = new T.SkinnedMesh(g, mat);
    body.frustumCulled = false;
    body.castShadow = true;
    root.add(body);

    const by = {}, list = [];
    for (const [n, parent, p] of bones) {
      const b = new T.Bone();
      list.push(b); by[n] = b;
      b.position.set(...p);
      if (parent >= 0) b.position.sub(new V(...bones[parent][2]));
      (parent < 0 ? body : list[parent]).add(b);
    }
    body.bind(new T.Skeleton(list));

    // Pose seated at workstation
    if (by.hips) by.hips.position.y -= 0.42;
    if (by.thigh_l) by.thigh_l.quaternion.copy(q(X, -1.42));
    if (by.thigh_r) by.thigh_r.quaternion.copy(q(X, -1.42));
    if (by.shin_l) by.shin_l.quaternion.copy(q(X, 1.48));
    if (by.shin_r) by.shin_r.quaternion.copy(q(X, 1.48));
    if (by.upperarm_l) by.upperarm_l.quaternion.copy(q(X, -0.55)).multiply(q(Z, 0.25));
    if (by.upperarm_r) by.upperarm_r.quaternion.copy(q(X, -0.55)).multiply(q(Z, -0.25));
    if (by.forearm_l) by.forearm_l.quaternion.copy(q(X, -0.85));
    if (by.forearm_r) by.forearm_r.quaternion.copy(q(X, -0.85));

    const entry = { ...cfg, idx, seat, root, by };
    agents.push(entry);
    return entry;
  }

  DEFAULT_AGENTS.forEach((a, i) => spawnAgent(a, i));
  customAgents.forEach((a, i) => spawnAgent(a, DEFAULT_AGENTS.length + i));

  // Animated Office Pet (Fox.glb) walking central corridor
  let petRoot = null, petMixer = null;
  const corridorCurve = new T.CatmullRomCurve3([
    new V(-9.5, 0, 0), new V(-3.0, 0, 0.2), new V(4.0, 0, -0.2),
    new V(9.5, 0, 0), new V(4.0, 0, 0.3), new V(-3.0, 0, -0.2), new V(-9.5, 0, 0)
  ]);
  if (T.GLTFLoader) {
    new T.GLTFLoader().loadAsync('live/pet.glb').then((gltf) => {
      petRoot = new T.Group();
      const m = gltf.scene;
      const box3 = new T.Box3().setFromObject(m), sz = new V();
      box3.getSize(sz);
      m.scale.setScalar(sz.y > 0 ? 0.36 / sz.y : 1);
      const box2 = new T.Box3().setFromObject(m);
      m.position.y -= box2.min.y;
      m.traverse(o => { if (o.isMesh) o.castShadow = true; });
      petRoot.add(m);
      scene.add(petRoot);
      if (gltf.animations?.length) {
        petMixer = new T.AnimationMixer(m);
        const clip = gltf.animations.find(a => /walk|run/i.test(a.name)) || gltf.animations[0];
        petMixer.clipAction(clip).play();
      }
    }).catch(() => {});
  }

  // Labels & Headcount
  const headcountEl = document.getElementById('headcount-pill');
  const roomTags = Object.entries(ROOMS).filter(([k]) => k !== 'all').map(([k, r]) => {
    const d = document.createElement('div');
    d.className = 'room-tag';
    d.textContent = r.name;
    d.style.borderLeft = `3px solid ${r.color}`;
    labelsLayer.appendChild(d);
    return { el: d, pos: new V(...r.tagPos) };
  });

  let agentEls = [], emptyEls = [];
  function rebuildLabels() {
    agentEls.forEach(x => x.el.remove());
    emptyEls.forEach(x => x.el.remove());
    agentEls = []; emptyEls = [];
    seatSelect.innerHTML = '';

    const occupied = new Set(agents.map(a => a.seatId));
    agents.forEach((a) => {
      const el = document.createElement('div');
      el.className = 'agent-spot';
      const col = ROOMS[a.seat.room]?.color || '#10b981';
      el.innerHTML = `<div class="agent-bubble">${a.status || 'Çalışıyor'}</div><div class="agent-pill"><span class="agent-dot" style="background:${col}"></span><b>${a.name}</b><span class="role">(${a.role})</span></div>`;
      el.onclick = () => openDrawer(a);
      labelsLayer.appendChild(el);
      agentEls.push({ el, agent: a });
    });

    SEATS.filter(s => !occupied.has(s.id)).forEach((s) => {
      const rName = ROOMS[s.room]?.name || s.room;
      const opt = new Option(`${rName} — Koltuk #${s.id + 1}`, s.id);
      seatSelect.add(opt);

      const el = document.createElement('button');
      el.className = 'empty-seat';
      el.textContent = '+ Boş Koltuk';
      el.onclick = () => openHireModal(s.id);
      labelsLayer.appendChild(el);
      emptyEls.push({ el, seat: s });
    });

    headcountEl.textContent = `${agents.length} / ${SEATS.length} Koltuk`;
  }
  rebuildLabels();

  // Camera Orbit / Pan / Zoom
  let dragging = false, lastX = 0, lastY = 0;
  canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; });
  window.addEventListener('pointerup', () => { dragging = false; });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    camGoalTarget.x = Math.max(-12, Math.min(12, camGoalTarget.x - dx * 0.025));
    camGoalTarget.z = Math.max(-8, Math.min(8, camGoalTarget.z - dy * 0.025));
    camGoalPos.x = Math.max(-14, Math.min(14, camGoalPos.x - dx * 0.025));
    camGoalPos.z = Math.max(4, Math.min(26, camGoalPos.z - dy * 0.025));
  });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const factor = e.deltaY > 0 ? 1.08 : 0.92;
    const offset = camGoalPos.clone().sub(camGoalTarget).multiplyScalar(factor);
    if (offset.length() > 5 && offset.length() < 34) camGoalPos.copy(camGoalTarget).add(offset);
  }, { passive: false });

  function focusRoom(key) {
    const r = ROOMS[key] || ROOMS.all;
    camGoalPos.set(...r.pos);
    camGoalTarget.set(...r.target);
    document.querySelectorAll('.room-btn').forEach(b => b.classList.toggle('active', b.dataset.room === key));
  }
  document.getElementById('room-bar').addEventListener('click', (e) => {
    const b = e.target.closest('.room-btn');
    if (b) focusRoom(b.dataset.room);
  });
  document.getElementById('btn-home').onclick = () => focusRoom('all');
  document.getElementById('btn-empty').onclick = (e) => {
    const btn = e.currentTarget;
    const on = btn.classList.toggle('active');
    document.body.classList.toggle('hide-empty', !on);
  };
  document.getElementById('btn-atmo').onclick = () => {
    atmoIdx = (atmoIdx + 1) % atmoModes.length;
    setAtmosphere(atmoModes[atmoIdx]);
  };
  document.getElementById('btn-fs').onclick = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  };

  // Hire Modal
  const hireModal = document.getElementById('hire-modal');
  const hireForm = document.getElementById('hire-form');
  function openHireModal(seatId) {
    if (!seatSelect.options.length) return;
    if (seatId != null) seatSelect.value = String(seatId);
    hireModal.classList.remove('hidden');
  }
  document.getElementById('btn-hire').onclick = () => openHireModal();
  document.getElementById('hire-cancel').onclick = () => hireModal.classList.add('hidden');
  hireForm.onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(hireForm);
    const cfg = {
      seatId: Number(fd.get('seatId')),
      name: String(fd.get('name')).trim(),
      role: String(fd.get('role')).trim(),
      model: String(fd.get('model')),
      palette: '.16,.38,.48',
      status: 'Çalışıyor'
    };
    if (!cfg.name || !cfg.role) return;
    hireAgent(cfg.seatId, cfg);
    hireForm.reset();
    hireModal.classList.add('hidden');
  };

  function hireAgent(seatId, cfg) {
    const entry = { ...cfg, seatId };
    customAgents.push(entry);
    try { localStorage.setItem(CREW_KEY, JSON.stringify(customAgents)); } catch {}
    spawnAgent(entry, agents.length);
    rebuildLabels();
    return agents[agents.length - 1];
  }

  // Agent Detail Drawer (Görevler / Konuşmalar / Geçmiş)
  const drawer = document.getElementById('agent-drawer');
  let activeAgent = null, activeTab = 'tasks';
  function openDrawer(agent) {
    activeAgent = agent;
    activeTab = 'tasks';
    drawer.classList.remove('hidden');
    renderDrawer();
  }
  function renderDrawer() {
    if (!activeAgent) return;
    const a = activeAgent, r = ROOMS[a.seat.room] || ROOMS.all;
    let jobs = [];
    try { jobs = JSON.parse(localStorage.getItem('ofis1') || '[]'); } catch {}
    let chats = {};
    try { chats = JSON.parse(localStorage.getItem('ofis_chat_v1') || '{}'); } catch {}

    let body = '', form = '';
    if (activeTab === 'tasks') {
      const mine = jobs.filter(j => Number(j.agent) === a.idx || String(j.agent).toLowerCase() === a.name.toLowerCase());
      body = mine.length ? mine.map(j => `<div class="ad-card"><div style="font-weight:600;color:#fff">${j.title}</div><div style="font-size:11px;color:#94a3b8;margin-top:3px">${j.project || r.name}</div></div>`).join('') : '<div style="color:#94a3b8;text-align:center;padding:24px 0">Atanmış görev yok.</div>';
      form = `<form class="ad-form" id="ad-task-form"><input placeholder="${a.name} için görev…" required><button type="submit">Ekle</button></form>`;
    } else if (activeTab === 'chat') {
      const msgs = chats[a.idx] || [];
      body = msgs.length ? msgs.map(m => `<div class="ad-card"><div style="display:flex;justify-content:space-between;font-size:11px;color:#38bdf8;font-weight:600"><span>${m.from}</span><span style="color:#64748b">${m.time}</span></div><div style="margin-top:4px;color:#e2e8f0">${m.text}</div></div>`).join('') : '<div style="color:#94a3b8;text-align:center;padding:24px 0">Henüz konuşma yok.</div>';
      form = `<form class="ad-form" id="ad-chat-form"><input placeholder="${a.name}’a not yaz…" required><button type="submit">Gönder</button></form>`;
    } else {
      body = `<div class="ad-card"><div>${a.name} (${a.role}) • ${r.name}</div><div style="font-size:11px;color:#94a3b8;margin-top:3px">Durum: ${a.status || 'Çalışıyor'}</div></div>`;
    }

    drawer.innerHTML = `
      <div class="ad-head">
        <div class="ad-avatar" style="border-color:${r.color || '#38bdf8'}">${a.name[0]}</div>
        <div class="ad-meta">
          <div class="ad-name">${a.name} <span class="ad-dept" style="color:${r.color || '#38bdf8'}">${r.name}</span></div>
          <div class="ad-role">${a.role}</div>
        </div>
        <button class="ad-close" id="ad-close">✕</button>
      </div>
      <div class="ad-tabs">
        <button class="ad-tab ${activeTab==='tasks'?'active':''}" data-tab="tasks">Görevler</button>
        <button class="ad-tab ${activeTab==='chat'?'active':''}" data-tab="chat">Konuşmalar</button>
        <button class="ad-tab ${activeTab==='history'?'active':''}" data-tab="history">Geçmiş</button>
      </div>
      <div class="ad-body">${body}</div>
      ${form}
    `;
    drawer.querySelector('#ad-close').onclick = () => { drawer.classList.add('hidden'); activeAgent = null; };
    drawer.querySelectorAll('.ad-tab').forEach(b => b.onclick = () => { activeTab = b.dataset.tab; renderDrawer(); });
    drawer.querySelector('#ad-task-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = e.target.querySelector('input').value.trim();
      if (!title) return;
      jobs.unshift({ id: crypto.randomUUID(), agent: a.idx, project: r.name, lang: 'TR', title, state: 1 });
      localStorage.setItem('ofis1', JSON.stringify(jobs));
      renderDrawer();
    });
    drawer.querySelector('#ad-chat-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = e.target.querySelector('input').value.trim();
      if (!text) return;
      chats[a.idx] = chats[a.idx] || [];
      chats[a.idx].unshift({ from: 'Kaan (Müdür)', text, time: new Date().toTimeString().slice(0, 5) });
      localStorage.setItem('ofis_chat_v1', JSON.stringify(chats));
      renderDrawer();
    });
  }
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') { drawer.classList.add('hidden'); hireModal.classList.add('hidden'); } });

  // Resize & Render Loop
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    gpu.setSize(window.innerWidth, window.innerHeight, false);
  });

  const proj = new V();
  let lastT = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    const t = now * 0.001;

    camera.position.lerp(camGoalPos, 0.08);
    camTarget.lerp(camGoalTarget, 0.08);
    camera.lookAt(camTarget);

    // Subtle breathing & head turn for seated agents
    for (const a of agents) {
      if (a.by.head) a.by.head.rotation.y = Math.sin(t * 0.9 + a.idx * 1.7) * 0.14;
      if (a.by.spine_02) a.by.spine_02.rotation.x = Math.sin(t * 1.6 + a.idx) * 0.025;
    }

    // Pet walk along central corridor
    if (petRoot) {
      const u = (t * 0.025) % 1;
      const pt = corridorCurve.getPointAt(u), dir = corridorCurve.getTangentAt(u);
      petRoot.position.copy(pt);
      petRoot.rotation.y = Math.atan2(dir.x, dir.z);
      if (petMixer) petMixer.update(dt * 0.9);
    }

    gpu.render(scene, camera);

    // Project 3D labels to 2D screen
    const w = window.innerWidth, h = window.innerHeight;
    for (const r of roomTags) {
      proj.copy(r.pos).project(camera);
      r.el.style.left = `${(proj.x * 0.5 + 0.5) * w}px`;
      r.el.style.top = `${(-proj.y * 0.5 + 0.5) * h}px`;
    }
    for (const item of agentEls) {
      proj.set(item.agent.seat.x, 1.58, item.agent.seat.z - 0.08).project(camera);
      item.el.style.left = `${(proj.x * 0.5 + 0.5) * w}px`;
      item.el.style.top = `${(-proj.y * 0.5 + 0.5) * h}px`;
    }
    for (const item of emptyEls) {
      proj.set(item.seat.x, 1.15, item.seat.z - 0.08).project(camera);
      item.el.style.left = `${(proj.x * 0.5 + 0.5) * w}px`;
      item.el.style.top = `${(-proj.y * 0.5 + 0.5) * h}px`;
    }
  }
  requestAnimationFrame(animate);

  window.mimariOffice = {
    focusRoom,
    hireAgent,
    setAtmosphere,
    getSeats: () => SEATS,
    getAgents: () => agents
  };
})();
