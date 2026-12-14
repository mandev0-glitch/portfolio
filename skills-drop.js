// Compétences en petits cubes 3D qui tombent en vrac dans une fenêtre et s'attrapent à la souris.
// Physique volontairement simple : chaque cube est traité comme une sphère (chocs, frottement, rebond),
// puis se recale à plat quand il ralentit pour avoir l'air posé.
const DROP = [
  ["--blue", ["VLAN", "NAT", "pfSense", "ACL", "DMZ", "Wireshark"]],
  ["--yellow", ["AD DS", "GPO", "Linux", "Zabbix", "Rsyslog"]],
  ["--red", ["Git", "CI/CD", "gitleaks", "SAST", "Docker", "SBOM"]],
  ["--green", ["PHP", "Java", "OWASP", "ISO 27001", "NIS2", "ANSSI"]],
];
const R = 0.52;            // rayon de collision d'un cube de 1
const GRAVITY = -22, BOUNCE = 0.25;
const REST = 0.05;         // énergie sous laquelle on considère la pile posée (un tas étroit tremble encore un peu)

// Un pas de simulation. bodies : {x,y,z,vx,vy,vz}. Murs invisibles en |x| < W et |z| < D, sol en y = 0.
// held : cube tenu à la souris, il suit held.target et pousse les autres sans être poussé.
function physicsStep(bodies, W, D, dt, held) {
  for (const b of bodies) {
    b.touch = false;
    if (b === held) {
      const k = 14, max = 25;
      b.vx = (held.target.x - b.x) * k; b.vy = (held.target.y - b.y) * k; b.vz = (held.target.z - b.z) * k;
      const s = Math.hypot(b.vx, b.vy, b.vz);
      if (s > max) { b.vx *= max / s; b.vy *= max / s; b.vz *= max / s; }
    } else b.vy += GRAVITY * dt;
    b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
  }
  for (let it = 0; it < 4; it++) {
    for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
      const a = bodies[i], b = bodies[j];
      const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d2 = dx * dx + dy * dy + dz * dz;
      if (d2 >= 4 * R * R || d2 < 1e-9) continue;
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, nz = dz / d, over = 2 * R - d;
      const wa = a === held ? 0 : b === held ? 1 : 0.5, wb = 1 - wa;
      a.x -= nx * over * wa; a.y -= ny * over * wa; a.z -= nz * over * wa;
      b.x += nx * over * wb; b.y += ny * over * wb; b.z += nz * over * wb;
      const rvx = b.vx - a.vx, rvy = b.vy - a.vy, rvz = b.vz - a.vz, vn = rvx * nx + rvy * ny + rvz * nz;
      if (vn < 0) {
        const jn = -(1 + BOUNCE) * vn, f = 0.15; // f : frottement entre cubes
        const tx = rvx - vn * nx, ty = rvy - vn * ny, tz = rvz - vn * nz;
        a.vx -= (nx * jn - tx * f) * wa; a.vy -= (ny * jn - ty * f) * wa; a.vz -= (nz * jn - tz * f) * wa;
        b.vx += (nx * jn - tx * f) * wb; b.vy += (ny * jn - ty * f) * wb; b.vz += (nz * jn - tz * f) * wb;
      }
      a.touch = b.touch = true;
    }
    for (const b of bodies) {
      if (b.y < R) { b.y = R; if (b.vy < 0) b.vy = -b.vy * BOUNCE; b.touch = true; }
      if (Math.abs(b.x) > W - R) { b.x = Math.sign(b.x) * (W - R); b.vx = -b.vx * BOUNCE; }
      if (Math.abs(b.z) > D - R) { b.z = Math.sign(b.z) * (D - R); b.vz = -b.vz * BOUNCE; }
    }
  }
  for (const b of bodies) if (b.touch && b !== held) { b.vx *= 0.94; b.vz *= 0.94; if (b.y <= R + 1e-3 && Math.abs(b.vy) < 0.6) b.vy = 0; }
}

if (typeof module !== "undefined") module.exports = { physicsStep, R, REST }; // pour physics.test.js

