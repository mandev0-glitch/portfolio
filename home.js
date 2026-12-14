// ---------- Résumé des projets ----------
// Une case par projet : maquette 3D, nom, temps passé
const resume = document.getElementById("resume-list");
resume.innerHTML = PROJECTS.map((p) => `
  <li style="--c:${p.color}">
    <a href="projets.html#${p.id}">
      <div class="tile-model" aria-hidden="true"></div>
      <strong>${p.title}</strong>
      <span>${p.duration} de projet</span>
    </a>
  </li>`).join("");
resume.querySelectorAll(".tile-model").forEach((el, i) => MODELS(el, PROJECTS[i].id, ANIMATED));

// ---------- Schéma du pipeline DevSecOps (HTML, animé au défilement) ----------
// Un commit avance d'étape en étape ; chaque contrôle passe au vert quand il le franchit.
function pipelineTimeline() {
  const steps = gsap.utils.toArray(".pipe-steps li");
  const css = getComputedStyle(document.documentElement);
  const line = css.getPropertyValue("--line").trim(), green = css.getPropertyValue("--green").trim();
  const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
  tl.fromTo(".pipeline", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.3 })
    .fromTo(".pipe-rail i", { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "none" }, 0.2)
    .fromTo(".pipe-token", { left: "0%" }, { left: "100%", duration: 1.4, ease: "none" }, 0.2);
  steps.forEach((li, i) => {
    tl.fromTo(li, { autoAlpha: 0.25 }, { autoAlpha: 1, duration: 0.15 }, 0.2 + i * 0.3)
      .fromTo(li, { borderColor: line }, { borderColor: green, duration: 0.15 }, 0.3 + i * 0.3)
      .fromTo(li.querySelector(".pipe-ok"), { scale: 0 }, { scale: 1, duration: 0.15, ease: "back.out(3)" }, 0.3 + i * 0.3);
  });
  tl.fromTo(".pipe-block", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 0.9);
  return tl;
}

// ---------- Maquette 3D du réseau ----------
// Les étiquettes sont dessinées en canvas : on attend la police avant de construire la scène.
Promise.all(["700 52px Archivo", "400 38px Archivo"].map((f) => document.fonts.load(f))).finally(() => {
const css = getComputedStyle(document.documentElement);
const col = (name) => new THREE.Color(css.getPropertyValue(name).trim());
const C = { ink: col("--ink"), panel: col("--panel"), blue: col("--blue"), green: col("--green"),
  yellow: col("--yellow"), red: col("--red"), grey: col("--grey") };

const host = document.querySelector(".scene");
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
host.append(renderer.domElement);
// Le libellé va sur le canvas : sur la fenêtre, role="img" masquerait le bouton Agrandir aux lecteurs d'écran
renderer.domElement.setAttribute("role", "img");
renderer.domElement.setAttribute("aria-label", "Maquette 3D du réseau GUARDIA-NET : pare-feu pfSense, commutateurs, serveurs et postes reliés par VLAN");

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
scene.add(new THREE.HemisphereLight(0xffffff, 0xb9c2cc, 1.6));
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.position.set(4, 12, 6);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, far: 40 });
sun.shadow.bias = -0.0005;
scene.add(sun);

const floor = new THREE.Mesh(new THREE.PlaneGeometry(26, 22), new THREE.ShadowMaterial({ opacity: 0.13 }));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const net = new THREE.Group();   // tout ce qui s'efface quand le pipeline arrive
scene.add(net);
const fadeMats = [];
const mat = (color, extra) => {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...extra });
  fadeMats.push(m);
  return m;
};

function label(text, sub, color = "#17212D", fades = true) {
  const cv = document.createElement("canvas");
  cv.width = 512; cv.height = sub ? 150 : 96;
  const g = cv.getContext("2d");
  g.textAlign = "center";
  g.fillStyle = color;
  g.font = "700 52px Archivo, sans-serif";
  g.fillText(text, 256, 62);
  if (sub) { g.fillStyle = "#566272"; g.font = "400 38px Archivo, sans-serif"; g.fillText(sub, 256, 122); }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  if (fades) fadeMats.push(m);
  const s = new THREE.Sprite(m);
  s.scale.set(2.2, 2.2 * cv.height / cv.width, 1);
  s.renderOrder = 10;
  return s;
}

