gsap.registerPlugin(Flip);

const list = document.getElementById("cards");
list.innerHTML = PROJECTS.map((p) => `
  <li class="card" id="${p.id}" style="--c:${p.color}">
    <div class="card-in">
      <div class="card-model" aria-hidden="true"></div>
      <time datetime="${p.datetime}">${p.dates}</time>
      <p class="domain">${p.domain}</p>
      <h2>${p.title}</h2>
      <p class="subtitle">${p.subtitle}</p>
      <p class="pitch">${p.pitch}</p>
      <ul class="tags">${p.tags.map((t) => `<li>${t}</li>`).join("")}</ul>
      <button class="open" type="button" data-id="${p.id}">Voir le détail</button>
    </div>
  </li>`).join("");

const dialog = document.getElementById("detail");
const panel = document.getElementById("detail-panel");

function openProject(id, from) {
  const p = PROJECTS.find((x) => x.id === id);
  if (!p) return;
  const state = from && ANIMATED ? Flip.getState(from) : null;
  panel.style.setProperty("--c", p.color);
  panel.dataset.flipId = from ? from.dataset.flipId : "";
  panel.innerHTML = `
    <button class="close" type="button">Fermer</button>
    <time datetime="${p.datetime}">${p.dates}</time>
    <h2 id="detail-title">${p.title}</h2>
    <p class="domain">${p.domain}, ${p.subtitle}</p>
    <dl class="facts">${p.facts.map(([v, l]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join("")}</dl>
    <p class="goal">${p.goal}</p>
    <h3>Le contexte</h3><p>${p.context}</p>
    <h3>Déroulé</h3>
    <ol class="steps">${p.steps.map(([d, t, x]) => `<li><span class="when">${d}</span><div><strong>${t}</strong><p>${x}</p></div></li>`).join("")}</ol>
    <h3>Ce qui a été mis en place</h3>
    <ul class="points">${p.points.map((x) => `<li>${x}</li>`).join("")}</ul>
    <div class="cols">
      <section><h3>Tests et résultats</h3><ul class="points">${p.tests.map((x) => `<li>${x}</li>`).join("")}</ul></section>
      <section><h3>À retenir</h3><ul class="points">${p.keys.map((x) => `<li>${x}</li>`).join("")}</ul></section>
    </div>
    <h3>Livrables</h3><p>${p.deliverables}</p>
    <h3>Outils</h3><ul class="tags">${p.tags.map((t) => `<li>${t}</li>`).join("")}</ul>`;
  panel.querySelector(".close").addEventListener("click", () => dialog.close());
  dialog.showModal();
  history.replaceState(null, "", "#" + id);
  if (!state) return;
  // La fiche s'ouvre depuis la carte cliquée
  Flip.from(state, { targets: panel, duration: 0.55, ease: "power3.inOut", scale: true, absolute: false,
    onComplete: () => gsap.set(panel, { clearProps: "transform,width,height" }) });
  gsap.from(panel.children, { opacity: 0, y: 12, stagger: 0.03, delay: 0.3, duration: 0.3 });
}

list.addEventListener("click", (e) => {
  const btn = e.target.closest(".open");
  if (!btn) return;
  const inner = btn.closest(".card-in");
  inner.dataset.flipId = btn.dataset.id;
  openProject(btn.dataset.id, inner);
});
dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
dialog.addEventListener("close", () => history.replaceState(null, "", location.pathname));

// Lien direct depuis l'accueil : projets.html#guardia-net
if (location.hash) openProject(location.hash.slice(1));

// Modèles 3D des cartes
const models = [...list.querySelectorAll(".card")].map((li) => MODELS(li.querySelector(".card-model"), li.id, ANIMATED));

if (ANIMATED) {
  gsap.registerPlugin(ScrollTrigger);
  // Le titre d'abord, puis chaque carte se redresse quand elle arrive à l'écran
  gsap.from([".projets-page h1", ".projets-page .lead"], { y: 50, opacity: 0, duration: 1.3, stagger: 0.2, ease: "power3.out" });
  const cards = gsap.utils.toArray(".card-in");
  gsap.set(cards, { opacity: 0, y: 140, rotationX: -55, transformPerspective: 1000, transformOrigin: "50% 100%" });
  let first = true;
  ScrollTrigger.batch(cards, {
    start: "top 90%",
    once: true,
    onEnter: (els) => {
      const delay = first ? 0.7 : 0;
      first = false;
      gsap.to(els, { opacity: 1, y: 0, rotationX: 0, duration: 1.8, ease: "expo.out", stagger: 0.35, delay });
      els.forEach((el, i) => {
        const { model, view } = models[cards.indexOf(el)];
        gsap.from(model.scale, { x: 0.3, y: 0.3, z: 0.3, duration: 1.6, ease: "back.out(1.6)", delay: delay + 0.35 * i + 0.3 });
        gsap.from(view, { spin: -3.5, duration: 2.2, ease: "power3.out", delay: delay + 0.35 * i + 0.3 });
      });
    },
  });

  if (matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".card-in").forEach((el) => {
      gsap.set(el, { transformPerspective: 900 });
      const rx = gsap.quickTo(el, "rotationX", { duration: 0.5, ease: "power3" });
      const ry = gsap.quickTo(el, "rotationY", { duration: 0.5, ease: "power3" });
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 12);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 12);
      });
      el.addEventListener("pointerleave", () => { rx(0); ry(0); });
    });
  }
}
