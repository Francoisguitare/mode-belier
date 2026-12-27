// Scène 3D : personnages sculptés, décor flou, caméra à la première personne.
const Scene3D = (() => {
  const T = THREE, LOW = /Mobi|Android|iPhone|iPad/.test(navigator.userAgent);
  let R, cam, sc, key, rim, rim2, hemi, back, table, cv, char = null, horns = null, ready = false, t0 = 0, calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const SIL = { value: 0 }; // 1 = silhouette anonyme
  const cache = {}, S = { lean: 0, leanT: 0, shake: 0, talk: 0, mood: "neutre", moodT: 0, hit: 0, charge: 0, chargeV: 0, horn: 0, hornT: 0, look: [0, 0], frame: .5, zoom: 1, dust: [] , par: [0, 0] };
  const b64 = (s, C) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new C(u.buffer); };

  function felt(opt = {}) {
    const m = new T.MeshStandardMaterial({ roughness: opt.rough ?? .82, metalness: 0 });
    m.userData.u = { hue: { value: 0 }, fuzz: { value: opt.fuzz ?? .55 }, gr: { value: opt.grain ?? 1 }, flash: { value: 0 } };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, m.userData.u, { sil: SIL });
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 aCol;varying vec4 vC;varying vec3 vO;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvC=aCol;vO=position;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec4 vC;varying vec3 vO;uniform float hue,fuzz,gr,flash,sil;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 hr(vec3 c,float a){vec3 k=vec3(.57735);return c*cos(a)+cross(k,c)*sin(a)+k*dot(k,c)*(1.-cos(a));}
float gN,gB;`)
        .replace("#include <color_fragment>", `vec3 q=vO*vec3(1.,.45,.7);gB=n3(q*40.);gN=gB*.6+n3(q*95.)*.4;
vec3 bc=pow(vC.rgb,vec3(2.2));if(hue!=0.)bc=max(hr(bc,hue),0.);diffuseColor.rgb=bc*(1.+(gN-.5)*.42*gr)*mix(.35,1.,vC.a);`)
        .replace("#include <normal_fragment_maps>", `vec3 dp1=dFdx(vViewPosition),dp2=dFdy(vViewPosition);float hx=dFdx(gB),hy=dFdy(gB);vec3 r1=cross(dp2,normal),r2=cross(normal,dp1);float dt=dot(dp1,r1);
vec3 g=sign(dt)*(hx*r1+hy*r2);normal=normalize(abs(dt)*normal+g*.0085*gr);`)
        .replace("#include <output_fragment>", `float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.6);outgoingLight+=diffuseColor.rgb*fr*fuzz*vC.a*(vec3(.6)+reflectedLight.directDiffuse*3.);outgoingLight*=mix(.6,1.,vC.a);outgoingLight+=vec3(1.,.9,.8)*flash;