// Positions reprises du plan GUARDIA-NET (x, z), tailles (l, h, p)
const NODES = {
  internet: { p: [0, -4.2], s: [1.6, 0.5, 1.0], name: "Internet", round: true },
  fw:       { p: [0, -1.9], s: [1.8, 0.35, 0.9], name: "FW01", sub: "pfSense", accent: C.red },
  sw1:      { p: [0, -0.2], s: [1.8, 0.3, 0.9], name: "SW1-CORE", sub: "Cisco" },
  sw2:      { p: [-3, 1.3], s: [1.8, 0.3, 0.9], name: "SW2-ACCESS", sub: "LACP" },
  dc:       { p: [3.2, 1.4], s: [0.9, 1.3, 1.0], name: "DC01", sub: "AD, DNS, DHCP", accent: C.yellow },
  web:      { p: [5.2, -1.9], s: [0.9, 1.3, 1.0], name: "WEB01", sub: "DMZ, Nginx", accent: C.red },
  mon:      { p: [-5.2, -0.2], s: [0.9, 1.3, 1.0], name: "MONLOG01", sub: "Rsyslog, Zabbix", accent: C.yellow },
  admin:    { p: [-4.6, 3.6], s: [1.0, 0.7, 0.7], name: "PC-ADMIN", accent: C.blue },
  user:     { p: [-1.4, 3.6], s: [1.0, 0.7, 0.7], name: "PC-USER", accent: C.green },
};
const edgeMat = new THREE.LineBasicMaterial({ color: C.ink });
fadeMats.push(edgeMat);
for (const n of Object.values(NODES)) {
  const [w, h, d] = n.s;
  const geo = n.round ? new THREE.CylinderGeometry(w / 2, w / 2, h, 40) : new THREE.BoxGeometry(w, h, d);
  const box = new THREE.Mesh(geo, mat(C.panel));
  box.position.set(n.p[0], h / 2, n.p[1]);
  box.castShadow = true;
  box.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), edgeMat));
  if (n.accent) { // bandeau de couleur du VLAN sur la face avant
    const strip = new THREE.Mesh(new THREE.BoxGeometry(w * 0.8, 0.06, 0.02), mat(n.accent));
    strip.position.set(0, h / 2 - 0.12, d / 2 + 0.01);
    box.add(strip);
  }
  net.add(box);
  const l = label(n.name, n.sub);
  l.position.set(n.p[0], h + 0.5, n.p[1]);
  net.add(l);
}

// Câbles : tubes dessinés progressivement avec setDrawRange
const cables = [];
const at = (k, dx = 0, y = 0.12) => new THREE.Vector3(NODES[k].p[0] + dx, y, NODES[k].p[1]);
function cable(points, color, group = net, radius = 0.05) {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, 80, radius, 10);
  const m = new THREE.Mesh(geo, mat(color));
  m.castShadow = true;
  group.add(m);
  const c = { geo, total: geo.index.count, curve };
  cables.push(c);
  return c;
}
const lift = (a, b, y) => a.clone().lerp(b, 0.5).setY(y);
const link = (a, b, color, dx = 0, y = 0.12) => {
  const A = at(a, dx), B = at(b, dx);
  return cable([A, lift(A, B, y + 0.25), B], color);
};
const netCables = [
  link("internet", "fw", C.grey),
  link("fw", "sw1", C.blue, -0.25), link("fw", "sw1", C.green, 0), link("fw", "sw1", C.yellow, 0.25),
  link("fw", "web", C.red),
  link("sw1", "sw2", C.ink, -0.12), link("sw1", "sw2", C.ink, 0.12),
  link("sw1", "dc", C.yellow), link("sw1", "mon", C.yellow),
  link("sw2", "admin", C.blue), link("sw2", "user", C.green),
];

// Flux refusé : PC-USER vers PC-ADMIN, en arc au-dessus des postes
const blockGroup = new THREE.Group();
net.add(blockGroup);
const bA = at("user", 0, 0.9), bB = at("admin", 0, 0.9);
const blockCable = cable([bA, lift(bA, bB, 3.2), bB], C.red, blockGroup, 0.045);
const blockMark = label("✕ refusé, journalisé", null, "#CC3B33");
blockMark.position.copy(lift(bA, bB, 3.75));
blockGroup.add(blockMark);

// Paquet autorisé : PC-USER vers WEB01 en DMZ
const packetPath = new THREE.CurvePath();
["user", "sw2", "sw1", "fw", "web"].reduce((prev, k) => {
  packetPath.add(new THREE.LineCurve3(at(prev, 0, 0.45), at(k, 0, 0.45)));
  return k;
});
const packet = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16),
  new THREE.MeshStandardMaterial({ color: C.green, emissive: C.green, emissiveIntensity: 0.4 }));
packet.castShadow = true;
scene.add(packet);

// ---------- État piloté par le défilement ----------
const state = { draw: 0, block: 0, packet: 0, net: 1, cam: 0 };
const CAMS = [ // position, cible
  [new THREE.Vector3(0, 10, 12.5), new THREE.Vector3(0, 0, 0.2)],
  [new THREE.Vector3(-3.5, 8.5, 12.5), new THREE.Vector3(-1.8, 1, 1.4)],
];
const pointer = { x: 0, y: 0 };
const orbit = { yaw: 0, pitch: 0 }; // rotation choisie à la souris, en plus du plan de caméra
const UP = new THREE.Vector3(0, 1, 0);
const camPos = new THREE.Vector3(), camTarget = new THREE.Vector3();

