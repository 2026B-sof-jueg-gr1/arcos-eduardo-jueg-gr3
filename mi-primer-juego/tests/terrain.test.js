import test from "node:test";
import assert from "node:assert/strict";
import { districts } from "../src/architecture.js";
import { STRIP, Terrain } from "../src/terrain.js";
import { generateCampaign, trainingLevel } from "../src/model.js";

// A tiny software surface lets us test the actual rendered pixels without
// installing a native Canvas library on the CI worker.
function mockScene() {
  const scene = {
    textures: {
      createCanvas(key, width, height) {
        const data = new Uint32Array(width * height);
        const context = {
          data,
          clearRect() {
            data.fill(0);
          },
          set fillStyle(hex) {
            this.color = parseInt(hex.slice(1), 16);
          },
          fillRect(x, y, w, h) {
            if (!Number.isFinite(x + y + w + h))
              throw Error("Invalid rectangle");
            const left = Math.max(x, 0),
              right = Math.min(x + w, width);
            if (left >= right) return;
            for (let j = Math.max(0, y); j < Math.min(height, y + h); j++)
              data.fill(this.color, j * width + left, j * width + right);
          },
        };
        return { context, refresh() {} };
      },
    },
    add: {
      image() {
        return {
          setOrigin() {
            return this;
          },
          setDepth() {
            return this;
          },
          setVisible(v) {
            this.visible = v;
          },
          setY(y) {
            this.y = y;
          },
        };
      },
    },
    heart() {},
  };
  return scene;
}
function draw(level) {
  const view = new Terrain(mockScene());
  const map = new Uint32Array(
    (Math.ceil(level.height / STRIP) + 1) * STRIP * 800,
  );
  for (let row = 0; row * STRIP <= level.height; row++) {
    view.show(level, row, 520);
    const tile = view.pool.find((tile) => tile.index === row);
    map.set(tile.texture.context.data, row * 800 * STRIP);
  }
  return map;
}
function flood(map, x, y) {
  const queue = new Int32Array(map.length);
  let head = 0,
    tail = 0;
  function mark(k) {
    if (!map[k] || map[k] === 1) return;
    map[k] = 1;
    queue[tail++] = k;
  }
  mark(y * 800 + x);
  while (head < tail) {
    const k = queue[head++];
    if (k % 800) mark(k - 1);
    if (k % 800 !== 799) mark(k + 1);
    mark(k - 800);
    mark(k + 800);
  }
}

test("every walkable pixel joins the architecture all the way down to camp", () => {
  for (const level of [
    trainingLevel(),
    ...["LUNA", "BRUMA", "ORION", "VIAJE", "1", "2", "3", "4"].map(
      generateCampaign,
    ),
  ]) {
    const before = JSON.stringify(level);
    const map = draw(level);
    assert.equal(
      JSON.stringify(level),
      before,
      "painting must not affect gameplay",
    );
    flood(map, 400, level.ground);
    const floating = level.platforms.filter((b) => map[b.y * 800 + b.x] !== 1);
    assert.deepEqual(
      floating.map((b) => [b.id, b.x, b.y, b.zone, b.shape]),
      [],
      level.seed,
    );
    for (const b of level.platforms)
      for (let x = b.x - b.width / 2; x < b.x + b.width / 2; x++)
        assert.equal(
          map[b.y * 800 + x],
          1,
          "unpainted top edge " + level.seed + "/" + b.id,
        );
  }
});

test("terrain strips survive falls, viewport changes and seed switches without stale scenery", () => {
  const view = new Terrain(mockScene());
  const level = generateCampaign("LUNA");
  const original = draw(level);
  const zones = districts(level);
  assert.equal(zones.length, 5);
  for (const d of zones)
    assert.ok(d.ledges.every((b) => b.y >= d.top && b.y < d.base));
  for (const [row, height] of [
    [27, 500],
    [10, 1168],
    [4, 400],
    [23, 852],
    [0, 470],
    [9, 1140],
    [34, 520],
  ]) {
    view.show(level, row, height);
    const visible = view.pool.filter((tile) => tile.image.visible);
    assert.equal(visible.length, Math.ceil(height / STRIP) + 1);
    for (const tile of visible) {
      assert.equal(tile.image.y, tile.index * STRIP);
      const offset = tile.index * STRIP * 800;
      const data = tile.texture.context.data;
      if (data.some((color, i) => color !== original[offset + i]))
        assert.fail("stale strip " + tile.index);
    }
    if (row === 23) view.show(trainingLevel(), 1, 500);
  }
});
