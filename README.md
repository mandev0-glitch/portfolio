# Portfolio cybersécurité, M. de Chabert-Ostland

Portfolio d’un étudiant en bachelor cybersécurité à Guardia Paris, orienté sécurité des infrastructures et DevSecOps.
Je cherche un stage en fin de 1re et de 2e année (à partir de juin 2027), puis une alternance de la 3e à la 5e année.

Site en ligne : https://mandev0-glitch.github.io/portfolio/

## Ce que montre le site

- **Accueil** : maquette 3D du réseau GUARDIA-NET (VLAN, pare-feu pfSense, flux refusé et journalisé), schéma animé d’un pipeline DevSecOps, projets, compétences et disponibilités année par année.
- **Projets** : cinq projets de groupe menés à Guardia d’octobre à décembre 2026, chacun daté, avec contexte, étapes, tests et livrables.
- **Compétences** : ce qui a été pratiqué, et dans quel projet.

## Choix techniques

- HTML, CSS et JavaScript sans framework ni étape de build : le site est statique, servi tel quel par GitHub Pages.
- three.js pour la 3D, GSAP et ScrollTrigger pour les animations au défilement. Les bibliothèques sont copiées dans `vendor/` pour ne dépendre d’aucun CDN.
- Les cubes de compétences utilisent une petite physique maison (`skills-drop.js`), testée dans `physics.test.js`.
- Respect de `prefers-reduced-motion` : une version statique complète est servie, avec un bouton pour réactiver les animations.

## Lancer en local

```sh
npm start   # sert le dossier sur http://localhost:3000
npm test    # tests de la physique des cubes (node --test)
```

## Transparence

- Le site a été codé avec l’aide de l’assistant Claude Code.
- Les projets présentés sont des travaux de groupe réalisés à Guardia.
- Les rapports et documents d’école ayant servi à rédiger les fiches ne sont pas publiés (`Projets_réalisé/` est exclu du dépôt).
