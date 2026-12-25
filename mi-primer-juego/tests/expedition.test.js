import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Expedition } from "../src/expedition.js";
import { generateCampaign, Astronaut, WORLD } from "../src/model.js";
const rules = JSON.parse(
  readFileSync(new URL("../src/balance.json", import.meta.url)),
);
const level = generateCampaign("LUNA");
function on(id) {
  const { x, y } = level.platforms[id];
  return new Astronaut(level, x, y);
}
function advance(q, p, n) {
  for (let i = 0; i < n; i++) {
    p.step({});
    q.tick(p, WORLD.step, false);
  }
}
test("stars award once, shields spend and letters survive a restart", () => {
  const q = new Expedition(level, rules);
  for (const id of [...q.stars].slice(0, 5)) advance(q, on(id), 5);
  assert.equal(q.shields, 1);
  assert.equal(q.dust, 0);
  const p = on(q.drones[0].site.id);
  advance(q, p, 260);
  assert.ok(p.grounded);
  assert.equal(q.shields, 0);
  for (const [id] of q.letterSites) advance(q, on(id), 3);
  const resumed = new Expedition(level, rules, [...q.journal], q.snapshot());
  assert.equal(resumed.journal.size, 5);
  assert.deepEqual(q.snapshot(), resumed.snapshot());
  assert.equal(new Expedition(level, rules, [...q.journal]).journal.size, 5);
});
test("a telegraphed scan drops an unshielded player and never changes a jump", () => {
  const q = new Expedition(level, rules);
  const d = q.drones[0],
    p = on(d.site.id);
  advance(q, p, 190);
  assert.equal(d.phase, "warn");
  assert.ok(p.grounded);
  advance(q, p, 60);
  assert.ok(!p.grounded && p.y > d.site.y);
  const jumper = on(d.site.id);
  advance(q, jumper, 190);
  jumper.step({ jumpPressed: true });
  q.tick(jumper, WORLD.step);
  assert.ok(jumper.vy < 0);
  assert.equal(d.phase, "idle");
});
test("pulse cooldown and guardian recovery persist through save", () => {
  const q = new Expedition(level, rules);
  const d = q.drones.find((d) => d.type === "guardián");
  const p = on(d.site.id);
  q.tick(p, WORLD.step, true);
  q.tick(p, WORLD.step, true);
  assert.equal(d.life, 2);
  advance(q, p, 65);
  q.tick(p, WORLD.step, true);
  assert.equal(d.life, 1);
  assert.equal(d.phase, "rest");
  const resumed = new Expedition(level, rules, [], q.snapshot());
  assert.deepEqual(q.snapshot(), resumed.snapshot());
  advance(q, p, 65);
  q.tick(p, WORLD.step, true);
  assert.equal(d.life, 0);
  assert.ok(q.companion);
  assert.ok(new Expedition(level, rules, [], q.snapshot()).companion);
  assert.equal(q.dust, 3);
});
test("vertical, crossing and shortcut jumps land exactly on the planned surface", () => {
  for (const e of [
    level.edges.find((e) => !e.dir),
    level.edges.find((e) => e.route === "cross"),
    level.edges.find((e) => e.route === "optional"),
  ]) {
    const p = new Astronaut(level, e.x, e.y);
    for (let i = 0; i < e.ticks; i++) p.step({ jump: true });
    const dir = { left: e.dir < 0, right: e.dir > 0 };
    p.step(dir);
    for (let i = 0; i < 240 && !p.grounded; i++) p.step({});
    assert.ok(p.grounded);
    assert.equal(p.platformId, e.to);
    assert.equal(p.y, level.platforms[e.to].y);
  }
});
