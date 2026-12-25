import { seededRandom } from "./model.js";

// Coordinates stay in world space, including the parts of the structure
// visible behind neighbouring rooms. Each zone ends at a shared landing.
export function districts(level) {
  let base = level.ground,
    previous;
  return level.zones.map((_, zone) => {
    const ledges = level.platforms.filter((b) => b.id && b.zone === zone);
    const top = Math.min(...ledges.map((b) => b.y));
    const random = seededRandom(level.seed + ":district:" + zone);
    const axes = [
      90 + Math.floor(random() * 54),
      655 + Math.floor(random() * 52),
    ];
    const district = { zone, base, top, axes, ledges, previous };
    previous = axes;
    base = top;
    return district;
  });
}

// This is the recessed plane. Only the foreground artist paints the bright
// horizontal stripe denoting an actual landing.
export function architecture(pen, district, seed, start, end) {
  const { zone, base, top, axes, ledges } = district;
  const { box, line, disc } = pen;
  const dice = (key) => {
    const random = seededRandom(seed + ":" + zone + ":" + key);
    return (n) => Math.floor(n * random());
  };
  const inView = (y, above, below) => y + below >= start && y - above <= end;
  const wall = [
    [0x101724, 0x201e2c, 0x332532, 0x4b303a, 0x674237],
    [0x191529, 0x2a1c31, 0x43263c, 0x62354a, 0x874451],
    [0x0b1226, 0x161c38, 0x243151, 0x374966, 0x58627a],
    [0x170f24, 0x281632, 0x411e3b, 0x652944, 0x9a4855],
    [0x101328, 0x1e2140, 0x30345a, 0x4b5078, 0x676997],
  ][zone];
  const [ink, deep, mid, rim, light] = wall;
  function pennant(x, y, dir) {
    box(ink, x - 1, y, 3, 47);
    for (let i = 0; i < 16; i++) {
      const h = 12 - (i > 10 ? (i - 10) * 2 : 0),
        yy = y + 3 + Math.round(Math.sin(i * 0.4) * 2);
      box(0x922e3c, x + dir * i * 2, yy, 2, h);
      box(0xdf5841, x + dir * i * 2, yy, 2, 2);
    }
    box(0xf3b566, x - 2, y - 2, 5, 4);
  }
  function foliage(x, y, w, n, roll) {
    for (let j = 0; j < n; j++) {
      const dx = roll(w) - w / 2,
        a = x + dx,
        b = y + roll(14) + Math.abs(dx) * 0.27;
      const radius = 4 + roll(9);
      disc(0x10232a, a, b, radius + 3);
      disc(0x153535, a, b - 3, radius);
      for (let k = 0; k < 5; k++)
        box(k ? 0x22503f : 0x476842, a + roll(12) - 7, b - roll(9) - 5, 6, 4);
      if (roll(6) === 0) {
        const l = 16 + roll(36);
        box(0x162736, a, b, 2, l);
        for (let k = 6; k < l; k += 7)
          box(0x27453b, a + roll(6) - 3, b + k, 5, 5);
      }
    }
  }
  function trunkX(x, y) {
    return (
      x + Math.round(20 * Math.sin(y * 0.013 + x) + 9 * Math.sin(y * 0.031))
    );
  }
  function tree(x, side) {
    // The bark is sampled on an absolute grid so it never shifts on scroll.
    const crown = top - 38,
      root = base + 42;
    for (
      let y = crown + Math.max(0, Math.floor((start - crown - 12) / 4)) * 4;
      y < Math.min(root, end + 10);
      y += 4
    ) {
      const cx = trunkX(x, y),
        w = Math.round(
          39 + 11 * Math.sin(y * 0.025) + Math.max(0, 100 - base + y) * 0.37,
        );
      box(ink, cx - w, y, 2 * w, 5);
      for (let j = -4; j <= 4; j++) {
        const d = j * w * 0.21 + Math.sin(y * 0.026 + j) * 4;
        box(j * side < -2 ? mid : deep, cx + d - 5, y, 9, 5);
        if (Math.sin(y * 0.047 + j * 2) > 0.15)
          box(j * side < -2 ? rim : mid, cx + d, y, 3, 5);
      }
    }
    for (let y = base - 22; y >= crown; y -= 105) {
      if (!inView(y, 118, 115)) continue;
      const roll = dice("fork" + x + y),
        cx = trunkX(x, y);
      const tip = cx + side * (38 + roll(90));
      line(ink, cx, y, tip, y - 70, 19);
      line(mid, cx, y - 5, tip, y - 70, 8);
      foliage(tip, y - 84, 106, 15, roll);
      if (roll(3)) foliage(cx - side * 24, y - 8, 70, 9, roll);
      if (roll(2)) continue;
      for (let i = 0; i < 3; i++) {
        const k = cx - side * (26 + i * 5),
          j = y + 10 + i * 7;
        box(0x743e3b, k - 5, j, 14, 5);
        box(0xc27847, k - 5, j, 11, 2);
      }
    }
    if (inView(crown, 36, 102))
      foliage(trunkX(x, crown), crown, 155, 34, dice("crown" + x));
  }
  function branch(b, x, side, roll) {
    const a = b.x - side * b.width * 0.33,
      y = b.y + 8;
    const low = y + Math.min(base + 14 - y, 58 + roll(65));
    const foot = trunkX(x, low),
      dx = foot - a;
    const depth = b.kind === "hub" ? 30 : 16 + roll(11);
    const curve = 0.89 + roll(14) / 10;
    const bend = (t) => (low - y) * Math.pow(t, curve) + Math.sin(t * 12) * 3;
    // Short branches that rise steeply need a vertical core behind the bark.
    if (Math.abs(dx) < 60) line(ink, a, y + 6, foot, low + 5, 14);
    for (let j = 0; j <= Math.abs(dx); j += 3) {
      const t = j / Math.max(1, Math.abs(dx)),
        h = depth * (0.52 + t) + 4 * Math.sin(t * 9),
        yy = y + Math.round(bend(t)),
        xx = a + Math.sign(dx) * j;
      box(ink, xx, yy, 5, h + 7);
      box(deep, xx, yy, 5, h);
      box(mid, xx, yy, 5, h * 0.61);
      box(rim, xx, yy, 5, 4 + roll(3));
      if (roll(4)) box(0x2c4340, xx, yy - 2, 5, 3);
      if (j % 15 === 0) box(0x654039, xx, yy + h * 0.35, 9, 2);
    }
    const k = a + dx * 0.6,
      yy = y + bend(0.6);
    line(deep, k, yy + 8, k + side * 42, yy - 24, 10);
    line(mid, k, yy + 4, k + side * 42, yy - 24, 4);
    foliage(k + side * 42, yy - 32, 62, 9, roll);
    if (Math.abs(dx) > 140 && roll(2)) {
      const fork = a + dx * 0.22;
      line(ink, fork, y + bend(0.22) + 8, foot, low + 35, 11);
      line(mid, fork, y + bend(0.22) + 6, foot, low + 31, 4);
      foliage(fork, y + bend(0.22) + 14, 54, 7, roll);
    }
  }
  function windowLight(x, y, w, h, lit) {
    const r = w / 2;
    disc(ink, x, y + r, r + 3);
    box(ink, x - r - 3, y + r, w + 6, h - r);
    disc(lit ? 0x974e4a : deep, x, y + r, r);
    box(lit ? 0xb76446 : deep, x - r, y + r, w, h - r - 2);
    if (lit) box(0xffbd67, x - r + 2, y + r + 2, Math.max(2, r - 2), h - r - 5);
    box(ink, x, y + r, 2, h - r);
    box(ink, x - r, y + h * 0.56, w, 2);
    box(rim, x - r - 4, y + h, w + 8, 3);
  }
  function roof(x, y, r, h) {
    for (let i = 0; i < h; i += 2) {
      const w =
        2 +
        Math.round(
          r *
            (zone === 4
              ? Math.sqrt(1 - (1 - i / h) ** 2)
              : (0.24 * i) / h + 0.76 * (i / h) ** 2),
        );
      box(ink, x - w, y - h + i, w * 2, 3);
      box(mid, x - w + 2, y - h + i, w, 2);
      box(rim, x - w + 2, y - h + i, w * 0.28, 2);
      box(light, x - w, y - h + i, 2, 2);
      if (i % 10 === 0) box(deep, x - w - 2, y - h + i, w * 2 + 4, 2);
      box(deep, x + w * 0.54, y - h + i, 3, 2);
    }
    box(ink, x - r - 5, y, 2 * r + 10, 8);
    box(rim, x - r - 5, y, 2 * r + 10, 3);
    box(0xb47857, x - 1, y - h - 18, 3, 23);
    disc(0xf3c079, x, y - h - 16, 3);
  }
  function tower(x, side) {
    const lunar = zone === 4,
      r = lunar ? 29 : 45;
    const cap = top - (lunar ? 48 : 8);
    const from = Math.max(start, cap),
      to = Math.min(end, base + 46);
    box(ink, x - r, from, 2 * r, to - from);
    box(deep, x - r + 4, from, 2 * r - 10, to - from);
    box(mid, x - r + 6, from, r * 0.46, to - from);
    for (let y = cap; y < base; y += 136) {
      if (!inView(y, 12, 140)) continue;
      const roll = dice("tower" + x + y);
      for (let j = 0; j < 12; j++) {
        const xx = x + roll(r * 2 - 20) - r + 4;
        box(roll(2) ? ink : mid, xx, y + roll(126), 10 + roll(8), 5);
      }
      for (const dir of [-1, 1]) {
        box(ink, x + dir * (r - 6) - 5, y, 10, 140);
        box(mid, x + dir * (r - 6) - 4, y, 4, 140);
      }
      box(ink, x - r - 5, y, 2 * r + 10, 12);
      box(rim, x - r - 4, y + 2, 2 * r + 8, 3);
      box(mid, x - r - 4, y + 5, 2 * r + 8, 4);
      if (lunar) {
        windowLight(x, y + 28, 16, 54, roll(3) === 0);
        if (roll(3)) {
          disc(rim, x, y + 109, 10);
          disc(deep, x + 3, y + 106, 9);
        } else {
          disc(light, x, y + 110, 7);
          box(0xffb978, x - 1, y + 99, 2, 22);
          box(0xffb978, x - 11, y + 109, 22, 2);
        }
      } else {
        for (const dx of [-16, 16])
          windowLight(x + dx, y + 32, 14, 39, roll(3) === 0);
        if (roll(2)) {
          box(0x722939, x - 9, y + 85, 18, 45);
          box(0xb54942, x - 7, y + 85, 4, 44);
          box(0xef9856, x - 3, y + 102, 6, 6);
          box(ink, x - 15, y + 82, 30, 5);
        }
      }
    }
    if (inView(cap, 140, 14)) {
      roof(x, cap, r + 8, lunar ? 45 : 77);
      if (!lunar) pennant(x, cap - 113, -side);
    }
  }
  function arcade(b, x, side, roll) {
    const lunar = zone === 4;
    const y = b.y + 10,
      tip = b.x - side * (b.width * 0.5 - 14);
    // A corbel grows into a flying arch as the span increases.
    const span = Math.abs(tip - x),
      height = Math.min(111, span * 0.58);
    for (let i = 0; i <= span; i += 4) {
      const t = i / Math.max(1, span),
        xx = tip + Math.sign(x - tip) * i;
      const dy = height * (1 - Math.sqrt(1 - t * t));
      const h = 11 + height * 0.18 + dy;
      const drop = 16 * t * t;
      const ty = y + drop;
      box(ink, xx, ty, 5, h);
      box(mid, xx, ty + 2, 5, h - 9);
      box(deep, xx, ty + 2, 5, h - 18);
      if (i % 16 > 0) box(rim, xx, ty + h - 12, 4, 4);
      if (i % 16 === 0 && h > 36) box(ink, xx, ty + 4, 7, h - 23);
    }
    if (span > 125 && roll(2)) {
      const pier = tip + Math.sign(x - tip) * span * 0.46;
      // No unnaturally flat edge between platforms.
      line(ink, pier, y + 21, x, y + 114, 10);
      line(mid, pier, y + 21, x, y + 110, 4);
    }
    const cx = b.x;
    if (b.kind === "hub" || (roll(7) === 0 && span > 75)) {
      const tx = cx + side * b.width * 0.14;
      box(ink, tx - 22, y, 44, 54);
      box(deep, tx - 19, y, 38, 51);
      windowLight(tx, y + 12, 14, 33, true);
      for (let j = 0; j < 6; j++)
        box(j % 2 ? deep : mid, tx - 22 + j * 3, y + 51 + j * 4, 44 - 6 * j, 4);
      if (!lunar) pennant(cx - (b.width / 2 - 11), b.y - 45, 1);
    }
  }
  function gantry(x, side) {
    const head = top + 22;
    for (let y = head; y < base; y += 96) {
      if (!inView(y, 15, 116)) continue;
      for (const d of [-1, 1]) {
        const k = x + 19 * d;
        box(ink, k - 6, y, 12, 100);
        box(mid, k - 4, y, 5, 100);
        box(rim, k - 4, y, 2, 94);
        for (let i = 0; i < 2; i++) {
          const ty = y + i * 48;
          line(deep, k, ty, x - 19 * d, ty + 48, 7);
          line(mid, k, ty, x - 19 * d, ty + 48, 2);
        }
      }
      box(ink, x - 30, y, 60, 13);
      box(rim, x - 30, y + 2, 60, 3);
      box(mid, x - 11, y + 2, 22, 10);
      box(0xff8456, x - 4, y + 4, 8, 3);
      const roll = dice("solar" + x + y);
      if (roll(3)) {
        const a = side === 1 ? x + 23 : x - 97;
        box(ink, a, y + 17, 74, 57);
        for (let col = 0; col < 6; col++)
          for (let row = 0; row < 5; row++) {
            const xx = a + col * 12 + 2,
              yy = y + 19 + row * 11;
            if (!roll(20)) continue;
            box(roll(4) ? 0x24305e : 0x313564, xx, yy, 10, 9);
            box(0x475280, xx, yy, 10, 2);
          }
      }
    }
    if (inView(head, 85, 35)) {
      box(deep, x - 4, head - 54, 8, 59);
      disc(0xff7257, x, head - 55, 4);
      for (let i = -26; i < 27; i += 2)
        box(rim, x + i, head - 20 - Math.round((i * i) / 34), 3, 6);
    }
  }
  function boom(b, x, side, roll) {
    const tip = b.x - side * b.width * 0.28,
      y = b.y + 10,
      span = Math.abs(x - tip);
    const h = Math.min(span * 0.48, 64);
    if (span > 16) {
      const n = Math.ceil(span / 40);
      for (let i = 0; i <= n; i++) {
        const t = i / n,
          xx = x + (tip - x) * t;
        const y1 = y + h * (1 - t),
          y2 = y1 + 18;
        if (i < n) {
          const nx = xx + (tip - x) / n,
            rise = h / n;
          line(ink, xx, y1, nx, y1 - rise, 6);
          line(rim, xx, y1 - 1, nx, y1 - rise - 1, 2);
          line(deep, xx, y2, nx, y2 - rise, 6);
          line(mid, xx, y1, nx, y2 - rise, 4);
          line(mid, xx, y2, nx, y1 - rise, 3);
        }
        box(ink, xx - 3, y1 - 3, 7, 23);
        box(rim, xx - 2, y1 - 2, 3, 19);
      }
      if (span > 60)
        for (let i = 0; i < 1 + Number(b.kind === "hub"); i++) {
          const socket = tip + side * (i ? 14 : -18);
          const startY = Math.max(top + 24, y - 65 - i * 24);
          const sag = 22 + roll(24);
          line(i ? 0x955243 : mid, x, startY, socket, y, 2, sag);
        }
    }
    box(ink, x - 19, y + h - 8, 38, 33);
    box(mid, x - 15, y + h - 4, 30, 25);
    disc(deep, x, y + h + 8, 10);
    disc(rim, x, y + h + 8, 6);
    if (b.kind === "hub") {
      const cx = b.x;
      box(ink, cx - 31, y, 62, 42);
      box(mid, cx - 26, y, 52, 38);
      box(deep, cx - 26, y + 22, 52, 12);
      for (let j = -1; j < 2; j++) {
        box(0x67b8be, cx + j * 13 - 4, y + 23, 7, 6);
        box(0xbde4cf, cx + j * 13 - 4, y + 23, 7, 2);
      }
      box(deep, cx - 14, y + 40, 28, 8);
    }
  }
  function asteroid(x, side) {
    // The fissure runs continuously off-screen. Facets and fissures vary
    // independently on each side, rather than stacking identical boulders.
    const lip = top - 58;
    const center = (y) => x + side * (13 + Math.sin(y * 0.012 + x) * 28);
    const width = (y) =>
      82 + Math.round(18 * Math.sin(y * 0.017 + x) + 16 * Math.sin(y * 0.053));
    for (
      let y = lip + Math.max(0, Math.floor((start - lip - 8) / 4)) * 4;
      y < Math.min(end + 5, base + 90);
      y += 4
    ) {
      const cx = center(y),
        w = width(y),
        jag = 6 * Math.sin(y * 0.23);
      const xx = cx - w + jag;
      box(ink, xx, y, 2 * w, 4);
      box(deep, xx + 6, y, 1.68 * w, 4);
      box(mid, xx + 6, y, w * 0.43 + Math.sin(y * 0.06) * 10, 4);
      box(rim, xx + 6, y, w * 0.12, 4);
      box(ink, cx + Math.round(Math.sin(y * 0.021) * 14), y, w * 0.25, 4);
    }
    for (let y = base - 30; y >= lip; y -= 138) {
      if (!inView(y, 134, 132)) continue;
      const roll = dice("geode" + x + y);
      const cx = center(y),
        cy = y + roll(60) - 30,
        w = width(cy);
      const k = cx - side * roll(Math.floor(w * 0.55));
      const size = 12 + roll(27);
      for (let j = 0; j < 3; j++) {
        const tx = cx + roll(80) - 40,
          ty = cy + roll(70) - 35;
        line(mid, tx, ty, tx - 18, ty + 24, 5);
        line(mid, tx - 18, ty + 24, tx - 13, ty + 35, 3);
        line(mid, tx - 13, ty + 35, tx - 24, ty + 43, 2);
      }
      if (roll(3) === 0) {
        disc(mid, k, cy, size);
        disc(ink, k + 4, cy - 4, size - 2);
        disc(ink, k - side * 20, cy + size + 14, 6);
      } else {
        for (let j = 0; j < 8; j++)
          crystal(
            k + roll(48) - 24,
            cy + 18 + roll(22),
            20 + roll(55),
            side * roll(20),
            false,
          );
      }
      for (let j = 0; j < 16; j++)
        box(
          roll(4) ? mid : rim,
          k + roll(55) - 28,
          cy + roll(20) + 32,
          3 + roll(7),
          3,
        );
    }
  }
  function crystal(x, y, h, lean, lit) {
    for (let j = 0; j < h; j += 2) {
      const a = x + (lean * j) / h,
        w = Math.ceil((Math.min(1, (h - j) / 7) * h) / 5);
      box(lit ? 0x8c3d66 : 0x49224b, a - w, y - j, 2 * w, 3);
      box(lit ? 0xdf6380 : 0x6c315e, a - w, y - j, w, 3);
      box(lit ? 0xffc594 : 0x914060, a - w, y - j, 2, 3);
    }
  }
  function crag(b, x, side, roll) {
    const cx = b.x,
      y = b.y + 4,
      w = b.width,
      dx = x - cx;
    const length = Math.min(88, Math.abs(dx) * 0.38 + 20);
    // A seam of basalt bridging the mine and the ledge, sloping away
    // from the bright ore on the cut face.
    for (let i = 0; i < Math.abs(dx); i += 4) {
      const t = i / Math.abs(dx),
        xx = cx + Math.sign(dx) * i;
      const yy = y + length * t + Math.sin(t * 13) * 6 + roll(4);
      const h = 18 + t * 22 + Math.sin(t * 22) * 7;
      box(ink, xx, yy, 6, h);
      box(deep, xx, yy, 6, h * 0.64);
      box(mid, xx, yy, 6, 5 + roll(6));
    }
    const depth = roll(15) + 39;
    for (let j = 0; j < w; j += 4) {
      const t = j / w,
        xx = cx - w / 2 + j;
      const h = 12 + Math.min(t * 2.7, (1 - t) * 1.75, 1) * depth + roll(7);
      const span = Math.min(4, w - j);
      box(ink, xx, y, span, h);
      box(mid, xx, y, span, h * 0.7);
      box(deep, xx, y + h * 0.27, span, h * 0.53);
      if (t < 0.38) box(rim, xx, y, 4, h * (0.6 - t));
    }
    const k = cx + side * (w * 0.32);
    for (let j = 0; j < 3; j++)
      crystal(k + j * 5, y + 2, 10 + roll(21), roll(15) - 7, true);
    for (let j = 0; j < 5; j++) {
      const xx = cx + roll(w) - w / 2,
        yy = y + depth + 16 + roll(16);
      box(deep, xx, yy, 6, 5);
      box(rim, xx, yy, 4, 2);
    }
    if (b.kind === "hub") {
      line(ink, x, Math.max(top, y - 100), cx + side * 44, y, 5, 8);
      box(ink, cx - 27, y + 14, 54, 26);
      box(rim, cx - 22, y + 17, 44, 17);
      for (let j = -1; j <= 1; j++)
        box(0xff9662, cx + 11 * j - 3, y + 22, 6, 8);
    }
  }
  function moonBridge(b, x, side, roll) {
    const y = b.y + 9,
      cx = b.x;
    if (b.kind === "hub" || Math.abs(x - cx) < 85 || b.shape === "shelf") {
      arcade(b, x, side, roll);
      return;
    }
    const offset = Math.max(top - 26, y - 80 - roll(45));
    const dual = b.shape === "panel";
    if (!dual) line(mid, cx + side * (b.width / 2 - 8), y, x, y + 63, 6);
    for (const dir of dual ? [-1, 1] : [-side]) {
      const k = cx + dir * (b.width / 2 - 10);
      line(deep, x, offset, k, y, 5, 16);
      line(rim, x, offset, k, y, 2, 16);
      const steps = Math.max(1, Math.floor(Math.hypot(k - x, y - offset) / 18));
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const tx = x + (k - x) * t,
          ty = offset + (y - offset) * t + 64 * t * (1 - t);
        box(light, tx - 2, ty - 2, 4, 4);
      }
      box(light, k - 2, y - 17, 4, 18);
    }
    box(mid, x - 14, offset - 8, 28, 16);
    disc(ink, x, offset, 9);
    disc(light, x, offset, 5);
    for (let j = 0; j < 7; j++) {
      const w = Math.floor(b.width * (1 - j / 7));
      box(j === 2 ? mid : deep, cx - w / 2, y + j * 4, w, 4);
    }
    disc(0xe9b77a, cx, y + 28, 5);
    disc(deep, cx + 2, y + 26, 4);
  }
  // The workshop, clock, pressure lock, winch and telescope sit on the
  // opposite side of the rest, so they leave the traveller in silhouette.
  function landmark(b, side) {
    const y = b.y + 14,
      x = axes[side > 0 ? 0 : 1];
    const roll = dice("station" + b.id);
    if (zone === 0) {
      const tx = trunkX(x, y) + side * 17;
      line(ink, tx - side * 36, y + 36, tx + side * 50, y - 5, 10);
      line(mid, tx - side * 36, y + 33, tx + side * 50, y - 8, 5);
      box(ink, tx - 40, y - 50, 80, 46);
      for (let i = -36; i <= 33; i += 9) {
        box(mid, tx + i, y - 49, 8, 42);
        box(rim, tx + i, y - 49, 3, 41);
      }
      for (let j = 0; j < 12; j++) {
        const w = 8 + j * 4;
        box(ink, tx - w, y - 87 + j * 3, 2 * w, 6);
        box(0x65343d, tx - w + 2, y - 87 + j * 3, w + 12, 4);
        box(
          j % 3 === 0 ? 0xab5641 : 0x833c3a,
          tx - w + 4,
          y - 87 + j * 3,
          w + 4,
          2,
        );
      }
      box(ink, tx - 49, y - 7, 98, 9);
      windowLight(tx - 18, y - 39, 12, 22, true);
      windowLight(tx + 16, y - 39, 12, 22, false);
      foliage(tx - side * 31, y - 68, 38, 9, roll);
      const k = tx + side * 25;
      for (const q of [-8, 8]) box(0x503436, k + q, y, 2, 70);
      for (let j = 0; j < 6; j++) box(rim, k - 9, y + 5 + j * 11, 20, 3);
      foliage(k, y + 53, 58, 13, roll);
    } else if (zone === 1) {
      // The hands advance a little from one clock to the next.
      disc(ink, x, y - 14, 42);
      disc(0x965045, x, y - 14, 36);
      disc(0xcc8752, x, y - 14, 32);
      disc(deep, x, y - 14, 28);
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * i) / 6;
        box(
          0xe5a35e,
          x + Math.sin(a) * 24 - 1,
          y - 16 - Math.cos(a) * 24,
          3,
          4,
        );
      }
      line(0xf5bb6c, x, y - 14, x - 12, y - 27, 3);
      const a = ((Math.PI * (base - y)) / (base - top)) * 2;
      line(
        0xe8a461,
        x,
        y - 14,
        x + Math.sin(a) * 21,
        y - 14 - Math.cos(a) * 21,
        3,
      );
      disc(0xfdd586, x, y - 14, 4);
      for (const d of [-1, 1]) {
        box(mid, x + d * 22, y + 22, 2, 39);
        disc(0xa25a49, x + d * 22, y + 61, 5);
      }
    } else if (zone === 2) {
      const tx = x + side * 27;
      line(mid, x, y - 34, tx + side * 29, y - 34, 8);
      for (const d of [-1, 1]) {
        const k = tx + d * 16;
        for (const q of [-1, 1]) disc(ink, k, y + q * 33, 17);
        box(ink, k - 17, y - 34, 34, 68);
        box(rim, k - 13, y - 35, 26, 70);
        box(mid, k, y - 35, 13, 70);
        box(light, k - 10, y - 35, 4, 70);
        for (const j of [-24, 16]) {
          box(ink, k - 16, y + j, 32, 9);
          box(d === 1 ? 0x9d5045 : 0x317480, k - 15, y + j + 2, 30, 5);
        }
      }
      line(deep, tx + 15, y + 49, x, y + 94, 6, 13);
      box(ink, tx - 23, y - 9, 46, 18);
      for (let i = -1; i < 2; i++)
        box(i ? 0x44939c : 0x96e3c5, tx + i * 12 - 2, y - 3, 6, 6);
    } else if (zone === 3) {
      const tx = x + side * 48;
      line(ink, x, y + 35, tx, y - 30, 13);
      line(rim, x, y + 35, tx, y - 30, 4);
      line(ink, x - side * 32, y - 30, tx, y - 30, 10);
      disc(ink, tx, y - 30, 18);
      disc(0x884354, tx, y - 30, 14);
      disc(deep, tx, y - 30, 10);
      for (let j = 0; j < 3; j++) {
        const dx = 14 * Math.cos((j * Math.PI) / 3),
          dy = 14 * Math.sin((j * Math.PI) / 3);
        line(light, tx - dx, y - 30 - dy, tx + dx, y - 30 + dy, 3);
      }
      box(rim, tx + 14, y - 30, 2, 59);
      box(ink, tx - 2, y + 28, 34, 25);
      for (let i = 0; i < 5; i++)
        crystal(tx + roll(24), y + 38, 12 + roll(12), roll(8) - 4, false);
      box(0x8f5148, tx - 2, y + 37, 34, 10);
      box(0xcb7957, tx - 2, y + 37, 34, 3);
    } else {
      const tx = x + side * 35;
      line(ink, x, y + 55, tx, y + 14, 11);
      line(rim, x, y + 51, tx, y + 12, 4);
      box(ink, tx - 6, y - 11, 12, 27);
      for (let i = -20; i < 41; i += 2) {
        const w = i < 0 ? 10 : i < 24 ? 16 : 22;
        const k = tx + side * i,
          j = y - 6 - i * 0.65;
        box(ink, k - 1, j - w / 2, 5, w + 4);
        box(i % 20 === 0 ? 0xd89a60 : rim, k, j - w / 2, 3, w);
        box(i % 20 === 0 ? 0xffcc73 : light, k, j - w / 2, 3, 4);
      }
      disc(deep, tx, y, 8);
      disc(0xbe804f, tx, y, 5);
      box(0x94c9d8, tx + side * 42, y - 38, 3, 13);
    }
  }
  const back = [tree, tower, gantry, asteroid, tower][zone];
  const support = [branch, arcade, boom, crag, moonBridge][zone];
  // A shared footing joins the two silhouettes at a zone boundary.
  axes.forEach((x, i) => {
    const prior = district.previous?.[i];
    if (prior != null) {
      line(ink, prior, base + 36, x, base - 20, 42);
      line(deep, prior, base + 36, x, base - 20, 31);
    }
    back(x, i ? 1 : -1);
  });
  for (const b of ledges) {
    if (!inView(b.y, 192, 224)) continue;
    const roll = dice("support" + b.id);
    const middle = Math.abs(b.x - 400) < 42;
    const neighbour =
      middle &&
      ledges.find((other) => other !== b && Math.abs(other.y - b.y) < 16);
    const index = middle
      ? neighbour
        ? Number(neighbour.x < 400)
        : roll(2)
      : Number(b.x > 400);
    const side = index ? 1 : -1;
    support(b, axes[index], side, roll);
  }
  // Mount the landmarks in front of braces, but behind playable surfaces.
  for (const b of ledges) {
    if ((b.kind === "hub" || b.shape === "terrace") && inView(b.y, 130, 180))
      landmark(b, b.x >= 400 ? 1 : -1);
  }
}
