import { architecture, districts } from "./architecture.js";
import { seededRandom } from "./model.js";

// Each shelf is built on its collision plane. The thinner silhouettes behind
// it are scenery: buttresses, old orchard trees, bell ropes and broken spars.
const stones = [
  [0x12152b, 0x242139, 0x44354a, 0x695264, 0xa18870],
  [0x251631, 0x44223d, 0x61314d, 0x8f5257, 0xc68a64],
  [0x11142a, 0x212944, 0x344865, 0x56748a, 0x88b5b2],
  [0x1d132e, 0x382041, 0x583057, 0x8b556d, 0xc1787a],
  [0x181934, 0x34355a, 0x525578, 0x8282a0, 0xc8bfa9],
];
const leaves = [0x132436, 0x1d443e, 0x387358, 0x7ba34f, 0xc9d86b];
function brush(g, r) {
  const box = (color, x, y, w, h, alpha = 1) => {
    if (w <= 0 || h <= 0) return;
    g.fillStyle(color, alpha);
    g.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const choose = (n) => Math.floor(r() * n);
  function vine(x, y, n, p) {
    for (let i = 0; i < n; i++) {
      box(p[1], x, y, 2, 6);
      if (choose(3)) {
        const d = i % 2 ? 1 : -1;
        box(p[2], x + (d === 1 ? 2 : -6), y, 6, 4);
        box(p[1], x + d * 4, y + 4, 2, 2);
      }
      y += 6;
      x += (choose(3) - 1) * 2;
    }
  }
  function grass(x, y, w, p) {
    box(p[1], x, y, w, 7);
    for (let i = 0; i < w; i += 4) {
      const h = choose(4) * 2,
        xx = x + i,
        span = Math.min(4, w - i);
      box(p[2], xx, y, span, 4 + h);
      box(p[3], xx, y, span, 2 + choose(3) * 2);
      if (choose(4)) box(p[4], xx, y, span, 2);
      if (choose(6) === 0 && i >= 4 && i + 4 <= w) {
        box(p[3], xx, y - h - 2, 2, h + 4);
        box(p[3], xx + 2, y - h - 4, 2, 4);
        box(p[2], xx - 4, y - 6, 2, 4);
        box(p[2], xx - 2, y - 4, 2, 6);
      }
    }
    for (let i = 0; i < Math.floor(w / 45); i++) {
      const xx = x + 6 + choose(w - 14),
        yy = y - 6 - choose(6) * 2;
      box(p[2], xx, yy, 2, y - yy);
      box(i % 2 ? 0xf78158 : 0xffc95d, xx - 2, yy, 6, 4);
      box(0xffea9f, xx, yy - 2, 2, 4);
      if (i % 2 === 0) vine(xx + 3, y + 6, 2 + choose(6), p);
    }
  }
  function masonry(x, y, w, h, p) {
    for (let j = 0; j < h; j += 10) {
      let offset = 0;
      while (offset < w) {
        const span = Math.min(w - offset, 10 + choose(6) * 4);
        const xx = x + offset,
          yy = y + j;
        box(p[0], xx, yy, span, 10);
        box(p[1], xx, yy, span - 1, 8);
        box(p[2], xx + 1, yy, span - 3, 6);
        box(p[3], xx + 1, yy, Math.max(1, span - 4), 2);
        if (span > 14) box(p[1], xx + span - 7, yy + 4, 4, 2);
        offset += span;
      }
    }
  }
  function rock(b, x, y, w, p) {
    const deep = b.kind === "ground" ? 120 : b.height;
    const wall = b.kind === "ground";
    box(p[0], x, y, w, deep);
    // Offset layers of fractured shale. Each taper has its own cleavage.
    for (let j = 0; j < w;) {
      const span = Math.min(w - j, 8 + choose(5) * 4);
      const height = wall ? deep : deep + choose(4) * 4;
      const xx = x + j;
      box(p[0], xx, y, span, height);
      box(p[1], xx, y, span - 2, height - 4);
      box(p[2], xx, y, span - 4, Math.floor(height * 0.42));
      box(p[3], xx, y, Math.min(4, span), 6 + choose(3) * 2);
      if (span > 10) box(p[2], xx + 4, y + height * 0.5, span - 8, 4);
      if (!wall) box(p[0], xx + 4, y + height - 4, span / 2, 8);
      j += span;
    }
    if (wall) {
      for (let i = 0; i < 50; i++) {
        const xx = choose(400) * 2,
          yy = y + 8 + choose(18) * 2;
        box(p[1], xx, yy, 8 + choose(5) * 4, 8);
        box(p[2], xx + 2, yy, 8, 2);
      }
      box(p[0], 0, y + 42, 800, 320);
      for (let i = 0; i < 110; i++)
        box(p[0], i * 8, y + 22 + choose(5) * 4, 12, 24);
    }
  }
  function lamp(x, y, chain) {
    box(0x432138, x - 1, y, 2, chain);
    const bottom = y + chain;
    box(0xac5440, x - 4, bottom, 8, 10);
    box(0xffab42, x - 2, bottom + 2, 4, 6);
    box(0xffef96, x - 2, bottom + 2, 2, 4);
    box(0xf89541, x - 8, bottom - 2, 16, 14, 0.12);
  }
  function camp(x, y) {
    // A tiny tent patched with red sailcloth, leaning on a broken oar.
    for (let j = 0; j < 12; j++) {
      const xx = x - j * 3;
      box(0x271a30, xx, y - 48 + j * 4, 46 + j * 5, 4);
      box(0x813649, xx + 4, y - 48 + j * 4, 36 + j * 3, 4);
      box(0xc35740, xx + 4, y - 48 + j * 4, 18 + j * 2, 4);
      box(0xf99050, xx + 4, y - 48 + j * 4, 6, 4);
      box(0x302039, x + 36 - j * 2, y - 48 + j * 4, 4 * j, 4);
      if (j >= 6) box(0x763447, x + 38 - j * 2, y - 48 + j * 4, 2 * j, 4);
    }
    box(0x361c30, x + 38, y - 66, 4, 66);
    box(0xf0a65e, x + 38, y - 64, 4, 12);
    box(0xd04c44, x + 42, y - 64, 18, 10);
    box(0x9a3740, x + 60, y - 62, 10, 6);
    lamp(x + 50, y - 41, 14);
    for (let j = 0; j < 3; j++) {
      const xx = x - 45 + j * 9;
      box(0x5c3541, xx, y - 10, 22, 10);
      box(0x995344, xx, y - 10, 20, 3);
    }
  }
  return { box, choose, grass, rock, masonry, lamp, camp };
}

// Rasterize static details once per strip, not as thousands of Phaser
// graphics commands per frame. Tiles are reused as the camera climbs.
export const STRIP = 400;
function pixels(ctx, start) {
  let color;
  const box = (c, x, y, w, h) => {
    if (w <= 0 || h <= 0 || y + h < start || y > start + STRIP) return;
    if (color !== c) {
      ctx.fillStyle = "#" + c.toString(16).padStart(6, "0");
      color = c;
    }
    ctx.fillRect(
      Math.round(x),
      Math.round(y) - start,
      Math.round(w),
      Math.round(h),
    );
  };
  const line = (c, x, y, u, v, diameter, sag = 0) => {
    const steps =
      Math.ceil(
        Math.max(Math.abs(u - x), Math.abs(v - y) + Math.abs(sag) * 4) / 2,
      ) || 1;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      box(
        c,
        x + (u - x) * t - diameter / 2,
        y + (v - y) * t + 4 * sag * t * (1 - t) - diameter / 2,
        diameter,
        diameter,
      );
    }
  };
  const disc = (c, x, y, r) => {
    for (let i = -r; i <= r; i += 2) {
      const w = Math.round(Math.sqrt(r * r - i * i));
      box(c, x - w, y + i, 2 * w + 1, 2);
    }
  };
  return {
    box,
    line,
    disc,
    fillStyle(c, alpha = 1) {
      this.color = c;
      ctx.globalAlpha = alpha;
    },
    fillRect(x, y, w, h) {
      box(this.color, x, y, w, h);
    },
  };
}

