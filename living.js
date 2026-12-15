async function livingRoom() {
    const T = THREE, V = T.Vector3, Q = T.Quaternion, pi = Math.PI, { sin, cos } = Math
    const canvas = el('canvas'); canvas.id = 'living'; canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
    const gpu = new T.WebGLRenderer({ canvas, antialias: true })
    gpu.setSize(1728, 972, false)
    gpu.shadowMap.enabled = true; gpu.shadowMap.type = T.PCFSoftShadowMap
    gpu.toneMapping = T.ACESFilmicToneMapping; gpu.toneMappingExposure = 1.06
    const scene = new T.Scene(), w = 11.15, h = w * 9 / 16, camera = new T.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, .1, 55)
    camera.position.set(6.31, 8.06, 12.6); camera.lookAt(0, .821, 0); camera.updateMatrixWorld()
    const get = async (f, m = 'json') => { const r = await fetch('live/' + f); if (!r.ok) throw Error(f); return r[m]() }, tex = async f => { let t = await new T.TextureLoader().loadAsync('live/' + f + '.jpg'); t.colorSpace = T.SRGBColorSpace; return t }
    const actors = await get('actors.json'), models = {}
    // Nathan FBX frames 12..46, left contact to left contact. Convert absolute
    // rest-space deltas into the local rotations of each destination skeleton.
    const raw = await get('motion.json')
    const gait = raw.slice(11, 46).map(frame => ({ frame }))
    await Promise.all(['manuel', 'nathan', 'sophia'].map(async k => {
        const [[n, bones], buf, map] = await Promise.all([get(k + '.json'), get(k + '.bin', 'arrayBuffer'), tex(k)])
        const g = new T.BufferGeometry(), data = new T.InterleavedBuffer(new Float32Array(buf, 0, 16 * n), 16)
        for (let [name, size, off] of [['position', 3, 0], ['normal', 3, 3], ['skinIndex', 4, 6], ['skinWeight', 4, 10], ['uv', 2, 14]]) g.setAttribute(name, new T.InterleavedBufferAttribute(data, size, off))
        g.setIndex(new T.BufferAttribute(new Uint32Array(buf, n * 64), 1))
        models[k] = { bones, g, map }
    }))
    scene.background = await tex('room')
    const depth = new T.BufferGeometry()
    depth.setAttribute('position', new T.BufferAttribute(new Float32Array(await get('depth.bin', 'arrayBuffer')), 3))
    const shell = new T.Mesh(depth, new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide })); shell.renderOrder = -10; scene.add(shell)
    const hemi = new T.HemisphereLight(0xfff6ed, 0xebbaa1, 1.33); scene.add(hemi)
    const sun = new T.DirectionalLight(0xffe1bf, 1.53); sun.position.set(-5, 6, 1)
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005
    Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: .5, far: 30 })
    scene.add(sun)
    const fill = new T.DirectionalLight(0xffead6, .52); fill.position.set(2, 2, 5); scene.add(fill)
    const rim = new T.DirectionalLight(0x8ab8ff, .35); rim.position.set(6, 5, -6); scene.add(rim)
    let atmoMode = 'day'
    function setAtmosphere(m) {
        atmoMode = m
        if (m === 'night') {
            hemi.color.setHex(0x3a4d7a); hemi.groundColor.setHex(0x141824); hemi.intensity = .75
            sun.color.setHex(0x6c8cff); sun.intensity = .65
            fill.color.setHex(0xffb86c); fill.intensity = .85
            rim.color.setHex(0x38bdf8); rim.intensity = .95
            gpu.toneMappingExposure = .92
            canvas.style.filter = 'contrast(1.06) saturate(1.12)'
        } else if (m === 'studio') {
            hemi.color.setHex(0xffffff); hemi.groundColor.setHex(0x2a2a35); hemi.intensity = 1.1
            sun.color.setHex(0xfff0dd); sun.intensity = 1.85
            fill.color.setHex(0xc4d7ff); fill.intensity = .65
            rim.color.setHex(0xff7eb6); rim.intensity = .75
            gpu.toneMappingExposure = 1.14
            canvas.style.filter = 'contrast(1.08) saturate(1.05)'
        } else {
            hemi.color.setHex(0xfff6ed); hemi.groundColor.setHex(0xebbaa1); hemi.intensity = 1.33
            sun.color.setHex(0xffe1bf); sun.intensity = 1.53
            fill.color.setHex(0xffead6); fill.intensity = .52
            rim.color.setHex(0x8ab8ff); rim.intensity = .35
            gpu.toneMappingExposure = 1.06
            canvas.style.filter = ''
        }
    }
    const X = new V(1, 0, 0), Y = new V(0, 1, 0), Z = new V(0, 0, 1), q = (v, t) => new Q().setFromAxisAngle(v, t), aim = (a, b) => new Q().setFromUnitVectors(a, b.clone().normalize())
    function group(p) { let o = new T.Group(); p.add(o); return o }
    const shapes = [new T.SphereGeometry(1, 20, 12), new T.BoxGeometry(), new T.CylinderGeometry(.5, .5, 1, 18)]
    function item(p, x, y, z, w, h, d, c = 0x302c2c, k = 0) {
        let o = new T.Mesh(shapes[k], new T.MeshStandardMaterial({ color: c })); o.position.set(x, y, z); o.scale.set(w, h, d); p.add(o); return o
    }
    const pad = el('canvas'); pad.width = pad.height = 128
    const ctx = pad.getContext('2d'), gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    gradient.addColorStop(0, '#281302aa'); gradient.addColorStop(.54, '#40221443'); gradient.addColorStop(1, '#40221400')
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, 128, 128)
    const shade = new T.MeshBasicMaterial({ map: new T.CanvasTexture(pad), transparent: true, depthWrite: false })
    function shadow(p, w, d) { let a = new T.Mesh(new T.PlaneGeometry(w, d), shade); a.rotation.x = -pi / 2; a.position.y = .017; p.add(a); return a }
    const palette = ['.24,.34,.14', '.06,.15,.32', '1.,.73,.56', '.51,.29,.12', '.06,.06,.08', '.08,.09,.09', '.12,.11,.16', '.39,.12,.07', '.07,.13,.2', '.29,.41,.24', '.14,.32,.44', '.42,.18,.34']
    const crew = actors.map(([k, x, y, z, yaw], i) => {
        const { bones, g, map } = models[k], root = group(scene), by = {}, rest = {}
        const mat = new T.MeshStandardMaterial({ map, roughness: .88 })
        mat.onBeforeCompile = shader => { shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n float spread=(max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b)-min(min(diffuseColor.r,diffuseColor.g),diffuseColor.b))/max(.01,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))); diffuseColor.rgb*=mix(vec3(' + palette[i] + '),vec3(1.),smoothstep(.21,.46,spread));') }
        mat.customProgramCacheKey = () => String(i)
        const body = new T.SkinnedMesh(g, mat); body.frustumCulled = false; root.add(body)
        const tracks = []
        for (const [name, parent] of bones) {
            if (parent < 0 || !raw[11][name] || !raw[11][bones[parent][0]] || /eye|jaw|mouth|end/.test(name)) continue
            const frames = gait.map(({ frame }) => new Q().fromArray(frame[bones[parent][0]]).invert().multiply(new Q().fromArray(frame[name])).normalize())
            tracks.push({ name, frames, arm: /arm|shoulder|hand|thumb|index|middle|ring|pinky/.test(name) })
        }
        const list = []
        for (const [n, parent, p] of bones) {
            const b = new T.Bone(); list.push(b); by[n] = b; rest[n] = new V(...p)
            b.position.copy(rest[n]); if (parent >= 0) b.position.sub(rest[bones[parent][0]])
                ; (parent < 0 ? body : list[parent]).add(b)
        }
        body.bind(new T.Skeleton(list))
        const chair = group(scene); chair.position.set(x, 0, z); chair.rotation.y = yaw
        if (i !== 4) {
            item(chair, 0, .443, 0, .289, .086, .255, 0x393431)
            item(chair, 0, .741, -.247, .497, .516, .073, 0x302b27, 1).rotation.x = -.14
            item(chair, 0, .754, -.282, .442, .447, .045, 0x554e48, 1).rotation.x = -.14
            item(chair, 0, .24, 0, .086, .407, .086, undefined, 2)
            for (const sign of [-1, 1]) {
                item(chair, .247 * sign, .55, 0, .027, .242, .029, undefined, 1)
                item(chair, .247 * sign, .664, 0, .054, .047, .25, undefined, 1)
            }
            for (let j = 0; j < 5; j++) { let leg = group(chair); leg.rotation.y = j * 1.2566; item(leg, 0, .096, .143, .038, .037, .286, undefined, 1); item(leg, 0, .054, .288, .045, .057, .042) }
            shadow(chair, 1.15, .86)
            if (i >= 10) {
                const desk = group(scene); desk.position.set(x, 0, z); desk.rotation.y = yaw
                item(desk, 0, .74, .52, 1.35, .05, .68, 0xc99c6b, 1)
                item(desk, -.58, .37, .52, .05, .74, .62, 0x22201e, 1); item(desk, .58, .37, .52, .05, .74, .62, 0x22201e, 1)
                item(desk, 0, 1.04, .64, .58, .34, .03, 0x1b1e24, 1); item(desk, 0, .84, .66, .05, .15, .04, 0x1b1e24, 1)
                shadow(desk, 1.4, .75)
            }
        }
        if ([0, 1, 5, 6, 8].includes(i)) {
            for (const sign of [-1, 1]) item(by.head, .095 * sign, .033, 0, .029, .061, .06)
            let band = new T.Mesh(new T.TorusGeometry(.108, .012, 6, 24, pi), new T.MeshStandardMaterial({ color: 0x292527 })); band.scale.y = 1.34; band.position.y = .04; by.head.add(band)
        }
        if (i === 4 || i === 7) { const col = i === 4 ? 0x292224 : 0xbf7233; item(by.head, 0, .148, .022, .128, .087, .157, col); item(by.head, 0, .121, .14, .113, .011, .109, col) }
        const shadowRoot = group(scene); shadow(shadowRoot, .72, .47)
        const mug = group(scene); mug.visible = false
        item(mug, 0, 0, 0, .119, .133, .119, 0xfbefe3, 2); item(mug, 0, .068, 0, .109, .003, .109, 0x472610, 2)
        let loop = new T.Mesh(new T.TorusGeometry(.041, .007, 8, 16), new T.MeshStandardMaterial({ color: 0xfaf0e6 })); loop.position.x = .06; mug.add(loop)
        const book = group(root), page = group(book), phone = group(root)
        for (const side of [-1, 1]) {
            item(book, side * .09, 0, 0, .18, .025, .235, i % 2 ? 0x275264 : 0xa54824, 1)
            item(book, side * .088, .019, 0, .17, .022, .223, 0xffefd4, 1)
            for (let j = 0; j < 6; j++)item(book, side * .086, .031, j * .022 - .07, .123, .002, .004, 0x887566, 1)
        }
        item(page, .088, 0, 0, .17, .003, .222, 0xffefd4, 1)
        page.position.y = .035
        item(phone, 0, 0, 0, .082, .014, .16, 0x18191c, 1)
        item(phone, 0, .008, 0, .071, .002, .14, 0x71b4cf, 1)
        return { book, page, phone, i, k, by, root, rest, x, y, z, yaw, chair, shadowRoot, mug, tracks, height: { sophia: .842, manuel: .951, nathan: .944 }[k] + .01 }
    })

    const ease = t => t * t * (3 - 2 * t), blend = (a, b, f) => a + (b - a) * f, unit = t => Math.max(0, Math.min(1, t))
    const queue = [], eligible = [1, 3, 7, 0, 2, 8, 6, 9]
    let coffee = null, elapsed = 0, next = 3, previousType = "", lastCoffee = -120
    let meeting = false, ending = false, brief = false, returnAt = 0
    const talks = new Map(), seats = { 0: 2, 2: 1, 8: 3 }
    const outings = new Map(), random = a => a[Math.floor(Math.random() * a.length)]
    const groups = [[1, 3, 7], [2, 8, 6, 9]]
    const labelsByType = { read: 'Kitap okuyor', pair: 'İkili sohbet', trio: 'Grup sohbeti', coffee: 'Kahve molası', browse: 'Kitaplığa bakıyor' }
    const deskNames = ['Telefona bakıyor', 'Notları inceliyor', 'Omuzlarını esnetiyor', 'Düşünüyor', 'Saate bakıyor', 'Ellerini dinlendiriyor', 'Boynunu esnetiyor', 'Ekranı inceliyor', 'Mesaj yazıyor']
    function routine(u) {
        const choices = deskNames.map((_, i) => i), steps = []
        for (let n = 0; n < 3; n++) {
            const favourite = [4, 1, 3, 7, 2, 6, 5, 0, 1, 7][u.i]
            const id = choices.splice(n === 0 && Math.random() < .54 ? choices.indexOf(favourite) : Math.floor(Math.random() * choices.length), 1)[0]
            steps.push({ id, d: 3 + Math.random() * 5 })
        }
        u.routine = steps; u.start = elapsed
    }
    function route(u, meet = false, type = 'coffee', slot = 0, size = 1, duration = 16, custom = null) {
        const { i, x, z, yaw } = u
        const out = i === 6 || i === 9 ? [[x, 4.14], [1.95, 4.14], [1.94, 2.08], [-1.25, 2.08], [-1.81, 1.22], [-2.65, .86]] : z > 0 ? [[x, 1.98], [-1.28, 1.98], [-1.78, 1.17], [-2.65, .86]] : [[x, -1.99], [-2.57, -1.99]]
        if (i === 0) out.splice(0, 4, [-1.91, 1.23], [-2.67, .94])
        out.push([-2.99, -1.63], [-3.53, -1.63])
        const rear = z < 0
        const chat = type === 'pair' || type === 'trio'
        let facing = 0
        if (chat || type === 'browse') {
            const cx = rear ? -.2 : .65, cz = rear ? -2.72 : 3.18
            const target = type === 'browse' ? [Math.max(-1.45, Math.min(.84, x)), -3.35] :
                [cx + [-.69, .69, 0][slot], cz + (slot === 2 ? .68 : size === 3 ? -.29 : 0)]
            facing = type === 'browse' ? pi : Math.atan2(cx - target[0], cz - target[1])
            out.length = 0
            if (rear) out.push([x, -1.85])
            else if (i === 6 || i === 9) out.push([x, 4.03], [1.83, 4.03])
            else out.push([x, 2.03])
            out.push(target)
        }
        const seat = seats[i] * pi / 2 + .34
        if (meet || type === "read") {
            out.length = 0
            if (i === 0) out.push([-1.89, 1.29], [-2.66, .83], [-2.88, 1.24])
            if (i === 2) out.push([0, 2.3], [-1.22, 2.66], [-1.77, 2.49])
            if (i === 8) out.push([1.6, 2.3], [1.5, 4.13], [-3.66, 4.13], [-4.25, 3.43], [-4.03, 2.64])
            out.push([-2.81 + .959 * sin(seat), 2.52 + .959 * cos(seat)])
        }
        if (custom) { out.splice(0, out.length, ...custom.points); facing = custom.facing }
        let steps = [], time = 0, distance = 0, last = [x, z], angle = yaw
        function step(kind, d, data = {}) { steps.push({ kind, start: time, end: time + d, d, ...data }); time += d }
        function turnTo(a) { let diff = Math.atan2(sin(a - angle), cos(a - angle)); if (Math.abs(diff) > .05) step('turn', .24 + Math.abs(diff) * .31, { p: last, a: angle, diff }); angle = a }
        function follow(points) {
            const pts = [last, ...points].map(([x, z]) => new V(x, 0, z)), path = [pts[0]]
            for (let j = 1; j < pts.length - 1; j++) {
                const c = pts[j], a = pts[j - 1], b = pts[j + 1], r = Math.min(.42, .43 * c.distanceTo(a), .43 * c.distanceTo(b))
                if (r < .001) continue
                const before = c.clone().lerp(a, r / c.distanceTo(a)), after = c.clone().lerp(b, r / c.distanceTo(b))
                path.push(before, ...new T.QuadraticBezierCurve3(before, c, after).getPoints(6).slice(1))
            }
            path.push(pts.at(-1))
            const curve = new T.CatmullRomCurve3(path), len = curve.getLength()
            const dir = f => { const v = curve.getTangentAt(f); return Math.atan2(v.x, v.z) }
            turnTo(dir(0))
            const ramp = .34, speed = [1.19, 1.07, 1.14, 1.22, 1.17, 1.1, 1.25, 1.12, 1.16, 1.21][i]
            step('walk', len / speed + ramp, { p: last, curve, dir, a: angle, len, distance, ramp })
            angle = dir(1); last = points.at(-1); distance += len
        }
        if (!custom?.standing) step('rise', 1.65)
        follow(out)
        let pause = 0
        if (meet || type === "read") {
            turnTo(seat + pi)
            step('arrive', 1.18, { p: last, a: angle })
            pause = time
            step('talk', meet ? .5 : duration, { p: last, a: angle })
            step('leave', 1.16, { p: last, a: angle })
        } else if (custom || chat || type === 'browse') {
            turnTo(facing); pause = time
            step('social', duration, { p: last, a: angle })
        } else { turnTo(-pi / 2); step('drink', 10, { p: last, a: angle }) }
        follow(out.slice(0, -1).reverse().concat([[x, z]])); turnTo(yaw)
        if (!custom?.standing) step('sit', 1.48)
        return { steps, time, i, begin: elapsed, pause, type, slot, size }
    }
    function startActivity({ type, ids }) {
        if (type === 'coffee') { coffee = route(crew[ids[0]]); lastCoffee = elapsed; return }
        const duration = type === 'read' ? 23 + Math.random() * 21 : 12 + Math.random() * 12
        const paths = ids.map((i, n) => route(crew[i], false, type, ids.length === 3 ? [0, 2, 1][n] : n, ids.length, duration))
        const start = elapsed + Math.max(...paths.map(p => p.pause))
        for (const path of paths) {
            path.sync = start
            const wait = start - elapsed - path.pause
            for (const step of path.steps) {
                if (step.start >= path.pause) step.end += wait
                if (step.start > path.pause) step.start += wait
                step.d = step.end - step.start
            }
            path.time += wait
            outings.set(path.i, path)
        }
    }
    function options(i) {
        const free = n => !upstairs.has(n) && !count(n) && !outings.has(n) && coffee?.i !== n && !talks.has(n) && !queue.some(a => a.ids.includes(n))
        const available = a => a.filter(n => free(n) && (i == null || n === i))
        const offers = []
        for (const [type, pool] of [['read', [0, 2, 8]], ['browse', groups[0]], ['coffee', eligible]]) {
            const ids = available(pool)
            if (ids.length && (type !== 'coffee' || i != null || elapsed - lastCoffee > 120)) offers.push({ type, ids: [random(ids)] })
        }
        for (const pool of groups) {
            const ids = pool.filter(free)
            if (i != null && !ids.includes(i)) continue
            for (const n of [2, 3]) if (ids.length >= n) {
                const team = ids.slice()
                while (team.length > n) team.splice(team.indexOf(random(team.filter(x => x !== i))), 1)
                if (team[0] === 6) continue
                if (team.length === 3 && team[1] === 6) team.splice(1, 2, team[2], team[1])
                offers.push({ type: n === 2 ? 'pair' : 'trio', ids: team })
            }
        }
        return offers
    }
    function status(i) {
        if (upstairs.has(i)) {
            if (i === 8) return 'Kargo teslimatı'
            if (i === 1 || i === 5) return 'Kutlamada'
            const path = extra.get(i)?.path
            if (path) {
                const kind = path.steps.find(s => elapsed - path.begin < s.end)?.kind
                if (kind !== 'social') return 'Yürüyor'
                return path.type === 'pair' ? 'İkili sohbet' : [6, 3].includes(i) ? 'Fikir tahtası' : 'Render odası'
            }
            return ({ 0: 'Müdür odası', 2: 'Dinlenme alanı', 3: 'Teras', 7: 'Teras', 6: 'Kontrol merkezi', 9: 'Kontrol merkezi' })[i]
        }
        if (talks.has(i)) return talks.get(i).kind === 'talk' ? 'Toplantıda' : 'Yolda'
        if (meeting && i in seats) return 'Toplantı çağrısı'
        if (coffee?.i === i) return ({ rise: 'Kalkıyor', turn: 'Molada', walk: 'Yürüyor', drink: 'Kahve molası', sit: 'Oturuyor' })[coffee.kind] || 'Molada'
        const path = outings.get(i)
        if (path) return ['social', 'talk'].includes(path.kind) ? labelsByType[path.type] : 'Yürüyor'
        if (queue.some(a => a.ids.includes(i))) return 'Etkinlik bekliyor'
        if (crew[i].activity) return crew[i].activity
    }
    function renderWorker(u, t, upperPath) {
        const { i, root, by, rest, chair, mug } = u
        let { x, y, z, yaw } = u, stand = i === 4 ? 1 : 0, cycle = 0, walk = 0, sip = 0, reach = 0, take = false, chairShift = 0
        const current = upperPath === undefined ? (talks.get(i) || outings.get(i) || coffee) : upperPath
        const running = current?.i === i
        let read = 0, chat = 0, speak = 0, nod = 0, browse = 0, act = -1, weight = 0
        u.activity = ''
        if (!running && count(i) && eligible.includes(i) && !meeting) {
            const local = (elapsed + 3.3 * i) % 16
            act = [4, 1, 3, 7, 2, 6, 5, 0, 1, 7][i]
            weight = ease(unit(Math.min(local, 5 - local)))
        }
        if (!running && !queue.some(a => a.ids.includes(i)) && eligible.includes(i) && !count(i) && !meeting) {
            if (u.start == null) u.start = elapsed + 4 + Math.random() * 34
            if (elapsed >= u.start) {
                if (!u.routine) routine(u)
                const part = u.routine[0], dt = elapsed - u.start
                act = part.id; weight = ease(unit(Math.min(dt, part.d - dt) / .9))
                u.activity = deskNames[act]
                if (dt >= part.d) {
                    u.routine.shift(); u.start = elapsed + 1 + Math.random() * 3
                    if (!u.routine.length) { u.routine = null; u.start += 25 + Math.random() * 48 }
                }
            }
        }
        let talking = false, pivot = 0, lead = 0, transfer = 0, turn = null
        for (const { name } of u.tracks) by[name].quaternion.identity()
        if (running) {
            let sec = elapsed - current.begin, part = current.steps.find(s => sec < s.end) || current.steps.at(-1)
            const { kind, p, to, a, len } = part; current.kind = kind
            const f = unit((sec - part.start) / part.d)
            if (p) { [x, z] = p; yaw = a; stand = 1; chairShift = 1 }
            if (['arrive', 'talk', 'leave'].includes(kind)) {
                talking = true; stand = kind === 'talk' ? 0 : ease(kind === 'arrive' ? unit((1 - f) / .85) : f)
                const seatIn = 1 - stand
                x += Math.sin(yaw) * .14 * seatIn; z += Math.cos(yaw) * .14 * seatIn; y += .04 * seatIn
            }
            if (kind === 'talk' && current.type === 'read') read = ease(unit(Math.min(f, 1 - f) * part.d / 1.3))
            if (kind === 'social' && current.type !== 'delivery') {
                const k = ease(unit(Math.min(f, 1 - f) * part.d / 1.1))
                if (current.type === 'browse') browse = k
                else {
                    chat = k
                    const dt = Math.max(0, elapsed - current.sync), beat = dt / 3.55
                    const envelope = sin(pi * (beat % 1)) ** 2
                    if (Math.floor(beat) % current.size === current.slot) speak = k * envelope
                    else nod = k * envelope
                }
            }
            if (kind === 'turn') {
                yaw += part.diff * ease(f)
                lead = .65 * part.diff * (ease(unit(f + .17)) - ease(f)) * sin(pi * f)
                const count = Math.abs(part.diff) > 2 ? 4 : 2
                turn = { count, f, diff: part.diff }
                pivot = Math.sign(part.diff) * Math.min(1, Math.abs(part.diff)) * sin(count * pi * f) * sin(pi * f)
            }
            if (kind === 'walk') {
                const r = part.ramp / part.d
                const d = (f < r ? f * f / (2 * r) : f > 1 - r ? 1 - r - (1 - f) ** 2 / (2 * r) : f - r / 2) / (1 - r)
                const v = part.curve.getPointAt(unit(d)); x = v.x; z = v.z; yaw = part.dir(unit(d))
                const diff = part.dir(unit(d + .27 / len)) - yaw
                lead = .39 * Math.atan2(sin(diff), cos(diff)) * sin(pi * f)
                walk = ease(unit(Math.min(f, 1 - f) / r))
                cycle = (part.distance + len * d) / (1.45 * u.height / .954)
            }
            if (kind === 'rise' || kind === 'sit') {
                let v = kind === 'rise' ? f : 1 - f; stand = ease(unit((v - .27) / .61)); chairShift = ease(unit((v - .35) / .61))
                transfer = ease(unit(v / .33)) * ease(unit((1 - v) / .54))
            }
            if (kind === 'drink') {
                // 0..0.22: grab cup & fill at machine; 0.22..0.82: sit on bar stool & sip; 0.82..1: rise & return cup
                reach = ease(unit(f * 8)) * ease(unit((1 - f) * 8))
                take = f > .1 && f < .9
                const stoolSit = ease(unit((f - .22) * 10)) * ease(unit((.84 - f) * 10))
                stand = 1 - .72 * stoolSit
                y += .18 * stoolSit
                const sip1 = ease(unit((f - .34) * 10)) * ease(unit((.54 - f) * 10))
                const sip2 = ease(unit((f - .60) * 10)) * ease(unit((.78 - f) * 10))
                sip = Math.max(sip1, sip2)
            }
        }
        chair.position.x = u.x + .633 * chairShift * cos(u.yaw)
        chair.position.z = u.z - .633 * chairShift * sin(u.yaw)
        const sit = 1 - stand, phase = cycle * gait.length, first = Math.floor(phase) % gait.length, second = (first + 1) % gait.length, alpha = phase % 1
        const pelvis = j => blend(gait[first].frame.p[j], gait[second].frame.p[j], alpha)
        const lateral = walk * pelvis(0) - .024 * pivot
        root.position.set(x + lateral * cos(yaw) + .07 * transfer * sin(yaw), blend(y, u.height, stand) + walk * (pelvis(1) - .944) * u.height / .954, z - lateral * sin(yaw) + .07 * transfer * cos(yaw))
        root.rotation.y = yaw; u.shadowRoot.position.set(x, 0, z)
        const glance = ease(unit((sin(t * .93 + i) - .37) / .53))
        const spin = q(X, .035 + sit * (.087 + .016 * sin(1.63 * t) + .041 * glance) + .17 * sin(pi * stand) + .28 * transfer).multiply(q(Y, .038 * sin(.87 * t) + .29 * lead))
        const look = q(Y, .12 * sin(.86 * t) + .105 * glance + lead).multiply(q(X, .1 + .16 * sit * glance + .02 * sin(t * 1.7) - .19 * sip + .15 * transfer))
        function pose(k, rot, parent) { let b = by[k]; b.quaternion.copy(rot); if (parent) b.quaternion.premultiply(parent.clone().invert()) }
        if (act === 1) read = weight
        const phoneWeight = act === 0 || act === 8 ? weight : 0
        const flip = ease(unit(((t % 6) - 4.4) / 1.4))
        u.book.visible = read > .01
        u.book.position.set(0, .82 - y + .113 * read, .35)
        u.book.rotation.x = .46 * read; u.book.scale.setScalar(read)
        u.page.rotation.z = pi * flip
        u.phone.visible = phoneWeight > .01
        u.phone.position.set(act === 8 ? 0 : -.105, .83 - y + .166 * phoneWeight, .315)
        u.phone.rotation.x = .79 * phoneWeight; u.phone.scale.setScalar(phoneWeight)
        spin.multiply(q(X, (act === 7 ? .15 : act === 2 ? -.12 : 0) * weight + .038 * speak))
        spin.multiply(q(Y, .095 * chat * sin(t * .95)))
        look.multiply(q(X, .33 * read + .32 * phoneWeight + .1 * nod * sin(t * 5) - .19 * browse + .11 * speak * sin(t * 3) + (act === 4 ? .41 : act === 3 ? -.18 : 0) * weight))
        look.multiply(q(Y, .28 * browse * sin(t * .73) + .19 * chat * sin(.73 * t) + (act === 6 ? .54 * sin(1.3 * t) : act === 4 ? .31 : act === 3 ? -.3 : 0) * weight))
        look.multiply(q(Z, act === 6 ? .21 * weight * sin(t * 1.3) : 0))
        pose('spine_01', spin); pose('neck', look, spin)
        for (const s of [1, -1]) {
            const lift = Math.max(0, s * pivot)
            const side = s > 0 ? '_l' : '_r', rot = q(Y, s * .083 * sit).multiply(q(X, -({ sophia: 1.31, manuel: 1.49, nathan: 1.48 }[u.k]) * sit - .29 * lift))
            const shin = q(X, (-.1 + s * .12) * sit + .35 * lift + .46 * sin(pi * stand) + .16 * transfer)
            const foot = q(X, .14 * lift)
            if (turn) {
                // Keep the support foot planted while the other foot steps around it.
                const { count, f, diff } = turn, first = s === Math.sign(diff) ? 0 : 1
                const start = first + 2 * Math.floor(Math.max(0, f * count - first) / 2)
                const a = unit(f * count - start), weight = ease(a)
                const angle = diff * (blend(start < 2 ? 0 : ease((start - .5) / count), start >= count - 2 ? 1 : ease((start + 1.5) / count), weight) - ease(f))
                const swing = sin(a * pi) ** 2 * Math.min(1, Math.abs(diff))
                const hip = rest['upperleg' + side], knee = rest['lowerleg' + side], ankle = rest['foot' + side]
                const upper = knee.clone().sub(hip), lower = ankle.clone().sub(knee)
                const delta = ankle.clone().applyAxisAngle(Y, angle).sub(hip)
                delta.x -= lateral; delta.y += .058 * swing; delta.z += .042 * swing
                let len = delta.length(), axis = delta.normalize()
                const d = (upper.lengthSq() - lower.lengthSq() + len * len) / (2 * len)
                const bend = Z.clone().applyAxisAngle(Y, angle * .52)
                bend.addScaledVector(axis, -axis.dot(bend)).normalize()
                const thigh = axis.clone().multiplyScalar(d).addScaledVector(bend, Math.sqrt(Math.max(0, upper.lengthSq() - d * d)))
                rot.copy(aim(upper.normalize(), thigh))
                shin.copy(aim(lower.normalize(), axis.multiplyScalar(len).sub(thigh)))
                foot.copy(q(Y, angle)).multiply(q(X, .096 * swing))
            }
            pose('upperleg' + side, rot); pose('lowerleg' + side, shin, rot); pose('foot' + side, foot, shin)
            let upper = 'upperarm' + side, lower = 'lowerarm' + side, palm = 'hand' + side
            const U = rest[upper], E = rest[lower], W = rest[palm], L = U.distanceTo(E), M = E.distanceTo(W)
            const sh = U.clone().sub(rest.spine_01).applyQuaternion(spin).add(rest.spine_01)
            const typing = ease(unit((sin(1.72 * t + s) + .56) * 1.7)) * (1 - glance * .8)
            const gesture = ease(unit((sin(t * 1.7 + s * 1.8) + .35 * cos(t * 3) - .25) * 1.3))
            const mouse = [0, 3, 6, 8, 9].includes(i) && s < 0 && !talking
            let target = new V(s * .104 + .014 * sin(2 * t + s) * typing, .81 - y + .003 * typing * sin(13 * t + s), .336 + .013 * sin(2.7 * t + s) * typing)
            if (mouse) target.set(-.303 + .012 * sin(t * 2) * typing, .819 - y, .38 + .008 * cos(t * 2.4) * typing)
            if (i === 5) target.set(s * (.154 + .036 * gesture), .843 - y + .117 * gesture, .34 - .056 * gesture)
            if (i === 4) target.set(s * .102, 1.389 - y + .005 * sin(t * 1.1 + s), .385)
            if (talking) target.set(s * (.162 + .03 * gesture), .826 - y + .119 * gesture, .335 - .058 * gesture)
            const armDrop = unit(stand + transfer * .32)
            if (i !== 4) target.lerp(new V(s * .228, .076, .074), armDrop)
            if (s < 0 && reach) target.lerp(new V(-.146, 1.08 - u.height, .34).lerp(new V(-.089, rest.head.y - .092, .111), sip), reach)
            if (read) target.lerp(new V(s * .154 + (s < 0 ? .29 * sin(pi * flip) : 0), .921 - y + (s < 0 ? .16 * sin(pi * flip) : 0), .30), read)
            if (phoneWeight && (s < 0 || act === 8)) target.lerp(new V(act === 8 ? s * .061 : -.136, .978 - y + .008 * sin(6 * t + s), .292), phoneWeight)
            if (act === 2) target.lerp(new V(s * .23, .98 - y, .22), weight * .55)
            if (act === 3 && s < 0) target.lerp(new V(-.11, .98 - y, .24), weight * .6)
            if (act === 4) target.lerp(new V(s > 0 ? .11 : -.04, .91 - y, .31), weight * .65)
            if (act === 5) target.lerp(new V(s * .115, .82 - y, .29), weight * .7)
            const express = chat * (.16 + .08 * sin(t + s)) + speak * (s < 0 ? .81 : .43) * (.84 + .16 * sin(4 * t + s))
            if (chat) target.lerp(new V(s * (.216 + .091 * sin(t * 2 + s)), .39 + .054 * sin(t * 3 + s), .366), express)
            if (browse && s < 0) target.lerp(new V(-.18, .429 + .072 * sin(t), .445), browse)
            const carrying = current?.type === 'delivery' && secCarry(current)
            if (carrying) target.lerp(new V(s * .215, .18, .336), carrying)
            let d = target.sub(sh), length = clamp(d.length(), .041, L + M - .001); d.normalize()
            const along = (L * L - M * M + length * length) / (2 * length)
            const normal = new V(s * .32, -1, -.43), bend = normal.clone().addScaledVector(d, -normal.dot(d)).normalize()
            const up = d.clone().multiplyScalar(along).addScaledVector(bend, Math.sqrt(Math.max(0, L * L - along * along)))
            const lo = d.clone().multiplyScalar(length).sub(up)
            const ua = aim(new V(s, 0, 0), up), fore = q(Y, -s * pi / 2), la = aim(Z, lo).multiply(fore)
            const hand = q(Y, -s * .18).multiply(q(X, .093 + .015 * typing * sin(11 * t + s))).multiply(fore)
            if (talking || i === 5) hand.premultiply(q(Z, s * .83 * gesture)).premultiply(q(X, -.31 * gesture))
            hand.slerp(i === 4 ? la : q(Z, -s * 1.45), armDrop)
            if (s < 0 && reach) hand.slerp(q(Z, -1.37).multiply(fore), reach)
            if (chat || browse) hand.slerp(la, Math.max(chat, browse))
            if (read || phoneWeight) hand.slerp(q(Z, -s * .89).multiply(fore), Math.max(read, phoneWeight))
            // Share pronation along the forearm instead of twisting only the wrist.
            const axis = lo.clone().normalize(), relative = hand.clone().multiply(la.clone().invert())
            const twist = relative.x * axis.x + relative.y * axis.y + relative.z * axis.z
            la.premultiply(q(axis, clamp(.55 * Math.atan2(twist * Math.sign(relative.w), Math.abs(relative.w)), -.85, .85)))
            pose(upper, ua, spin); pose(lower, la, ua); pose(palm, hand, la)
            for (let j = 0; j < 4; j++) {
                const tap = typing * Math.pow(Math.max(0, sin((12 + j * .73) * t + j * 2.5 + s)), 4)
                const curl = i === 4 ? .43 : mouse || talking || i === 5 ? .14 : .09 + .17 * tap + .16 * stand + .24 * reach
                const name = ['index', 'middle', 'ring', 'pinky'][j]
                pose(name + '_01' + side, q(X, curl).multiply(hand), hand)
                by[name + '_02' + side].quaternion.setFromAxisAngle(Z, s * curl * .79)
            }
        }
        if (stand > 0 && i !== 4) {
            const parcel = current?.type === 'delivery' ? secCarry(current) : 0
            for (const { name, frames, arm } of u.tracks) {
                const bone = by[name]
                if (arm) {
                    const idle = frames[5].clone().slerp(frames[22], .48 + .073 * sin(1.41 * t))
                    bone.quaternion.slerp(idle, stand * (1 - parcel) * (1 - chat) * (1 - browse) * (name.endsWith('_r') ? 1 - reach : 1))
                }
                if (walk) bone.quaternion.slerp(frames[first].clone().slerp(frames[second], alpha), walk * (arm ? 1 - parcel : 1))
            }
        }
        mug.visible = take || (i === 1 && !coffee?.holding)
        if (current === coffee && running) coffee.holding = take
        if (i === 1 && !take) { mug.position.set(-3.955, 1.126, -1.701); mug.rotation.set(0, -pi / 2, 0) }
        if (take) {
            const v = by.hand_r.getWorldPosition(new V())
            mug.position.copy(v).add(new V(.075, .05, .085).applyAxisAngle(Y, yaw)); mug.rotation.set(-.47 * sip, yaw, 0, 'YXZ')
        }
        if (upperPath !== undefined) return
        let v = by.head.getWorldPosition(new V()); v.y += .226; v.project(camera)
        const p = coords[0][i]; if (p) { p[0] = (1 + v.x) * 50; p[1] = (1 - v.y) * 50 }
        if (!cam && spots[i] && p) { spots[i].style.left = p[0] + '%'; spots[i].style.top = p[1] + '%' }
    }
    const pet = group(scene), fur = 0xb97742
    function fluff(x, y, z, a, b, c, col = fur, parent = pet) { return item(parent, x, y, z, a, b, c, col, 0) }
    fluff(0, .197, 0, .082, .096, .196)
    const head = group(pet); head.position.set(0, .284, .167)
    fluff(0, 0, 0, .096, .089, .085, fur, head)
    fluff(0, -.035, .057, .06, .04, .038, 0xffebd2, head)
    for (const side of [-1, 1]) {
        fluff(.04 * side, .009, .075, .01, .014, .008, 0x291d15, head)
        const ear = new T.Mesh(new T.ConeGeometry(.038, .085, 10), new T.MeshStandardMaterial({ color: fur }))
        ear.position.set(side * .057, .081, 0); ear.rotation.z = -side * .23; head.add(ear)
    }
    const paws = [], tail = []
    for (let j = 0; j < 4; j++)paws.push(fluff(j % 2 ? .049 : -.049, .093, j < 2 ? .11 : -.113, .026, .088, .032))
    for (let j = 0; j < 13; j++)tail.push(fluff(0, 0, 0, .022, .034, .026, j % 5 === 0 ? 0x724327 : fur))
    shadow(pet, .59, .77)
    let petMixer = null, petLastT = 0, petModel = null, petBaseY = 0
    if (T.GLTFLoader) {
        new T.GLTFLoader().loadAsync('live/pet.glb').then(gltf => {
            for (const c of [...pet.children]) if (c.geometry?.type !== 'PlaneGeometry') c.visible = false
            const m = gltf.scene
            const box = new T.Box3().setFromObject(m), sz = new V(); box.getSize(sz)
            const k = sz.y > 0 ? .35 / sz.y : 1; m.scale.setScalar(k)
            const box2 = new T.Box3().setFromObject(m); m.position.y -= box2.min.y; petBaseY = m.position.y; petModel = m
            m.traverse(o => { if (o.isMesh) { o.castShadow = true; if (o.material && !o.material.map) { o.material = new T.MeshStandardMaterial({ color: 0xd98a4e, roughness: .78, metalness: .04 }) } } })
            pet.add(m)
            if (gltf.animations?.length) {
                petMixer = new T.AnimationMixer(m)
                const clip = gltf.animations.find(a => /walk|run/i.test(a.name)) || gltf.animations[0]
                petMixer.clipAction(clip).play()
            }
        }).catch(() => { })
    }
    const routeCat = new T.CatmullRomCurve3([[-2.83, .24], [-2.02, 1.53], [-.91, 2.13], [.84, 2.08], [1.29, 3.72], [-1.3, 4.04], [-4.18, 3.65], [-4.27, 1.48], [-2.83, .24]].map(([x, z]) => new V(x, 0, z)))
    const vapor = Array.from({ length: 7 }, () => {
        const puff = fluff(0, 0, 0, .027, .038, .025, 0xfff5e6, scene); puff.material.transparent = true; puff.material.depthWrite = false; return puff
    })
    const drops = new Float32Array(300 * 3)
    for (let j = 0; j < drops.length; j += 3) { drops[j] = -5.5; drops[j + 1] = Math.random() * 5; drops[j + 2] = Math.random() * 7 - 3.5 }
    const rainGeo = new T.BufferGeometry()
    rainGeo.setAttribute('position', new T.BufferAttribute(drops, 3))
    const rain = new T.Points(rainGeo, new T.PointsMaterial({ color: 0xbddfff, size: .018, transparent: true, opacity: .78 }))
    scene.add(rain)
    function life(t) {
        const f = (t % 64) / 64, move = unit((f - .16) / .7), progress = ease(move)
        const point = routeCat.getPointAt(progress), dir = routeCat.getTangentAt(progress)
        const walk = Math.sin(move * pi), stride = progress * 255
        pet.position.copy(point); pet.rotation.y = Math.atan2(dir.x, dir.z)
        if (petMixer) { const dt = Math.max(0, t - petLastT); petLastT = t; petMixer.update(dt * (.3 + .9 * walk)) }
        else if (petModel) { petModel.position.y = petBaseY + Math.abs(sin(t * 7)) * .025 * walk; petModel.rotation.z = sin(t * 7) * .045 * walk; petModel.rotation.x = sin(t * 3.5) * .03 * walk }
        head.rotation.y = .48 * sin(t * 1.2) * (1 - walk); head.rotation.x = .18 * sin(t * 1.7)
        paws.forEach((p, j) => { const a = stride + (j === 1 || j === 2 ? pi : 0); p.rotation.x = .65 * sin(a) * walk; p.position.y = .093 + .023 * Math.max(0, cos(a)) * walk })
        tail.forEach((p, j) => { const v = j / 12; p.position.set(.08 * v * sin(2 * t + v), .205 + .285 * v, -.148 - .142 * sin(v * 2.1)) })
        vapor.forEach((p, j) => { const v = (t * .48 + j / 7) % 1; p.position.set(-3.955 + .04 * sin(t * 3 + v * 5), 1.208 + .28 * v, -1.701); p.material.opacity = coffee?.holding ? 0 : .24 * sin(pi * v) })
        rain.visible = stage.dataset.light === 'Yağmur'
        if (rain.visible) { for (let j = 1; j < drops.length; j += 3)drops[j] = (drops[j] + 4.9) % 5; rainGeo.attributes.position.needsUpdate = true }
    }

    function secCarry(path) { return 1 - ease(unit((elapsed - path.begin - path.pause) / 1.4)) }
    const wingCam = new T.OrthographicCamera(-8.225, 8.225, 8.225 * 9 / 16, -8.225 * 9 / 16, .1, 55)
    wingCam.position.set(4, 13, 18); wingCam.lookAt(0, .73, 0); wingCam.updateMatrixWorld()
    const originalBackground = scene.background
    let nextDrop = 130 + Math.random() * 130, upperTime = 0, upperActive = false, upperTexture, wingGeometry, eventTime = -90, occasion = ''
    const extra = new Map()
    const upstairs = new Set([0])
    let nextVisit = 34, guest = null, leaveAt = 0
    const floorOf = i => upstairs.has(i) ? 'Ek kat' : 'Stüdyo'
    function busyBelow(i) {
        return talks.has(i) || outings.has(i) || coffee?.i === i || queue.some(a => a.ids.includes(i)) || (meeting && i in seats)
    }
    function updateLocations() {
        for (const i of [1, 5, 8]) upstairs.delete(i)
        if (guest !== null) { upstairs.delete(guest); guest = null }
        if (busyBelow(0)) upstairs.delete(0)
        else upstairs.add(0)
        for (const [i, s] of extra) if (!upstairs.has(i)) { s.path = null; s.next = elapsed + 3 }
    }
    const floorDefs = [
        [0, -4.5, -2.39, 0, [[-2.8, -2.48], [-2.83, -.59], [-3.67, -.29]], -.85, 13],
        [9, .47, -2.39, 0, [[1.63, -2.42], [1.75, -.39], [3.03, -.22], [3.51, -1.75]], pi, 16],
        [6, -.47, -2.39, 0, [[-1.74, -2.48], [-1.83, .05], [-1.89, 1.36], [-.87, 1.33]], pi, 14],
        [2, -4.94, 1.2, 0, [[-4.94, 1.93], [-3.31, 1.98], [-2.48, 1.22], [-2.52, -.32]], .85, 12],
        [3, 3.36, 2.52, pi / 2, [[3.35, 1.63], [2.32, 1.65], [1.34, 1.54], [.63, 1.22]], pi, 14],
        [7, 5.71, 2.52, -pi / 2, [[5.72, 1.65], [6.34, 1.65], [6.29, -.41], [5.61, -1.81]], pi, 19]
    ]
    function prepareWing() {
        const bytes = Uint8Array.from(atob(wingDepth), c => c.charCodeAt(0))
        const positions = Float32Array.from(new Int16Array(bytes.buffer), v => v / 1000)
        wingGeometry = new T.BufferGeometry()
        wingGeometry.setAttribute('position', new T.BufferAttribute(positions, 3))
        upperTexture = new T.TextureLoader().load(getComputedStyle(wing).backgroundImage.slice(5, -2))
        upperTexture.colorSpace = T.SRGBColorSpace
    }
    for (const [i, x, z, yaw, points, facing, duration] of floorDefs) {
        const actor = { ...crew[i], x, z, yaw, y: crew[i].y + (i === 2 ? .12 : i === 3 || i === 7 ? .07 : .045) }
        extra.set(i, { actor, points, facing, duration, next: ({ 0: 2, 2: 2, 3: 5, 6: 17, 7: 12, 9: 8 })[i] })
    }

    const gift = group(scene), cake = group(scene)
    item(gift, 0, 0, 0, .42, .28, .34, 0xb77b48, 1)
    item(gift, 0, .002, 0, .066, .285, .345, 0xe3b783, 1)
    item(gift, 0, .003, 0, .425, .286, .055, 0xe3b783, 1)
    item(cake, 0, 0, 0, .419, .135, .419, 0xc47d5b, 2)
    item(cake, 0, .067, 0, .427, .035, .427, 0xffe3bd, 2)
    for (let j = 0; j < 6; j++) {
        const x = .12 * sin(j * pi / 3), z = .12 * cos(j * pi / 3)
        item(cake, x, .132, z, .016, .107, .016, 0x54b7cb, 2)
        item(cake, x, .204, z, .012, .026, .012, 0xff9824, 0)
    }
    cake.position.set(-4.18, .523, 2.74)
    gift.visible = cake.visible = false
    window.wingEvent = type => {
        if (!wingGeometry) prepareWing()
        occasion = type; eventTime = elapsed
        if (type === 'party') celebrate()
    }
    function renderUpper() {
        upperTime = elapsed
        if (api.auto && upperTime > nextDrop && upperTime - eventTime > 55) { window.wingEvent('delivery'); nextDrop = upperTime + 240 + Math.random() * 300 }
        updateLocations()
        const time = upperTime - eventTime
        cake.visible = upperActive && occasion === 'party' && time < 36
        gift.visible = upperActive && occasion === 'delivery' && time < 30


        for (const u of crew) {
            const present = upstairs.has(u.i)
            u.root.visible = u.shadowRoot.visible = upperActive === present
            u.chair.visible = !upperActive
            u.mug.visible = false
            if (!present) continue
            if (!upperActive) {
                u.chair.position.x = u.x; u.chair.position.z = u.z
            }
            const spot = extra.get(u.i)
            const visitor = (u.i === 1 || u.i === 5) && occasion === 'party' && time < 36
            if (visitor) {
                const left = u.i === 1
                if (u.party?.event !== eventTime) {
                    const x = left ? -5.92 : -2.17
                    const points = left ? [[-5.95, 3.74], [-5.29, 3.15]] : [[-2.45, 3.31], [-3.48, 2.88]]
                    u.party = route({ ...u, x, z: 4.35, yaw: pi }, false, 'pair', left ? 0 : 1, 2, 24, { points, facing: left ? 2.19 : -1.91, standing: true })
                    u.party.begin = eventTime; u.party.sync = eventTime + 4; u.party.event = eventTime
                }
                if (!upperActive) continue
                u.chair.visible = false
                renderWorker(u, upperTime + u.i, u.party)
                u.mug.visible = false
                continue
            }
            const courier = u.i === 8

            if (courier) {
                if (!u.delivery || u.delivery.event !== eventTime) {
                    const points = [[-6.34, 2.67], [-6.47, .29], [-5.27, -.66]]
                    u.delivery = route({ ...u, x: -6.31, z: 4.16, yaw: pi }, false, 'delivery', 0, 1, 2, { points, facing: pi, standing: true })
                    u.delivery.begin = eventTime; u.delivery.event = eventTime
                }
                if (!upperActive) continue
                renderWorker(u, upperTime, u.delivery)
                const a = u.delivery.steps.find(s => s.kind === 'social')
                const f = ease(unit((time - a.start) / 1.4))
                const pos = new V(0, .19, .35).applyAxisAngle(Y, u.root.rotation.y).add(u.root.position)
                if (f < 1) gift.position.copy(pos).lerp(new V(-5.27, .948, -1.32), f)
                else gift.position.set(-5.27, .948, -1.32)
                continue
            }
            if (!spot) continue
            const { actor, points, facing, duration } = spot
            if (spot.path && elapsed - spot.path.begin >= spot.path.time) {
                spot.path = null; spot.next = elapsed + 10 + Math.random() * 27
            }
            if ([0, 2].includes(u.i) && !spot.path && elapsed >= spot.next && api.auto) {
                const duo = [extra.get(0), extra.get(2)]
                if (duo.every(s => upstairs.has(s.actor.i) && !s.path && elapsed >= s.next)) {
                    duo.forEach((s, k) => s.path = route(s.actor, false, 'pair', k, 2, 14, s))
                    const sync = elapsed + Math.max(...duo.map(s => s.path.pause))
                    duo.forEach(s => s.path.sync = sync)
                }
            } else if (!spot.path && elapsed >= spot.next && api.auto) {
                const type = [0, 2].includes(u.i) ? 'pair' : 'browse'
                spot.path = route(actor, false, type, u.i === 2 ? 1 : 0, 2, duration, { points, facing })
                spot.path.sync = elapsed + spot.path.pause
            }
            if (!upperActive) continue
            renderWorker(actor, elapsed + u.i * 1.79, spot.path || false)
            u.mug.visible = false
        }
        if (upperActive) {
            gpu.render(scene, wingCam)
            if (!wing._names) {
                wing._names = ['Atlas', 'Vega', 'Luna', 'Nova', 'Orion', 'Kaya', 'Maya', 'Titan', 'Echo', 'Mira'].map(n => {
                    const d = el('div'); d.textContent = n
                    d.style.cssText = 'position:absolute;transform:translate(-50%,-100%);padding:3px 8px;border-radius:999px;background:rgba(15,23,42,.75);color:#f8fafc;font:600 11px/1.2 system-ui,sans-serif;border:1px solid rgba(255,255,255,.18);pointer-events:none;white-space:nowrap;z-index:20;display:none'
                    wing.appendChild(d); return d
                })
            }
            const v = new V(), names = ['Kaan (Genel Müdür)', 'Zeynep (Sosyal Medya & Trend)', 'Defne (Senaryo & İçerik)', 'Ece (Görsel & UI/UX Tasarım)', 'Can (Video Prodüksiyon)', 'Selin (Kalite & Güvenlik)', 'Emre (Yazılım & SaaS Mimarı)', 'Burak (ERP & CRM Uzmanı)', 'Mert (B2B Satış & Müşteri)', 'Elif (Finans & Analitik)']
            wing._names.forEach((d, i) => {
                if (!upstairs.has(i)) { d.style.display = 'none'; return }
                const u = crew[i]; v.set(u.root.position.x, 1.82, u.root.position.z).project(wingCam)
                d.textContent = names[i]
                d.style.display = 'block'; d.style.left = (v.x * 50 + 50) + '%'; d.style.top = (-v.y * 50 + 50) + '%'
            })
        }
    }
    function changeScene(upper) {
        if (upper && !wingGeometry) prepareWing()
        upperActive = upper
        if (upper) wing.prepend(canvas)
        else stage.insertBefore(canvas, spots[0])
        canvas.hidden = !upper && !!cam
        scene.background = upper ? upperTexture : originalBackground
        shell.geometry = upper ? wingGeometry : depth
        pet.visible = !upper
        rain.visible = false
        vapor.forEach(v => v.visible = !upper)
        gift.visible = cake.visible = false
        for (const u of crew) u.root.visible = u.shadowRoot.visible = u.chair.visible = true
    }
    let last = 0, previous = ''
    const camPresets = {
        overview: { pos: [6.31, 8.06, 12.6], look: [0, .821, 0], zoom: 1 },
        meeting: { pos: [2.4, 5.8, 8.5], look: [-1.2, .85, 1.2], zoom: 1.45 },
        lounge: { pos: [-5.5, 6.4, 9.8], look: [-2.2, .8, 2.1], zoom: 1.35 },
        wide: { pos: [7.5, 9.5, 14.5], look: [0, .75, 0], zoom: .88 },
        dept_mgmt: { pos: [2.4, 5.8, 8.5], look: [-1.2, .85, 1.2], zoom: 1.35 },
        dept_tech: { pos: [4.8, 6.5, 10.2], look: [1.8, .82, 1.6], zoom: 1.4 },
        dept_media: { pos: [3.5, 6.4, 9.8], look: [-.2, .85, -.2], zoom: 1.35 },
        dept_sales: { pos: [5.4, 6.4, 10.8], look: [2.6, .8, 2.2], zoom: 1.45 }
    }
    function setCameraPreset(name) {
        const p = camPresets[name] || camPresets.overview
        camera.position.set(...p.pos); camera.lookAt(...p.look); camera.zoom = p.zoom; camera.updateProjectionMatrix(); camera.updateMatrixWorld()
    }
    function focusAgent(i) {
        const u = crew[i]; if (!u) return
        const { x, z } = u.root.position
        camera.position.set(x + 3.2, 4.4, z + 6.2); camera.lookAt(x, .9, z); camera.zoom = 1.8; camera.updateProjectionMatrix(); camera.updateMatrixWorld()
    }
    function snapshot() {
        return crew.map((u, i) => ({ i, x: u.root.position.x, z: u.root.position.z, status: status(i) || 'Çalışıyor' }))
    }
    const api = {
        auto: localStorage.getItem('coffee') !== 'off', status, eligible, floorOf, get meeting() { return meeting }, get ending() { return ending },
        setAtmosphere, getAtmosphere: () => atmoMode, setCameraPreset, focusAgent, snapshot,
        brief() { if (!meeting) { brief = true; meeting = true; returnAt = 0; mark() } },
        meet() { if (meeting) ending = true; else meeting = true; mark() },
        choices(i) { return options(i).map(a => [a.type, labelsByType[a.type]]) },
        request(i, type = "coffee") {
            const a = options(i).find(a => a.type === type)
            if (a) { queue.push(a); mark() }
        }, toggle() { api.auto = !api.auto; localStorage.setItem('coffee', api.auto ? 'on' : 'off') }
    }
    function tick(now) {
        requestAnimationFrame(tick)
        if (document.hidden || (cam && wing.hidden) || now - last < 32) return
        if (upperActive === wing.hidden) changeScene(!wing.hidden)

        elapsed += Math.min(.1, (now - last) / 1000); last = now
        if (coffee && elapsed - coffee.begin >= coffee.time) { coffee = null; next = elapsed + 10 }
        for (const [i, path] of outings) if (elapsed - path.begin >= path.time) { outings.delete(i); next = elapsed + 4 + Math.random() * 11 }
        if (meeting && !coffee && !outings.size) {
            if (!talks.size && !ending) for (const i of [0, 2, 8]) talks.set(i, route(crew[i], true))
            for (const [i, path] of talks) {
                if (!ending && elapsed - path.begin >= path.pause) path.begin = elapsed - path.pause - .01
                if (elapsed - path.begin >= path.time) talks.delete(i)
            }
            if (brief && !ending && talks.size === 3 && [...talks.values()].every(p => elapsed - p.begin >= p.pause)) {
                if (!returnAt) returnAt = elapsed + 12
                if (elapsed >= returnAt) ending = true
            }
            if (!talks.size && ending) { brief = false; meeting = ending = false; next = elapsed + 10 }
        }
        if (!meeting && !coffee && !outings.size) {
            if (queue.length) { const a = queue.shift(); if (!a.ids.some(i => count(i))) startActivity(a) }
            else if (api.auto && elapsed > next) {
                const pool = options().filter(a => a.type !== previousType)
                const a = random(pool)
                if (a) { previousType = a.type; startActivity(a) }
                else { previousType = ''; next = elapsed + 5 }
            }
        }
        renderUpper()
        if (!upperActive) crew.forEach((u, i) => { if (!upstairs.has(i)) renderWorker(u, elapsed + 1.78 * i) })
        if (chosen >= 0 && panel.querySelector('.dot')) panel.querySelector('.dot').textContent = floorOf(chosen) + ' · ' + jobState(chosen)
        const val = crew.map(u => floorOf(u.i) + status(u.i)).join('|')
        if (val !== previous) { mark(); previous = val }
        if (!upperActive) { life(elapsed); gpu.render(scene, camera) }
    }
    window.liveRoom = api; tick(performance.now()); stage.insertBefore(canvas, spots[0])
    if (!cam) film.pause()
}
livingRoom().catch(e => { console.error(e); window.renderFailed = true })



