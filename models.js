// Petits modèles 3D des cartes projets, construits avec des formes simples
const MODELS = (() => {
  const css = getComputedStyle(document.documentElement);
  const col = (v) => new THREE.Color(css.getPropertyValue(v).trim());
  const PANEL = col("--panel"), INK = col("--ink"), GREY = col("--grey");
  const ACCENT = { "guardia-lab": col("--blue"), "guardia-lab-v": col("--yellow"), "guardia-net": col("--yellow"),
    "atelier-rdv": col("--red"), "atelier-ardoise": col("--green") };
  const edgeMat = new THREE.LineBasicMaterial({ color: INK });

  function solid(geo, color, x = 0, y = 0, z = 0, edges = true) {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.5 }));
    m.position.set(x, y, z);
    m.castShadow = true;
    if (edges) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), edgeMat));
    return m;
  }
  const box = (w, h, d, color, x, y, z, edges) => solid(new THREE.BoxGeometry(w, h, d), color, x, y, z, edges);

  const BUILD = {
    // Commutateur Cisco : châssis et deux rangées de ports
    "guardia-lab"(g, a) {
      g.add(box(3, 0.5, 1.4, PANEL, 0, 0.25, 0));
      for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++)
        g.add(box(0.2, 0.13, 0.05, i < 3 && r === 0 ? a : INK, -1.15 + i * 0.27, 0.16 + r * 0.17, 0.71, false));
      g.add(box(0.5, 0.06, 0.05, a, 1.1, 0.33, 0.71, false));
    },
    // Hyperviseur portant des machines virtuelles
    "guardia-lab-v"(g, a) {
      g.add(box(2.8, 0.25, 1.8, GREY, 0, 0.125, 0));
      [[-0.85, col("--blue")], [0, col("--green")], [0.85, col("--red")]].forEach(([x, c]) => {
        g.add(box(0.7, 0.7, 0.7, PANEL, x, 0.6, 0.2));
        g.add(box(0.5, 0.06, 0.02, c, x, 0.8, 0.56, false));
      });
      g.add(box(0.7, 0.7, 0.7, PANEL, -0.42, 1.3, 0.2));
      g.add(box(0.5, 0.06, 0.02, a, -0.42, 1.5, 0.56, false));
    },
    // Mur pare-feu : briques décalées
    "guardia-net"(g, a) {
      for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) {
        const x = -1.2 + i * 0.62 + (r % 2 ? 0.31 : 0);
        if (x > 1.35) continue;
        g.add(box(0.58, 0.3, 0.5, (r + i) % 3 === 0 ? a : PANEL, x, 0.16 + r * 0.33, 0));
      }
    },
    // Conteneur avec nervures, posé sur le pipeline
    "atelier-rdv"(g, a) {
      g.add(box(2.6, 1, 1.1, PANEL, 0, 0.6, 0));
      for (let i = 0; i < 9; i++) g.add(box(0.06, 0.9, 0.04, a, -1.1 + i * 0.275, 0.6, 0.57, false));
      g.add(box(3.2, 0.1, 0.5, INK, 0, 0.05, 0, false));
    },
    // Base de données et cadenas
    "atelier-ardoise"(g, a) {
      for (let i = 0; i < 3; i++) {
        g.add(solid(new THREE.CylinderGeometry(0.75, 0.75, 0.38, 40), PANEL, -0.4, 0.2 + i * 0.44, 0));
        const ring = solid(new THREE.TorusGeometry(0.76, 0.03, 8, 48), a, -0.4, 0.2 + i * 0.44 + 0.12, 0, false);
        ring.rotation.x = Math.PI / 2;
        g.add(ring);
      }
      g.add(box(0.7, 0.55, 0.3, a, 0.85, 0.3, 0.5));
      g.add(solid(new THREE.TorusGeometry(0.22, 0.06, 10, 24, Math.PI), INK, 0.85, 0.58, 0.5, false));
    },
  };

  // Une scène par carte : renderer transparent, rotation lente, rendu seulement si visible
  return function mount(host, id, animated) {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    host.append(renderer.domElement);

    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb9c2cc, 1.7));
    const sun = new THREE.DirectionalLight(0xffffff, 1.5);
    sun.position.set(3, 6, 4);
    sun.castShadow = true;
    scene.add(sun);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(2.6, 48), new THREE.ShadowMaterial({ opacity: 0.14 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const model = new THREE.Group();
    BUILD[id](model, ACCENT[id]);
    scene.add(model);

    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
    camera.position.set(3.6, 3, 5.2);
    camera.lookAt(0, 0.55, 0);

    const view = { spin: -0.6, tilt: 0 };
    const render = () => {
      model.rotation.y = view.spin;
      model.rotation.x = view.tilt;
      renderer.render(scene, camera);
    };
    new ResizeObserver(() => {
      const { clientWidth: w, clientHeight: h } = host;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      render();
    }).observe(host);

    onDrag(host, (dx, dy) => {
      view.spin += dx * 0.012;
      view.tilt = gsap.utils.clamp(-0.5, 0.5, view.tilt + dy * 0.006);
      if (!animated) render(); // sinon le ticker redessine
    });

    if (animated) {
      let visible = false;
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(host);
      gsap.ticker.add((t, dt) => { if (visible) { view.spin += dt * 0.00025; render(); } });
    }
    return { model, view };
  };
})();
