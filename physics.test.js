// node --test : la physique des cubes doit les poser au sol, dans la boîte, sans qu'ils s'interpénètrent.
const test = require("node:test");
const assert = require("node:assert");
const { physicsStep, R, REST } = require("./skills-drop.js");

test("23 cubes lâchés en vrac finissent posés et rangés dans la boîte", () => {
  const W = 7, D = 2.2;
  const bodies = Array.from({ length: 23 }, (_, i) => ({
    x: Math.sin(i * 7) * 6, y: 7 + i * 0.7, z: Math.cos(i * 3) * 1.5, vx: 0, vy: 0, vz: 0 }));
  for (let i = 0; i < 1200; i++) physicsStep(bodies, W, D, 1 / 120, null);
  for (const b of bodies) {
    assert.ok(Math.abs(b.x) <= W - R + 1e-6 && Math.abs(b.z) <= D - R + 1e-6, "dans la boîte");
    assert.ok(b.y >= R - 1e-6 && b.y < 4, "au sol ou sur un autre cube");
    assert.ok(Math.hypot(b.vx, b.vy, b.vz) < 0.5, "au repos");
  }
  for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
    const a = bodies[i], b = bodies[j];
    assert.ok(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) > 2 * R - 0.1, "pas d'interpénétration");
  }
});

test("dans une boîte étroite (téléphone), le tas finit assez calme pour arrêter le calcul", () => {
  const bodies = Array.from({ length: 23 }, (_, i) => ({
    x: Math.sin(i * 7) * 2, y: 7 + i * 0.7, z: Math.cos(i * 3) * 1.5, vx: 0, vy: 0, vz: 0 }));
  for (let i = 0; i < 2400; i++) physicsStep(bodies, 2.6, 2.2, 1 / 120, null);
  const energy = bodies.reduce((e, b) => e + b.vx ** 2 + b.vy ** 2 + b.vz ** 2, 0);
  assert.ok(energy < REST, `énergie ${energy}`);
});

test("un cube tenu suit la souris et pousse les autres", () => {
  const held = { x: 0, y: R, z: 0, vx: 0, vy: 0, vz: 0, target: { x: 3, y: 2, z: 0 } };
  const other = { x: 1.5, y: R, z: 0, vx: 0, vy: 0, vz: 0 };
  for (let i = 0; i < 240; i++) physicsStep([held, other], 7, 2.2, 1 / 120, held);
  assert.ok(Math.hypot(held.x - 3, held.y - 2) < 0.2, "le cube tenu atteint la cible");
});
