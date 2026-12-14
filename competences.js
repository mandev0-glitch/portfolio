const byId = Object.fromEntries(PROJECTS.map((p) => [p.id, p]));

document.getElementById("skills-grid").innerHTML = SKILLS.map((s) => `
  <article class="skill">
    <h3>${s.title}</h3>
    <ul>${s.items.map((i) => `<li>${i}</li>`).join("")}</ul>
    <p class="used">Pratiqué dans ${s.projects.map((id) =>
      `<a href="projets.html#${id}" style="--c:${byId[id].color}">${byId[id].title}</a>`).join(", ")}</p>
  </article>`).join("");
