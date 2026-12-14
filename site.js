// Commun aux deux pages. La classe html.static est posée dans le <head> (voir index.html).
const systemReduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ANIMATED = !document.documentElement.classList.contains("static");

if (systemReduce) {
  const choice = localStorage.getItem("motion");

  // Bouton permanent dans la barre
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "motion-toggle";
  toggle.textContent = ANIMATED ? "Couper les animations" : "Activer les animations";
  toggle.addEventListener("click", () => {
    localStorage.setItem("motion", ANIMATED ? "off" : "on");
    location.reload();
  });
  document.querySelector(".bar nav").append(toggle);

  // Message au premier chargement, tant qu'aucun choix n'est fait
  if (!choice) {
    const note = document.createElement("div");
    note.className = "motion-note";
    note.setAttribute("role", "region");
    note.setAttribute("aria-label", "Animations");
    note.innerHTML = `
      <p>Les animations sont désactivées sur votre appareil. Ce portfolio est pensé pour être parcouru animé : le réseau se construit au fil du défilement.</p>
      <div>
        <button type="button" data-motion="on">Activer les animations</button>
        <button type="button" data-motion="off">Garder la version statique</button>
      </div>`;
    note.addEventListener("click", (e) => {
      const v = e.target.dataset.motion;
      if (!v) return;
      localStorage.setItem("motion", v);
      v === "on" ? location.reload() : note.remove();
    });
    document.body.append(note);
  }
}

// Fenêtre 3D agrandissable (bouton .scene-expand) : plein écran natif, Échap pour sortir
function expandable(host) {
  const btn = host.querySelector(".scene-expand");
  if (!host.requestFullscreen) return btn.remove(); // iPhone : pas d'API plein écran sur un élément
  btn.addEventListener("click", () => {
    document.fullscreenElement ? document.exitFullscreen() : host.requestFullscreen();
  });
  document.addEventListener("fullscreenchange", () => {
    btn.textContent = document.fullscreenElement === host ? "Réduire" : "Agrandir";
  });
}

// Glisser pour tourner un modèle 3D : fn(dx, dy) reçoit le déplacement en pixels.
// touch-action: pan-y laisse le défilement vertical au doigt, seul le geste horizontal fait tourner.
function onDrag(el, fn) {
  let last = null, moved = 0;
  el.style.touchAction = "pan-y";
  el.style.cursor = "grab";
  el.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return; // laisse le clic aux boutons posés sur la scène
    last = e; moved = 0;
    el.setPointerCapture(e.pointerId);
    el.style.cursor = "grabbing";
  });
  el.addEventListener("pointermove", (e) => {
    if (!last) return;
    fn(e.clientX - last.clientX, e.clientY - last.clientY);
    moved += Math.abs(e.clientX - last.clientX) + Math.abs(e.clientY - last.clientY);
    last = e;
  });
  const end = () => { last = null; el.style.cursor = "grab"; };
  el.addEventListener("pointerup", end);
  el.addEventListener("pointercancel", end);
  // Un glisser dans un lien ne doit pas l'ouvrir ; un simple clic, si.
  el.addEventListener("click", (e) => { if (moved > 4) { e.preventDefault(); e.stopPropagation(); } }, true);
}