outgoingLight=mix(outgoingLight,vec3(.010,.006,.010)+vec3(1.,.70,.44)*fr*.62*clamp(normal.y*.45+.62,0.,1.),sil);
#include <output_fragment>`);
    };
    return m;
  }
  function geo(p, mirror) {
    const g = new T.BufferGeometry(), v = b64(p.v, Int16Array), n = b64(p.n, Int8Array), c = b64(p.c, Uint8Array), t = b64(p.t, Uint16Array);
    const pos = new Float32Array(v.length), k = p.s / 32767; for (let i = 0; i < v.length; i++) pos[i] = v[i] * k * (mirror && i % 3 === 0 ? -1 : 1);
    const nn = new Float32Array(n.length); for (let i = 0; i < n.length; i++) nn[i] = n[i] / 127 * (mirror && i % 3 === 0 ? -1 : 1);
    if (mirror) for (let i = 0; i < t.length; i += 3) { const a = t[i]; t[i] = t[i + 1]; t[i + 1] = a; }
    g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("normal", new T.BufferAttribute(nn, 3));
    g.setAttribute("aCol", new T.BufferAttribute(c, 4, true)); g.setIndex(new T.BufferAttribute(t, 1)); return g;
  }
  function iris(col, pup) {
    const c = document.createElement("canvas"); c.width = 512; c.height = 256; const x = c.getContext("2d");
    x.fillStyle = "#f4ead9"; x.fillRect(0, 0, 512, 256);
    const X = 128, Y = 128, r = pup === "point" ? 34 : 50; // le centre u=.25 regarde +z
    let g = x.createRadialGradient(X, Y, 4, X, Y, r); g.addColorStop(0, col); g.addColorStop(.7, col); g.addColorStop(1, "#1a0f08"); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill();
    x.strokeStyle = "rgba(0,0,0,.28)"; x.lineWidth = 1.4; for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283; x.beginPath(); x.moveTo(X + Math.cos(a) * r * .4, Y + Math.sin(a) * r * .4); x.lineTo(X + Math.cos(a) * r * .93, Y + Math.sin(a) * r * .93); x.stroke(); }
    x.fillStyle = "#0a0606"; x.beginPath();
    if (pup === "slit") x.ellipse(X, Y, 9, 42, 0, 0, 7); else if (pup === "barre") x.roundRect(X - 32, Y - 10, 64, 20, 9); else x.arc(X, Y, pup === "point" ? 20 : 24, 0, 7); x.fill();
    const tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding; tx.anisotropy = 4; return tx;
  }
  const hexGeo = (g, col) => { const n = g.attributes.position.count, a = new Uint8Array(n * 4), c = new T.Color(col).getHex(T.SRGBColorSpace); for (let i = 0; i < n; i++) { a[i * 4] = c >> 16; a[i * 4 + 1] = c >> 8 & 255; a[i * 4 + 2] = c & 255; a[i * 4 + 3] = 255; } g.setAttribute("aCol", new T.BufferAttribute(a, 4, true)); return g; };

  function build(k, d) {
    const G = new T.Group(), H = new T.Group(), P = {}, m = d.meta; G.add(H);
    const mats = { peau: felt({ fuzz: .7 }), tissu: felt({ fuzz: .35, rough: .95 }), lisse: felt({ fuzz: .1, rough: .35, grain: .25 }) };
    const BODY = ["veste", "revers"], SM = ["truffe", "lunettes", "dents", "dentsbas", "perles", "corneD", "cravate"];
    const add = (p, mir) => {
      const mat = BODY.includes(p.name) || p.name === "chemise" || p.name === "col" ? mats.tissu : SM.includes(p.name) ? mats.lisse : mats.peau;
      const o = new T.Mesh(geo(p, mir), mat); o.position.set(mir ? -p.piv[0] : p.piv[0], p.piv[1], p.piv[2]); o.castShadow = o.receiveShadow = true;
      (["veste", "chemise", "revers", "col", "cravate", "perles", "cou"].includes(p.name) ? G : H).add(o); P[mir ? p.name.replace(/D$/, "") + "G" : p.name] = o; if (mir) o.userData.g = 1; return o;
    };
    for (const p of d.parts) { add(p); if (/D$/.test(p.name) || /^tent/.test(p.name)) add(p, true); }
    if (P.dentsbas) P.machoire.attach ? (P.machoire.add(P.dentsbas), P.dentsbas.position.set(0, 0, 0)) : 0;
    const [ex, ey, ez, er] = m.eyes, tex = iris(m.iris, m.pup), em = new T.MeshStandardMaterial({ map: tex, roughness: .12 }), eyes = [], lids = [], brows = [];
    for (const s of [-1, 1]) {
      const e = new T.Group(); e.position.set(ex * s, ey, ez); const ball = new T.Mesh(new T.SphereGeometry(er, 28, 20), em); const bw = new T.Group(); bw.add(ball); e.add(bw);
      const gl = new T.Mesh(new T.SphereGeometry(er * .13, 8, 8), new T.MeshBasicMaterial({ color: 0xffffff })); gl.position.set(-er * .3, er * .38, er * .86); e.add(gl);
      if (!m.tourelle) { const up = new T.Mesh(hexGeo(new T.SphereGeometry(er * 1.09, 26, 12, 0, 6.2832, 0, 1.5708), m.lid), mats.peau), lo = new T.Mesh(hexGeo(new T.SphereGeometry(er * 1.075, 26, 12, 0, 6.2832, 1.5708, 1.5708), m.lid), mats.peau); up.castShadow = true; e.add(up, lo); lids.push([up, lo, s]); }
      if (m.brow) { const b = new T.Mesh(hexGeo(new T.CapsuleGeometry(m.brow[1] * 1.25, m.brow[2], 5, 10), m.brow[0]), mats.peau); const bg = new T.Group(); b.rotation.z = Math.PI / 2; b.scale.set(1, 1, .8); bg.add(b); bg.position.set(0, er * 1.32, er * .55); bg.castShadow = true; e.add(bg); brows.push([bg, s, er]); }
      if (m.tourelle) { const tg = s > 0 ? P.tourelleD : P.tourelleG; H.add(e); e.position.set(.665 * s, .215, .575); tg.attach(e); } else H.add(e);
      eyes.push([bw, gl, e]);
    }
    if (m.langue) { const sh = new T.Shape(); sh.moveTo(-.035, 0); sh.lineTo(-.03, .5); sh.lineTo(-.1, .72); sh.lineTo(0, .56); sh.lineTo(.1, .72); sh.lineTo(.03, .5); sh.lineTo(.035, 0); const l = new T.Mesh(new T.ShapeGeometry(sh), new T.MeshStandardMaterial({ color: 0x9c1236, side: 2, roughness: .4 })); l.rotation.x = Math.PI / 2; l.position.set(0, -.2, .75); H.add(l); P.langue = l; }
    if (m.larme) { const l = new T.Mesh(new T.SphereGeometry(.055, 14, 12), new T.MeshPhysicalMaterial({ color: 0xcfeaff, roughness: .02, transparent: true, opacity: .8 })); l.scale.y = 1.5; H.add(l); P.larme = l; }
    if (m.mous) { const mt = new T.LineBasicMaterial({ color: 0xf5efe2 }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const g = new T.BufferGeometry().setFromPoints([0, .33, .66, 1].map(u => new T.Vector3(s * (.17 + u * .85), -.30 - i * .06 + (1 - i) * u * .16, .82 - u * .3))); H.add(new T.Line(g, mt)); } }
    G.userData = { k, H, P, m, mats, eyes, lids, brows, blink: 2, bl: 0, tk: 0 }; return G;
  }
  async function load(k) { if (!cache[k]) cache[k] = fetch(`models/${k}.json`).then(r => { if (!r.ok) throw Error(k); return r.json(); }).then(d => build(k, d)).catch(e => { delete cache[k]; throw e; }); return cache[k]; }

  // Décors : peints tout petits puis agrandis, pour un flou de profondeur sans coût
  const DEC = {
    bureau: ["#3b4a5e", "#141b26", x => { win(x, 8, 8, 34, 58, "#a9c4dc"); win(x, 50, 8, 34, 58, "#8fb0cc"); x.fillStyle = "#1d2735"; x.fillRect(98, 20, 56, 90); books(x, 100, 26, 52, 5); lampe(x, 78, 62, "#ffd98f"); }],
    bureau2: ["#4a1c18", "#170706", x => { x.fillStyle = "#2a0e0b"; for (let i = 0; i < 6; i++) x.fillRect(i * 27 + 3, 6, 21, 120); win(x, 52, 14, 56, 40, "#e8b06a"); lampe(x, 24, 56, "#ffcf7a"); lampe(x, 138, 56, "#ffcf7a"); }],
    biblio: ["#4a3a26", "#170f08", x => { x.fillStyle = "#24170b"; x.fillRect(0, 0, 160, 128); books(x, 4, 6, 44, 7); books(x, 112, 6, 44, 7); win(x, 56, 10, 48, 52, "#e9d9ae"); lampe(x, 52, 78, "#ffd27a"); lampe(x, 110, 74, "#ffd27a"); }],
    salon: ["#5d6b46", "#1c2415", x => { for (let i = 0; i < 160; i += 12) { x.fillStyle = "rgba(255,240,190,.10)"; x.fillRect(i, 0, 5, 160); } win(x, 58, 10, 44, 46, "#ffe2a8"); lampe(x, 26, 48, "#ffc56b"); x.fillStyle = "#7a4a2a"; x.fillRect(118, 16, 28, 34); x.fillStyle = "#c9b27a"; x.fillRect(121, 19, 22, 28); }],
    bar: ["#5a3410", "#170b03", x => { x.fillStyle = "#2c1706"; x.fillRect(0, 24, 160, 5); x.fillRect(0, 62, 160, 5); for (let i = 0; i < 26; i++) { x.fillStyle = ["#d98a2b", "#6b9a4a", "#b5402a", "#e8d2a0", "#487a8a"][i % 5]; const y = i < 13 ? 8 : 44; x.fillRect((i % 13) * 12 + 4, y, 6, y ? 18 : 18); } for (const a of [30, 80, 130]) lampe(x, a, 34, "#ffb84d"); }],
    cuisine: ["#7d8f8c", "#22302f", x => { win(x, 12, 12, 52, 44, "#dff0ea"); x.fillStyle = "#4e625f"; x.fillRect(76, 10, 78, 40); x.fillStyle = "#93a8a2"; for (let i = 0; i < 3; i++) x.fillRect(79 + i * 25, 14, 21, 32); x.fillStyle = "#33423f"; x.fillRect(0, 84, 160, 6); lampe(x, 112, 66, "#ffe0a0"); }],
    garage: ["#5b4632", "#17100a", x => { x.fillStyle = "#2c2118"; x.fillRect(0, 0, 160, 14); win(x, 96, 20, 58, 56, "#cfd8d6"); x.fillStyle = "#b5341f"; x.fillRect(6, 58, 62, 26); x.fillStyle = "#e8e2d0"; x.fillRect(10, 66, 9, 8); for (let i = 0; i < 6; i++) { x.fillStyle = "#8b8378"; x.fillRect(10 + i * 10, 22, 3, 20); } lampe(x, 50, 16, "#fff0c0"); }],
    nuit: ["#26324a", "#070a12", x => { x.fillStyle = "#0b0f1a"; for (let i = 0; i < 12; i++) x.fillRect(i * 14, 40 + (i * 37 % 34), 12, 120); for (let i = 0; i < 46; i++) { x.fillStyle = i % 3 ? "#ffcf7a" : "#9ec5ff"; x.fillRect(i * 53 % 158, 48 + i * 29 % 70, 2.4, 3); } x.fillStyle = "#e9edf5"; x.beginPath(); x.arc(122, 22, 10, 0, 7); x.fill(); }],
    pre: ["#a3222c", "#4a0a12", x => { const g = x.createRadialGradient(80, 60, 5, 80, 60, 90); g.addColorStop(0, "#d9402f"); g.addColorStop(1, "rgba(90,12,20,0)"); x.fillStyle = g; x.fillRect(0, 0, 160, 160); }]
  };
  function win(x, a, b, w, h, c) { const g = x.createLinearGradient(0, b, 0, b + h); g.addColorStop(0, c); g.addColorStop(1, "#fff6e0"); x.fillStyle = g; x.fillRect(a, b, w, h); x.fillStyle = "rgba(20,14,10,.6)"; x.fillRect(a + w / 2 - 1, b, 2, h); x.fillRect(a, b + h / 2 - 1, w, 2); }
  function books(x, a, b, w, n) { for (let r = 0; r < n; r++) for (let i = 0; i < w / 5; i++) { x.fillStyle = ["#8a3b2a", "#c9a45a", "#3a5a6b", "#6b6f4a", "#a9a29a"][(i * 7 + r * 3) % 5]; x.fillRect(a + i * 5, b + r * 16 + (i * 13 % 4), 4, 12 - (i * 13 % 4)); } }
  function lampe(x, a, b, c) { const g = x.createRadialGradient(a, b, 1, a, b, 30); g.addColorStop(0, c); g.addColorStop(.25, c + "99"); g.addColorStop(1, c + "00"); x.fillStyle = g; x.fillRect(a - 30, b - 30, 60, 60); }
  function decor(k) {
    const [a, b, f] = DEC[k] || DEC.pre, s = document.createElement("canvas"); s.width = s.height = 160; let x = s.getContext("2d"); let g = x.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, 160, 160); f(x);
    const m = document.createElement("canvas"); m.width = m.height = 40; const y = m.getContext("2d"); y.imageSmoothingQuality = "high"; y.drawImage(s, 0, 0, 40, 40);
    const o = document.createElement("canvas"); o.width = o.height = 512; x = o.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(m, 0, 0, 512, 512);
    x.globalCompositeOperation = "lighter"; const rnd = i => (Math.sin(i * 91.7 + k.length * 13) * 43758.5) % 1; for (let i = 0; i < 26; i++) { const r = 8 + Math.abs(rnd(i)) * 22; x.fillStyle = `rgba(255,${190 + (i % 5) * 12},${130 + (i % 4) * 25},${.025 + Math.abs(rnd(i + 9)) * .06})`; x.beginPath(); x.arc(Math.abs(rnd(i + 3)) * 512, Math.abs(rnd(i + 5)) * 340, r, 0, 7); x.fill(); }
    x.globalCompositeOperation = "source-over"; g = x.createRadialGradient(256, 230, 120, 256, 256, 380); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.6)"); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    const t = new T.CanvasTexture(o); t.encoding = T.sRGBEncoding; return t;
  }

  function init(canvas) {
    cv = canvas; R = new T.WebGLRenderer({ canvas, antialias: true, alpha: !!window.THUMB, powerPreference: "high-performance", preserveDrawingBuffer: false }); R.setPixelRatio(Math.min(devicePixelRatio || 1, LOW ? 1.75 : 2)); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .98; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    sc = new T.Scene(); cam = new T.PerspectiveCamera(28, 1, .1, 60); sc.add(cam);
    hemi = new T.HemisphereLight(0xffe9d0, 0x2a1a22, .55); sc.add(hemi);
    key = new T.SpotLight(0xffe2bd, 2.6, 0, .55, .7, 0); key.position.set(-4.2, 5.2, 7); key.target.position.set(0, -.6, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0006; key.shadow.normalBias = .03; key.shadow.camera.near = 4; key.shadow.camera.far = 16; sc.add(key, key.target);
    rim = new T.DirectionalLight(0xff5a3c, 2.4); rim.position.set(4, 2.5, -4); sc.add(rim); rim2 = new T.DirectionalLight(0xbfd6ff, .9); rim2.position.set(-5, 1.5, -3); sc.add(rim2);
    back = new T.Mesh(new T.PlaneGeometry(26, 26), new T.MeshBasicMaterial({ toneMapped: false })); back.position.set(0, .5, -9); if (!window.THUMB) sc.add(back);
    table = new T.Mesh(new T.BoxGeometry(14, .3, 2.6), new T.MeshStandardMaterial({ color: 0x4a2615, roughness: .45 })); table.position.set(0, -3.15, 1.9); table.receiveShadow = true; sc.add(table);
    const pg = new T.BufferGeometry(); pg.setAttribute("position", new T.BufferAttribute(new Float32Array(60 * 3).fill(99), 3)); S.pts = new T.Points(pg, new T.PointsMaterial({ color: 0xffe3b0, size: .09, transparent: true, opacity: .9, depthWrite: false })); S.pts.frustumCulled = false; sc.add(S.pts);
    addEventListener("resize", size); addEventListener("pointermove", e => { S.par = [(e.clientX / innerWidth - .5), (e.clientY / innerHeight - .5)]; }, { passive: true }); size(); ready = true; requestAnimationFrame(loop);
    load("belier").then(g => { const h = g.userData.P.corneD; horns = new T.Group(); for (const s of [1, -1]) { const o = new T.Mesh(s > 0 ? h.geometry : g.userData.P.corneG.geometry, g.userData.mats.lisse); o.rotation.set(-.35, s * 2.75, s * .15); o.scale.setScalar(.62); const w = new T.Group(); w.add(o); w.userData.s = s; horns.add(w); } cam.add(horns); }).catch(() => {});
  }
  function size() { if (!R) return; const w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  async function show(k, place, tint) {
    const tok = S.tok = Symbol(); back.material.map?.dispose(); back.material.map = decor(place); back.material.needsUpdate = true; rim.color.set(tint || "#ff5a3c"); table.visible = place !== "pre";
    const g = await load(k); if (tok !== S.tok) return; if (char) sc.remove(char); char = g; sc.add(g); g.position.set(0, -1.2, 0); S.enter = 0; S.lean = S.leanT = .2; S.mood = "neutre"; S.talk = 0; S.chargeV = S.charge = 0;
  }
  function burst(n = 40) { for (let i = 0; i < n; i++) S.dust.push({ p: [(Math.random() - .5) * 1.2, -.2 + (Math.random() - .5), 1.6], v: [(Math.random() - .5) * 7, Math.random() * 5 - 1, Math.random() * 3], l: .5 + Math.random() * .5 }); S.dust = S.dust.slice(-60); }
  const ez = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt));
  function step(dt, t) {
    S.shake = Math.max(0, S.shake - dt * 2.2); S.lean = ez(S.lean, S.leanT, 2.5, dt); S.hit = Math.max(0, S.hit - dt * 1.7); S.horn = ez(S.horn, S.hornT, 5, dt); S.moodT = Math.max(0, S.moodT - dt); if (S.moodT === 0) S.mood = "neutre"; S.enter = Math.min(1, (S.enter || 0) + dt * 1.8);
    // à contre-jour : on voit quelqu'un, sans savoir qui
    const om = S.om = ez(S.om || 0, S.ombre ? 1 : 0, S.ombre ? 12 : 5, dt); key.intensity = 2.6 * (1 - .985 * om); hemi.intensity = .55 * (1 - .9 * om); rim.intensity = 2.4 + om * 1.6; rim2.intensity = .9 + om * .9; SIL.value = om; if (char) for (const [bw, gl] of char.userData.eyes) { bw.children[0].material.color.setScalar(1 - .985 * om); gl.visible = om < .4; }
    if (S.chargeV) { S.charge += dt * 3.1; if (S.charge >= 1 && !S.boom) { S.boom = 1; S.hit = 1.3; S.shake = calm ? 0 : 1.1; burst(); S.onBoom?.(); } if (S.charge >= 2.2) { S.chargeV = S.charge = S.boom = 0; } }
    const c = S.charge, push = c <= 0 ? 0 : c < .35 ? -c * 1.2 : c < 1 ? -.42 + (c - .35) / .65 * 3.4 : Math.max(0, 2.98 - (c - 1) * 2.6);
    const asp = cam.aspect, need = Math.max(3.55 / asp, 5.1) * S.zoom, f = Math.tan(cam.fov * Math.PI / 360), D = need / (2 * f) / (asp < .8 ? Math.max(.62, 1 - S.frame) + .10 : 1), vh = 2 * f * D;
    const sh = S.shake * S.shake * .13; cam.position.set(S.par[0] * .35 + Math.sin(t * .4) * .04 + (Math.random() - .5) * sh, -.55 + S.par[1] * -.15 + (Math.random() - .5) * sh, D - push * .8);
    cam.lookAt(S.par[0] * .1, -.55, 0); cam.rotation.z = (Math.random() - .5) * sh * .3;
    const off = asp < .8 ? S.frame * .5 : (S.side || 0); const w = cv.width, h = cv.height; if (asp < .8) cam.setViewOffset(w, h, 0, h * off * .96, w, h); else if (S.side) cam.setViewOffset(w, h, w * S.side, h * (S.sideY || 0), w, h); else cam.clearViewOffset();
    back.scale.setScalar(Math.max(.6, vh * (D + 9) / D / 26 * Math.max(1, asp) * 1.75)); back.position.y = -.55 - off * vh * (D + 9) / D * .55;
    if (horns) for (const o of horns.children) { const s = o.userData.s, z = -3, hh = f * 3, ww = hh * asp; o.position.set(s * (ww * (1.04) + (1 - S.horn) * 1.6), hh * .52 + (asp < .8 ? 0 : -.1) + (1 - S.horn) * .8 - (c > 0 && c < 1 ? c * .25 : 0), z); o.scale.setScalar(Math.min(.95, .55 * Math.max(.75, asp))); o.visible = S.horn > .02; }
    if (char) {
      const u = char.userData, H = u.H, P = u.P, m = u.m, L = S.lean, mood = S.mood, br = Math.sin(t * 1.7) * .012, inn = 1 - (1 - S.enter) ** 3;
      if (m.chouette) { const q = t % 9; u.cou = ez(u.cou || 0, !S.talk && mood !== "touche" && q > 6.4 && q < 7.6 ? (Math.floor(t / 9) % 2 ? 1.25 : -1.25) : 0, 7, dt); } // il tourne la tête d'un coup, comme un hibou
      const hit = S.hit * S.hit, sc0 = 1 + (L - .2) * .16 - hit * .05; char.scale.setScalar(sc0); char.position.set(Math.sin(t * .5) * .03, -.05 + br - (1 - inn) * 2.6 - (L < 0 ? -L * .35 : 0), L * .9 - hit * 1.1); char.rotation.x = L * .09 - hit * .3; char.rotation.y = .2 + Math.sin(t * .33) * .05;
      const tgt = { neutre: [0, 0], fier: [-.12, .05], pique: [.02, -.1], colere: [.12, 0], peine: [.2, .13], touche: [-.05, -.06], perdu: [.32, 0], rire: [-.2, .06] }[mood] || [0, 0];
      u.rx = ez(u.rx || 0, tgt[0], 6, dt); u.rz = ez(u.rz || 0, tgt[1], 5, dt); H.rotation.set(u.rx + Math.sin(t * 1.1) * .02 - hit * .5 + u.tk * .03 * Math.sin(t * 9), Math.sin(t * .47) * .09 + S.par[0] * .18 + (u.cou || 0), u.rz + Math.sin(t * .6) * .025 + hit * .15 * Math.sin(t * 40)); if (mood === "rire") H.position.y = Math.abs(Math.sin(t * 13)) * .06; else H.position.y = ez(H.position.y, 0, 8, dt);
      const lv = S.level ? S.level() : null, want = S.talk ? (lv != null ? Math.min(1, lv * 3.4) : .35 + .5 * Math.abs(Math.sin(t * 11) * Math.sin(t * 6.3 + 1))) : mood === "rire" ? .7 : mood === "touche" ? .4 : 0; u.tk = ez(u.tk, want, 22, dt);
      if (P.machoire) { if (m.tent) P.machoire.scale.set(1 - u.tk * .15, 1 + u.tk * 1.1, 1 + u.tk * .2); else P.machoire.rotation.x = u.tk * (m.bec ? .34 : .30); }
      for (const n of ["oreilleD", "oreilleG"]) if (P[n]) { const s = n === "oreilleG" ? -1 : 1, d = mood === "touche" || mood === "perdu" ? .5 : mood === "colere" ? .3 : 0; P[n].rotation.z = ez(P[n].rotation.z, -s * d + s * Math.sin(t * 2.3 + s) * .03, 8, dt); P[n].rotation.x = ez(P[n].rotation.x, -d * .5, 8, dt); }
      for (let i = 0; i < 3; i++) for (const n of [`tent${i}`, `tent${i}G`]) if (P[n]) { const s = P[n].userData.g ? -1 : 1; P[n].rotation.set(Math.sin(t * 1.3 + i * 1.7) * .13 - hit * .6, Math.sin(t * .9 + i) * .15 * s, s * Math.sin(t * 1.05 + i * 2.1) * .13 + s * hit * .5); }
      if (P.corneD && u.k === "belier") for (const n of ["corneD", "corneG"]) { const g = S.cornes ?? 1, q = n === "corneD" ? 1 : -1; P[n].scale.setScalar(g); P[n].position.set(.36 * q * (1 - g), .95 * (1 - g), -.1 * (1 - g)); }
      if (P.crete) P.crete.rotation.set((mood === "colere" ? -.1 : 0) + Math.sin(t * 9) * .012 * (1 + u.tk * 3), 0, Math.sin(t * 7) * .02 * (1 + u.tk * 3)); if (P.barbillon) P.barbillon.rotation.z = Math.sin(t * 6) * .05 * (1 + u.tk * 3);
      if (P.langue) { const z = Math.max(0, Math.sin(t * 1.1) * 4 - 3.1), on = !S.talk && z > 0; P.langue.visible = on; P.langue.scale.y = z * (1 + .15 * Math.sin(t * 50)); }
      if (P.larme) { const q = (t * .28) % 1; P.larme.visible = mood !== "touche"; P.larme.position.set(m.eyes[0] + .05 + q * .1, m.eyes[1] - .2 - q * .75, m.eyes[2] + .22 + q * .02); P.larme.material.opacity = .85 * (1 - q); }
      if (m.mue) u.mats.peau.userData.u.hue.value = Math.sin(t * .22) * 1.5 + (hit > .2 ? 2.4 : 0); for (const x of Object.values(u.mats)) x.userData.u.flash.value = Math.max(0, S.hit - 1.05) * .9;
      u.blink -= dt; if (u.blink < 0) { u.bl = 1; u.blink = 1.8 + Math.random() * 3.4; } u.bl = Math.max(0, u.bl - dt * 7); const cl = Math.sin(Math.min(1, u.bl) * Math.PI);
      const li = { neutre: [.62, .28], fier: [.95, .42], pique: [.85, .55], colere: [.72, .5], peine: [.8, .1], touche: [.12, .0], perdu: [1.05, .2], rire: [1.05, .8] }[mood] || [.6, .3]; u.lu = ez(u.lu ?? .6, li[0], 9, dt); u.ll = ez(u.ll ?? .3, li[1], 9, dt);
      const til = { colere: .32, fier: .12, pique: .22, peine: -.35, touche: -.2, perdu: -.3 }[mood] || .06;
      for (const [a, b, s] of u.lids) { a.rotation.set(-.98 + (u.lu + (1.55 - u.lu) * cl) * .87, 0, -s * til * .9, "ZXY"); b.rotation.set(1.0 - (u.ll + (.75 - u.ll) * cl) * .88, 0, 0); }
      for (const [b, s, r] of u.brows) { b.rotation.z = ez(b.rotation.z, s * til * 1.2, 9, dt); b.position.y = ez(b.position.y, r * (1.3 + (mood === "touche" ? .35 : mood === "colere" ? -.18 : mood === "fier" && s > 0 ? .28 : 0)), 9, dt); }
      if (m.tourelle) { for (const [n, s, o] of [["tourelleD", 1, 0], ["tourelleG", -1, 2.4]]) if (P[n]) { const w = S.talk || hit > .1 ? .25 : 1; P[n].rotation.set(Math.sin(t * .8 + o) * .35 * w, -s * .35 + Math.sin(t * .63 + o * 2) * .5 * w, 0); } }
      else for (const [b] of u.eyes) { const lx = S.talk ? 0 : Math.sin(t * .41) * Math.sin(t * .9) * .28; b.rotation.y = ez(b.rotation.y, lx - .22 + S.par[0] * .3 + (mood === "perdu" ? .35 : 0), 10, dt); b.rotation.x = ez(b.rotation.x, S.par[1] * .15 + (mood === "perdu" ? .3 : 0), 10, dt); }
    }
    const a = S.pts.geometry.attributes.position; for (let i = 0; i < 60; i++) { const q = S.dust[i]; if (q && q.l > 0) { q.l -= dt; q.v[1] -= 9 * dt; for (let j = 0; j < 3; j++) q.p[j] += q.v[j] * dt; a.setXYZ(i, ...q.p); } else a.setXYZ(i, 99, 99, 99); } S.dust = S.dust.filter(q => q.l > 0); a.needsUpdate = true;
  }
  let pr = 0, lentes = 0, vues = 0;
  function loop(n) {
    requestAnimationFrame(loop); const t = n / 1000; if (document.hidden || S.pause) { t0 = t; return; } if (window.LENT && t - t0 < .5) return;
    const brut = t - t0 || .016, dt = Math.min(window.LENT ? .5 : .05, brut); t0 = t;
    // appareil lent : on baisse la résolution 3D par paliers
    pr ||= R.getPixelRatio(); if (brut < .5) { vues++; if (brut > .027) lentes++; if (vues >= 50) { if (lentes > 30 && pr > .7) { pr = Math.max(.7, pr * .8); R.setPixelRatio(pr); size(); } vues = lentes = 0; } } step(dt, t); R.render(sc, cam); }
  return {
    init, show, load, S, ok: () => ready, resize: size,
    lean: v => S.leanT = v, frame: v => S.frame = v,
    mood: (m, d = 1.6) => { S.mood = m; S.moodT = d; },
    hit: (v = 1) => { S.hit = v; S.shake = calm ? 0 : v * .5; },
    shake: v => S.shake = calm ? 0 : v,
    horns: on => S.hornT = on ? 1 : 0,
    ombre: on => S.ombre = on ? 1 : 0,
    charge: cb => { S.onBoom = cb; S.charge = .01; S.chargeV = 1; S.boom = 0; }
  };
})();