function apply(time = 0) {
  netCables.forEach((c, i) => {
    const local = gsap.utils.clamp(0, 1, state.draw * netCables.length * 0.5 - i * 0.4);
    c.geo.setDrawRange(0, Math.floor(c.total * local / 6) * 6);
  });
  blockCable.geo.setDrawRange(0, Math.floor(blockCable.total * state.block / 6) * 6);

  packet.visible = state.packet > 0 && state.packet < 1 && state.net > 0.5;
  if (packet.visible) packet.position.copy(packetPath.getPointAt(state.packet));

  const fading = state.net < 0.999;
  fadeMats.forEach((m) => {
    m.opacity = state.net;
    if (!m.isSpriteMaterial && m.transparent !== fading) { m.transparent = fading; m.needsUpdate = true; }
  });
  blockMark.material.opacity = state.block > 0.85 ? state.net : 0;
  floor.material.opacity = 0.13 * state.net; // les ombres s'effacent avec le réseau

  // Caméra : interpolation entre les deux plans, plus un léger suivi du pointeur
  camPos.lerpVectors(CAMS[0][0], CAMS[1][0], state.cam);
  camTarget.lerpVectors(CAMS[0][1], CAMS[1][1], state.cam);
  const portrait = Math.max(1, 1.25 / camera.aspect); // recule sur écran étroit
  camPos.sub(camTarget).multiplyScalar(portrait).applyAxisAngle(UP, orbit.yaw);
  camPos.y = Math.max(1.5, camPos.y + orbit.pitch * 8);
  camPos.add(camTarget);
  if (camera.aspect < 1) camPos.y *= 1.5; // vue plus plongeante en portrait : le réseau occupe la hauteur
  camPos.x += pointer.x * 0.8 + Math.sin(time * 0.00025) * 0.3;
  camPos.y += pointer.y * 0.5;
  camera.position.copy(camPos);
  camera.lookAt(camTarget);
  renderer.render(scene, camera);
}

function resize() {
  const { clientWidth: w, clientHeight: h } = host;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  apply();
}
new ResizeObserver(resize).observe(host);

expandable(host);

onDrag(host, (dx, dy) => {
  orbit.yaw -= dx * 0.006;
  orbit.pitch = gsap.utils.clamp(-0.6, 0.4, orbit.pitch + dy * 0.004);
  if (!ANIMATED) apply();
});

if (!ANIMATED) {
  // Version statique : la scène complète, figée sur la vue d'ensemble
  Object.assign(state, { draw: 1, block: 1, packet: 0.62 });
  apply();
} else {
  gsap.registerPlugin(ScrollTrigger);
  const claims = gsap.utils.toArray(".claim");
  gsap.set(claims, { autoAlpha: 0, y: 30 });

  const tl = gsap.timeline({
    defaults: { ease: "power2.inOut" },
    scrollTrigger: { trigger: ".intro", start: "top top", end: "+=350%", pin: true, scrub: 0.7 },
  });
  // Le nom reste affiché mais se réduit dès le début du défilement, la fenêtre 3D prend la place libérée
  tl.to(".name", { fontSize: "1.5rem", duration: 0.4 }, 0)
    .to(".role", { autoAlpha: 0, height: 0, marginTop: 0, duration: 0.4 }, 0)
    .to(".hint", { autoAlpha: 0, duration: 0.2 }, 0)
    .to(state, { draw: 1, duration: 1.4 }, 0.2)
    .to(claims[0], { autoAlpha: 1, y: 0, duration: 0.5 }, 0.6)
    .to(claims[0], { autoAlpha: 0, y: -30, duration: 0.4 }, 2)
    .to(state, { cam: 1, duration: 1 }, 2)
    .to(state, { block: 1, duration: 0.6 }, 2.3)
    .to(state, { packet: 1, duration: 1.4, ease: "none" }, 2.3)
    .to(claims[1], { autoAlpha: 1, y: 0, duration: 0.5 }, 2.4)
    .to(claims[1], { autoAlpha: 0, y: -30, duration: 0.4 }, 4)
    .to(state, { cam: 0, net: 0.08, duration: 1 }, 4)
    .add(pipelineTimeline(), 4.3)
    .to(claims[2], { autoAlpha: 1, y: 0, duration: 0.5 }, 4.4)
    .to({}, { duration: 0.6 }); // temps de lecture avant de libérer la section

  addEventListener("pointermove", (e) => {
    gsap.to(pointer, { x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5, duration: 1, overwrite: true });
  });

  // Ne rend que lorsque la scène est visible
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(host);
  gsap.ticker.add((time) => { if (visible) apply(time * 1000); });
}
});