export class Terrain {
  constructor(scene) {
    this.scene = scene;
    this.pool = [];
  }
  show(level, row, height) {
    if (this.level !== level) {
      this.level = level;
      this.zones = districts(level);
      for (const tile of this.pool) tile.index = -1;
    }
    const count = Math.ceil(height / STRIP) + 1;
    while (this.pool.length < count) {
      const key = "terrain-" + this.pool.length;
      const texture = this.scene.textures.createCanvas(key, 800, STRIP);
      const image = this.scene.add.image(0, 0, key).setOrigin(0).setDepth(-2);
      this.pool.push({ texture, image, index: -1 });
    }
    for (let i = 0; i < this.pool.length; i++) {
      const index = row + i,
        tile = this.pool[index % this.pool.length];
      tile.image.setVisible(i < count);
      if (i >= count || tile.index === index) continue;
      const start = index * STRIP;
      const ctx = tile.texture.context;
      ctx.clearRect(0, 0, 800, STRIP);
      ctx.globalAlpha = 1;
      paintStrip(pixels(ctx, start), level, this.zones, start, this.scene);
      tile.texture.refresh();
      tile.image.setY(start);
      tile.index = index;
    }
  }
}

export function paintStrip(g, level, zones, start, scene) {
  const end = start + STRIP;
  for (const d of zones) {
    if (d.top <= end + 210 && d.base >= start - 230)
      architecture(g, d, level.seed, start, end);
  }
  const visible = level.platforms.filter(
    (b) => b.y >= start - 420 && b.y <= end + 80,
  );
  const masses = new Map();
  for (const m of level.walls) {
    if (!masses.has(m.parent)) masses.set(m.parent, []);
    masses.get(m.parent).push(m);
  }
  if (level.ground >= start && level.ground <= end + 80) {
    brush(g, seededRandom(level.seed)).camp(
      level.kind === "training" ? 275 : level.spawn - 196,
      level.ground,
    );
  }
  for (const b of visible) {
    const { box, choose, grass, rock, masonry, lamp } = brush(
      g,
      seededRandom(level.seed + ":shelf:" + b.id),
    );
    const x = Math.round(b.x - b.width / 2),
      y = b.y,
      w = b.width;
    const p = stones[b.zone];
    const bough = ["branch", "bough"].includes(b.shape);
    const masonryTop = ["ruin", "arch", "terrace", "panel"].includes(b.shape);
    if (b.zone > 0 && !b.oneWay) box(p[1], x, y, w, b.height);
    if (b.zone === 2) {
      // Docking rails with recessed vents, locking shoes and warning stripes.
      box(0x0d1122, x, y, w, b.height);
      box(0x344057, x + 2, y + 4, w - 4, b.height - 6);
      for (let i = 11; i < w - 14; i += 18) {
        box(0x10192e, x + i, y + 5, 14, 6);
        box(0x377c93, x + i, y + 5, 9, 2);
      }
      for (const a of [x + 3, x + w - 15]) {
        box(0x18203a, a, y + 3, 12, 12);
        box(0x938773, a + 1, y + 5, 10, 6);
        box(0xf39d4a, a + 2, y + 8, 8, 4);
      }
      box(0x61b1ba, x, y, w, 5);
      box(0xb3eee2, x, y, w, 2);
      if (b.kind === "hub")
        for (let i = 14; i < w - 18; i += 12) {
          box(0xf3ad60, x + i, y + 16, 6, 3);
          box(0xf3ad60, x + i - 2, y + 19, 6, 3);
        }
    } else if (b.zone === 3) {
      box(0x592443, x, y, w, 11);
      for (let i = 0; i < w; i += 4) {
        const width = Math.min(4, w - i);
        const deep = 5 + choose(9);
        box(0x9d4358, x + i, y, width, deep);
        box(0xd46c6a, x + i, y, width, 2 + choose(3) * 2);
        box(0xffc58e, x + i, y, width, 2);
      }
    } else if (b.zone === 4) {
      box(0x222141, x, y, w, 13);
      box(0x574d78, x, y + 5, w, 5);
      box(0xada6c8, x, y, w, 5);
      box(0xf9f1d5, x, y, w, 2);
      for (let j = 7; j < w - 8; j += 12) {
        box(0x2d3052, x + j, y + 4, 5, 8);
        box(0xc29577, x + j, y + 8, 5, 3);
      }
      for (const a of [x + 3, x + w - 10]) {
        box(0xd59e72, a, y - 4, 7, 19);
        box(0xffe0a4, a + 1, y - 7, 5, 5);
      }
    } else if (b.zone === 1) {
      // Weathered cornices and a few terracotta tiles catching the last light.
      masonry(x, y, w, b.height, p);
      box(0x652637, x, y, w, 8);
      for (let j = 0; j < w; j += 10) {
        const span = Math.min(10, w - j);
        box(0xc4573b, x + j, y, span - 1, 8 + choose(3));
        box(0xf09853, x + j, y, Math.min(4, span), 8);
        box(0xffcf75, x + j, y, span, 2);
      }
      if (b.kind === "hub") lamp(b.x - w * 0.25, y + 15, 13);
    } else if (bough) {
      box(0x29182b, x, y, w, 12);
      for (let j = 0; j < w - 8; j += 6) {
        box(0x623440, x + j, y + 2, 8, 8 + choose(3) * 2);
        if (choose(4)) box(0xa85943, x + j, y + 6, 8, 2);
        if (j % 24 === 0) box(0x341e30, x + j + 4, y + 10, 4, 6);
      }
    } else if (masonryTop) {
      masonry(x, y, w, b.height, p);
    } else {
      rock(b, x, y, w, p);
      for (const m of masses.get(b.id) ?? [])
        rock(m, Math.round(m.x - m.width / 2), m.y, m.width, p);
    }
    if (b.zone === 0) {
      grass(x, y, w, leaves);
      if (b.kind === "hub") lamp(b.x, y + 18, 11);
    }
    // Keep the stepped collision volume visible in front of the scenery.
    if (b.zone > 0 && !b.oneWay)
      for (const m of masses.get(b.id) ?? [])
        rock(m, Math.round(m.x - m.width / 2), m.y, m.width, p);
    if (b.oneWay) {
      const amber = b.route === "left";
      for (const xx of [x + 4, x + w - 8]) {
        box(amber ? 0xe77835 : 0x328989, xx, y + 5, 5, 6);
        box(amber ? 0xffdf72 : 0x83fffc, xx, y + 5, 4, 4);
      }
    }
    if (b.id === level.goal.id) {
      box(0xf1c388, x + 6, y - 68, 2, 68);
      box(0xde4e4f, x + 8, y - 68, 22, 16);
      box(0xb9344e, x + 30, y - 66, 8, 14);
      scene.heart(g, x + 19, y - 65, 0xffefb5);
    }
  }
}