if (typeof document !== "undefined") {
gsap.registerPlugin(ScrollTrigger);
document.fonts.load("700 60px Archivo").finally(() => {
  const host = document.querySelector(".skills-drop");
  const css = getComputedStyle(document.documentElement);
  const v = (n) => css.getPropertyValue(n).trim();
  expandable(host);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb9c2cc, 1.7));
  const sun = new THREE.DirectionalLight(0xffffff, 1.4);
  sun.position.set(3, 12, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 });
  scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.ShadowMaterial({ opacity: 0.14 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  function face(text, bg, fg) {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 256;
    const g = cv.getContext("2d");
    g.fillStyle = bg; g.fillRect(0, 0, 256, 256);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    let size = 60;
    do g.font = `700 ${size}px Archivo, sans-serif`; while (g.measureText(text).width > 220 && (size -= 4) > 20);
    g.fillText(text, 128, 132);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  // Bornes de la boîte, recalculées à chaque redimensionnement
  let W = 7, D = 2.2;
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const edges = new THREE.EdgesGeometry(geo);
  const edgeMat = new THREE.LineBasicMaterial({ color: v("--ink") });
  const bodies = DROP.flatMap(([color, names]) => names.map((name) => {
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      map: face(name, v(color), color === "--yellow" ? v("--ink") : "#fff"), roughness: 0.5 }));
    mesh.add(new THREE.LineSegments(edges, edgeMat));
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.quaternion.setFromEuler(new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6));
    scene.add(mesh);
    return { mesh, w: new THREE.Vector3().randomDirection().multiplyScalar(4), x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
  }));
  // En vrac : ordre de chute mélangé, chaque cube un peu plus haut que le précédent
  bodies.sort(() => Math.random() - 0.5).forEach((b, i) => {
    b.x = (Math.random() * 2 - 1) * (W - 1); b.z = (Math.random() * 2 - 1) * (D - 0.6); b.y = 7 + i * 0.7;
  });
  const meshes = bodies.map((b) => b.mesh);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const TAN = Math.tan(THREE.MathUtils.degToRad(15));
  function resize() {
    const { clientWidth: w, clientHeight: h } = host;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    W = gsap.utils.clamp(2.6, 7.5, 3 * camera.aspect);
    const d = Math.max(3.2 / TAN, (W + 0.4) / (TAN * camera.aspect));
    camera.position.set(0, d * 0.42, d);
    camera.lookAt(0, 0.9, 0);
    camera.updateProjectionMatrix();
    wake();
  }

  // Orientation : roule au contact, se recale à plat quand le cube ralentit
  const UP = new THREE.Vector3(0, 1, 0), AXES = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((a) => new THREE.Vector3(...a));
  const tmpV = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), flat = new THREE.Quaternion();
  function orient(b, dt) {
    const speed = Math.hypot(b.vx, b.vz);
    if (b.touch) b.w.lerp(tmpV.set(b.vz / R, 0, -b.vx / R), 0.3);
    const a = b.w.length() * dt;
    if (a > 1e-5) b.mesh.quaternion.premultiply(tmpQ.setFromAxisAngle(tmpV.copy(b.w).normalize(), a));
    if (b.touch && speed < 0.5) {
      let best = null, dot = -2;
      for (const ax of AXES) for (const s of [1, -1]) {
        const d = tmpV.copy(ax).multiplyScalar(s).applyQuaternion(b.mesh.quaternion).dot(UP);
        if (d > dot) { dot = d; best = tmpV.clone(); }
      }
      flat.setFromUnitVectors(best, UP).multiply(b.mesh.quaternion);
      b.mesh.quaternion.slerp(flat, 0.15);
      b.w.multiplyScalar(0.8);
    }
  }

  const DT = 1 / 60;
  let held = null, running = false, quiet = 0;
  function tick() {
    for (let s = 0; s < 2; s++) physicsStep(bodies, W, D, DT / 2, held);
    let energy = 0;
    for (const b of bodies) {
      orient(b, DT);
      b.mesh.position.set(b.x, b.y, b.z);
      energy += b.vx * b.vx + b.vy * b.vy + b.vz * b.vz + b.w.lengthSq() * 0.05;
    }
    quiet = energy < REST && !held ? quiet + 1 : 0;
  }
  const render = () => renderer.render(scene, camera);
  function wake() { quiet = 0; if (!running) render(); }

  // Attraper un cube : il suit le pointeur sur un plan face à la caméra, et part lancé au lâcher
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(), hit = new THREE.Vector3();
  const offset = new THREE.Vector3();
  function pick(e) {
    const r = host.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
  }
  host.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    pick(e);
    const [h] = ray.intersectObjects(meshes, false);
    if (!h) return;
    held = bodies[meshes.indexOf(h.object)];
    plane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(tmpV), h.point);
    offset.set(held.x, held.y, held.z).sub(h.point);
    held.target = new THREE.Vector3(held.x, held.y, held.z);
    host.setPointerCapture(e.pointerId);
    host.style.cursor = "grabbing";
    running = true; wake();
  });
  host.addEventListener("pointermove", (e) => {
    pick(e);
    if (!held) {
      if (e.pointerType === "mouse") host.style.cursor = ray.intersectObjects(meshes, false).length ? "grab" : "";
      return;
    }
    if (ray.ray.intersectPlane(plane, hit)) {
      held.target.copy(hit).add(offset);
      held.target.y = Math.max(R, held.target.y);
    }
  });
  const release = () => { held = null; host.style.cursor = ""; };
  host.addEventListener("pointerup", release);
  host.addEventListener("pointercancel", release);

  let visible = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(host);
  new ResizeObserver(resize).observe(host);
  gsap.ticker.add(() => {
    if (!running || !visible) return;
    tick();
    render();
    if (quiet > 30) running = false; // tout est posé : on arrête de calculer
  });

  if (!ANIMATED) { // version statique : les cubes sont déjà tombés
    for (let i = 0; i < 900; i++) tick();
    bodies.forEach((b) => b.mesh.position.set(b.x, b.y, b.z));
    render();
  } else {
    bodies.forEach((b) => b.mesh.position.set(b.x, b.y, b.z));
    ScrollTrigger.create({ trigger: host, start: "top 75%", once: true, onEnter: () => { running = true; } });
  }
});
}
