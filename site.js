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
