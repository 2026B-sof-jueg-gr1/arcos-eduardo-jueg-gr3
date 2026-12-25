import { seededRandom } from "./model.js";

// Original scenery on a native two-pixel grid. The reference informs the
// layered silhouettes, broken contours and restrained palette, never a map.
const palettes = [
  {
    sky: 0x3a604e,
    mist: 0x638065,
    far: 0x2d503e,
    mid: 0x1b382c,
    ink: 0x102219,
    leaf: 0x104766,
    light: 0x329476,
    moss: 0x88ec90,
    rock: 0x35455d,
    shade: 0x10162f,
  },
  {
    sky: 0x71888a,
    mist: 0x9ca5a0,
    far: 0x51625a,
    mid: 0x303e35,
    ink: 0x202822,
    leaf: 0x492c30,
    light: 0x753d40,
    moss: 0xffb580,
    rock: 0x563a58,
    shade: 0x241c39,
  },
  {
    sky: 0x353f59,
    mist: 0x647389,
    far: 0x2e3a51,
    mid: 0x202e40,
    ink: 0x111e2a,
    leaf: 0x293e3b,
    light: 0x456358,
    moss: 0x81f8ea,
    rock: 0x4e5a62,
    shade: 0x293842,
  },
  {
    sky: 0x342d48,
    mist: 0x67617a,
    far: 0x3d354e,
    mid: 0x27283d,
    ink: 0x191d30,
    leaf: 0x38334d,
    light: 0x59506b,
    moss: 0xfbb6e2,
    rock: 0x5d5364,
    shade: 0x393340,
  },
  {
    sky: 0x101a2e,
    mist: 0x3e4e68,
    far: 0x27354c,
    mid: 0x1b293d,
    ink: 0x101a29,
    leaf: 0x2c3d49,
    light: 0x5d6e79,
    moss: 0xffdfab,
    rock: 0x737983,
    shade: 0x414c5b,
  },
];
const hex = (n) => "#" + n.toString(16).padStart(6, "0");
const rect = (c, color, x, y, w, h) => {
  c.fillStyle = typeof color === "number" ? hex(color) : color;
  c.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h));
};
// Scanline polygons avoid antialiased edges on our small canvas textures.
function poly(c, color, points) {
  const min = Math.floor(Math.min(...points.map((p) => p[1]))),
    max = Math.ceil(Math.max(...points.map((p) => p[1])));
  for (let y = min; y < max; y++) {
    const cuts = [];
    for (let i = 0; i < points.length; i++) {
      const a = points[i],
        b = points[(i + 1) % points.length];
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y))
        cuts.push(a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1]));
    }
    cuts.sort((a, b) => a - b);
    for (let i = 0; i < cuts.length; i += 2)
      rect(
        c,
        color,
        Math.ceil(cuts[i]),
        y,
        Math.floor(cuts[i + 1]) - Math.ceil(cuts[i]),
        1,
      );
  }
}
function limb(c, color, x, y, ex, ey, width) {
  const n = Math.ceil(Math.hypot(ex - x, ey - y));
  for (let i = 0; i <= n; i++) {
    const f = i / n,
      w = Math.max(1, width * (1 - f * 0.6));
    rect(c, color, x + (ex - x) * f - w / 2, y + (ey - y) * f, w, w);
  }
}
function foliage(c, r, x, y, w, color, light, detail = true) {
  // Asymmetric, overlapping angular fronds rather than circular canopies.
  const h = w * 0.34;
  poly(c, color, [
    [x - w * 0.55, y],
    [x - w * 0.43, y - h * 0.6],
    [x - w * 0.18, y - h * 0.5],
    [x - w * 0.12, y - h],
    [x + w * 0.07, y - h * 0.72],
    [x + w * 0.26, y - h * 0.86],
    [x + w * 0.32, y - h * 0.38],
    [x + w * 0.54, y - h * 0.32],
    [x + w * 0.44, y + h * 0.18],
    [x + w * 0.2, y + h * 0.34],
    [x + w * 0.16, y + h * 0.54],
    [x - w * 0.15, y + h * 0.4],
    [x - w * 0.4, y + h * 0.32],
  ]);
  // Broken edge pixels read as individual leaves at the silhouette.
  if (detail)
    for (let i = 0; i < w / 3; i++) {
      const xx = x + (r() - 0.5) * w * 0.9,
        yy = y - h * 0.5 - r() * h * 0.35;
      rect(c, color, xx, yy, 2 + r() * 5, 1 + r() * 3);
      if (r() > 0.55) rect(c, light, xx + 1, yy, 2, 1);
    }
  if (detail)
    for (let i = 0; i < w * 2; i++) {
      const xx = x + (r() - 0.5) * w,
        yy = y + (r() - 0.6) * h;
      if (r() > 0.45) rect(c, light, xx, yy, 1 + r() * 4, 1 + r() * 2);
    }
}
function makeForest(scene, key, z, layer) {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, 400, 1024),
    c = t.context,
    r = seededRandom(key),
    p = palettes[z];
  const trunk = layer === 0 ? p.far : p.mid,
    leaf = layer === 0 ? p.far : p.ink;
  // Trunks traverse the entire tile. Branches cross at different angles.
  for (let i = 0; i < (layer === 0 ? 9 : 5); i++) {
    const x = i * (layer === 0 ? 53 : 108) - 20 + r() * 48,
      w = layer === 0 ? 9 + r() * 12 : 19 + r() * 18;
    const bend = (r() - 0.5) * 70;
    poly(c, trunk, [
      [x - w, 1024],
      [x - w * 0.5, 750],
      [x + bend - w * 0.4, 480],
      [x - w * 0.25, 220],
      [x - 4, 0],
      [x + 8, 0],
      [x + w * 0.4, 250],
      [x + bend + w * 0.6, 480],
      [x + w * 0.8, 750],
      [x + w, 1024],
    ]);
    for (let y = 50; y < 1030; y += 90 + r() * 65) {
      const sign = r() > 0.5 ? 1 : -1,
        ex = x + sign * (65 + r() * 100),
        ey = y - 35 - r() * 65;
      limb(c, trunk, x, y + 25, ex, ey, w * 0.7);
      limb(c, leaf, ex, ey, ex + sign * 24, ey - 36, 3);
      foliage(
        c,
        r,
        ex,
        ey,
        65 + r() * 75,
        leaf,
        layer === 0 ? p.far : p.leaf,
        layer === 1,
      );
      if (layer === 1)
        foliage(
          c,
          r,
          ex - sign * 24,
          ey + 12,
          45 + r() * 42,
          p.leaf,
          p.light,
          true,
        );
    }
    if (layer === 1) {
      for (let j = 0; j < 12; j++) {
        const yy = r() * 1024,
          xx = x + (r() - 0.5) * w;
        limb(c, p.leaf, xx, yy, xx + (r() - 0.5) * 10, yy + 28 + r() * 45, 1);
      }
      // Thin hanging vines, highlighted intermittently.
      const vx = x + w + 15;
      for (let yy = 0; yy < 1024; yy += 3)
        if (yy % 170 < 125)
          rect(c, p.light, vx + Math.sin(yy * 0.035) * 5, yy, 1, 3);
    }
  }
  t.refresh();
}
function makeSpace(scene, key, z, layer) {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, 400, 1024),
    c = t.context,
    r = seededRandom(key),
    p = palettes[z];
  if (z === 2) {
    for (let i = 0; i < 8; i++) {
      const x = r() * 400,
        y = r() * 1024,
        col = layer ? p.mid : p.far;
      rect(c, col, x, y, 8, 190);
      rect(c, col, x - 24, y + 30, 60, 22);
      rect(c, col, x - 65, y + 38, 32, 2);
      rect(c, col, x + 38, y + 38, 32, 2);
      for (let j = 0; j < 4; j++) rect(c, p.sky, x - 61 + j * 7, y + 32, 5, 15);
      for (let j = 0; j < 3; j++) rect(c, p.mist, x + 2, y + 65 + j * 35, 2, 4);
    }
  } else {
    for (let i = 0; i < 26; i++) {
      const x = r() * 400,
        y = r() * 1024,
        w = 8 + r() * 34;
      poly(c, layer ? p.mid : p.far, [
        [x - w, y],
        [x - w * 0.7, y - w * 0.5],
        [x + w * 0.2, y - w * 0.6],
        [x + w * 0.7, y - w * 0.1],
        [x + w * 0.4, y + w * 0.4],
        [x - w * 0.2, y + w * 0.6],
      ]);
      if (z === 4) rect(c, p.light, x - w * 0.3, y - w * 0.45, w * 0.4, 1);
    }
  }
  t.refresh();
}

const voices = [
  [
    "Mara · Cuidadora",
    "Carga el salto. Suelta con una flecha.",
    "Sin flechas saltas en vertical.",
  ],
  [
    "Nilo · Vigía",
    "Dos repisas bajas caben en un salto.",
    "Desde aquí vi caer un sobre rosa.",
  ],
  [
    "Vera · Cartógrafa",
    "Las luces dobles se atraviesan.",
    "En mi mapa, ↓ significa atajo.",
  ],
  [
    "Radio 7",
    "Un pulso calma a los drones.",
    "El guardián necesita tres pulsos.",
  ],
  [
    "Luz · Farera",
    "Dejó encendida la luz de la cocina.",
    "Sigue la bandera del corazón.",
  ],
];
function message(a, s) {
  const [name, hint, extra] = voices[a.zone];
  const quest = s.expedition;
  if (s.level.kind === "training")
    return [name, a.zone === 0 ? hint : s.trainingHint(a.zone)];
  let line = hint;
  if (!a.id && s.level.edges.some((e) => e.from === 0 && e.dir === 0)) {
    line = "Salta sin flechas y alcanza esa estrella.";
  }
  if (a.layout === "umbral" && !a.zone)
    line = quest.shields
      ? "Tu escudo resiste una descarga."
      : "Cinco estrellas cargan un escudo.";
  if (a.layout === "mirador")
    line = quest.journal.has(a.zone)
      ? "L te escribió. Lee su carta en pausa."
      : "Abajo brilla un sobre rosa. Baja con ↓.";
  if (a.layout === "guardián") {
    const guardian = quest.drones.find((d) => d.site.room === a.room);
    line = guardian?.life
      ? "Dejaste atrás al guardián."
      : "El guardián transmite tu señal a L.";
  }
  if (a.visits > 1 && (!a.id || a.layout === "umbral")) line = extra;
  if (a.layout === "guardián" && quest.companion)
    line = "La sonda no se separa de ti.";
  if (!a.id && s.pilot.falls)
    line = quest.journal.size
      ? "¿Una carta para ti? Sécala junto al fuego."
      : quest.companion
        ? "¡Vaya! Ahora traes compañía."
        : "Te guardé un sitio junto al fuego.";
  return [name, line];
}
export class LivingWorld {
  constructor(scene, reduced) {
    this.s = scene;
    this.reduced = reduced;
    this.time = 0;
    this.zone = -1;
    this.layers = [];
    this.backdrop = scene.add
      .image(400, 0, "road0")
      .setScrollFactor(0)
      .setDepth(-25);
    this.signals = scene.add.graphics().setDepth(3);
    this.ambient = scene.add.graphics().setScrollFactor(0).setDepth(-7);
    this.creatures = scene.add.graphics().setDepth(2);
    this.bubble = scene.add
      .text(0, 0, "", {
        fontFamily: "Pixel, monospace",
        fontStyle: "bold",
        fontSize: "13px",
        color: "#f0e9d2",
        stroke: "#111528",
        strokeThickness: 3,
        padding: { x: 10, y: 8 },
        align: "center",
        wordWrap: { width: 305 },
      })
      .setOrigin(0.5, 1)
      .setDepth(8)
      .setVisible(false);
  }
  rebuild() {
    const l = this.s.level;
    this.habitats = [
      {
        id: 0,
        visits: 0,
        x: l.kind === "training" ? 184 : 330,
        y: l.ground,
        zone: 0,
        npc: true,
        camp: true,
      },
    ];
    for (const p of l.platforms) {
      if (
        (p.kind === "hub" &&
          p.id !== l.goal.id &&
          this.s.rules.beacons.includes(l.rooms[p.room].layout)) ||
        (l.kind === "training" &&
          p.id > 0 &&
          p.id % 5 === 0 &&
          p.id !== l.goal.id)
      )
        this.habitats.push({
          id: p.id,
          room: p.room,
          layout: l.rooms?.[p.room].layout,
          visits: 0,
          x: p.x + Math.min(40, p.width * 0.32),
          y: p.y,
          zone: l.kind === "training" ? p.id / 5 : p.zone,
          npc: true,
          camp: p.zone < 2,
        });
      else if (
        p.id > 0 &&
        p.id !== l.goal.id &&
        !this.s.expedition.stars.has(p.id) &&
        !this.s.expedition.letterSites.has(p.id) &&
        !this.s.expedition.drones.some((d) => d.site === p) &&
        (p.id % 4 === 1 || p.id % 11 === 0)
      )
        this.habitats.push({
          x: p.x - p.width * 0.25,
          y: p.y,
          zone: p.zone,
          npc: false,
          species: p.id % 3,
        });
    }
    this.zone = -1;
    this.bubble.setVisible(false);
  }
  sky(zone) {
    this.zone = zone;
    this.layers.forEach((l) => l.destroy());
    this.layers = [];
    const s = this.s,
      g = s.sky,
      h = s.scale.gameSize.height;
    g.clear();

    const w = s.scale.gameSize.width;
    this.backdrop.setTexture("road" + zone);
    const scale = Math.max(w / this.backdrop.width, h / this.backdrop.height);
    // Keep the distant landmark in view even on tall phones.
    const anchor = [0.67, 0.73, 0.27, 0.73, 0.28][zone];
    this.backdrop
      .setScale(scale)
      .setPosition(
        w / 2 + (0.5 - anchor) * (this.backdrop.displayWidth - w),
        h / 2,
      )
      .setTint([0xe6e2e8, 0xe0becf, 0x99adca, 0xc09ec5, 0xc8c8e0][zone]);
    g.setDepth(-22);
    g.fillStyle(0x080e2a, zone === 1 ? 0.24 : 0.12);
    g.fillRect(0, 0, w, h);
    for (let layer = 0; layer < 2; layer++) {
      const key = "landscape-" + zone + "-" + layer;
      if (zone < 2) makeForest(s, key, zone, layer);
      else makeSpace(s, key, zone, layer);
      this.layers.push(
        s.add
          .tileSprite(0, 0, 400, Math.ceil(h / 2) + 2, key)
          .setOrigin(0)
          .setScale(2)
          .setScrollFactor(0)
          .setAlpha(zone === 0 ? (layer ? 0.32 : 0.16) : layer ? 0.12 : 0.07)
          .setDepth(layer ? -12 : -18),
      );
    }
    document.getElementById("stage").classList.add("night");
  }
  update(delta) {
    const s = this.s;
    if (!this.reduced && (s.state === "playing" || s.state === "ready"))
      this.time += Math.min(delta, 100);
    const t = this.time / 1000,
      cam = s.cameras.main.scrollY,
      h = s.scale.gameSize.height,
      z = Math.max(0, s.zone);
    this.layers.forEach((layer, i) => {
      layer.tilePositionY = cam * (i ? 0.2 : 0.075);
      layer.tilePositionX = this.reduced
        ? 0
        : Math.round(Math.sin(t * 0.25 + i) * 1.5);
    });
    const g = this.ambient,
      p = palettes[z];
    g.clear();
    const mod = (n, m) => ((n % m) + m) % m;
    // Leaves drift on a separate plane; fireflies, mist and distant birds move.
    for (let i = 0; i < 26; i++) {
      const x =
          Math.floor(
            mod(i * 137 + t * (z < 2 ? 9 : 2) + Math.sin(t + i) * 8, 800) / 2,
          ) * 2,
        y =
          Math.floor(mod(i * 91 + t * (z < 2 ? 11 : -5) - cam * 0.13, h) / 2) *
          2;
      g.fillStyle(
        z < 2 ? (i % 4 ? p.moss : 0xe4ce83) : 0xb3c4cc,
        i % 4 ? 0.32 : 0.7,
      );
      g.fillRect(x, y, i % 4 ? 4 : 2, 2);
      if (i % 4 === 0) {
        g.fillStyle(0xd8df92, 0.05);
        g.fillRect(x - 4, y - 4, 10, 10);
      }
    }
    if (z < 2)
      for (let i = 0; i < 3; i++) {
        const x = mod(i * 330 + t * 23, 900) - 50,
          y = mod(i * 83 + 70 - cam * 0.04, Math.max(150, h * 0.6));
        g.fillStyle(p.ink, 0.6);
        g.fillRect(x, y, 6, 2);
        g.fillRect(x - 4, y + (Math.floor(t * 4 + i) % 2 ? -2 : 2), 4, 2);
        g.fillRect(x + 6, y - 2, 4, 2);
      }
    const c = this.creatures;
    c.clear();
    let nearby = null;
    for (const a of this.habitats) {
      if (a.y < cam - 100 || a.y > cam + h + 100) continue;
      if (a.npc) {
        this.npc(c, a, t);
        if (a.camp) this.camp(c, a.x - 30, a.y, t);
        if (
          s.pilot.grounded &&
          s.pilot.platformId === a.id &&
          Math.abs(s.pilot.x - a.x) < 98 &&
          !s.pilot.charging
        )
          nearby = a;
      } else this.animal(c, a, t);
    }
    this.drawSignals(t, cam, h);
    if (nearby && s.state === "playing") {
      if (this.previous !== nearby) nearby.visits++;
      const v = message(nearby, s);
      const scale = Math.min(
        1.45,
        Math.max(
          1,
          s.scale.gameSize.width / document.getElementById("game").clientWidth,
        ),
      );
      this.bubble.setText(v[0] + "\n" + v[1]).setScale(scale);
      const margin = this.bubble.displayWidth / 2 + 12;
      this.bubble
        .setPosition(
          Phaser.Math.Clamp(
            nearby.x,
            s.cameras.main.scrollX + margin,
            s.cameras.main.scrollX + s.scale.gameSize.width - margin,
          ),
          nearby.y - 52,
        )
        .setVisible(true);
    } else this.bubble.setVisible(false);
    this.previous = nearby;
  }
  drawSignals(t, cam, h) {
    const s = this.s,
      g = this.signals,
      q = s.expedition;
    g.clear();
    if (s.level.kind !== "campaign") return;
    const rect = (color, x, y, w, h, alpha = 1) => {
      g.fillStyle(color, alpha);
      g.fillRect(Math.round(x), Math.round(y), w, h);
    };
    const visible = (p) => p.y > cam - 10 && p.y < cam + h + 64;
    for (const id of q.stars) {
      const p = s.level.platforms[id];
      if (!visible(p) || q.collected.has(id)) continue;
      const x = p.x,
        y = p.y - 27 + Math.round(3 * Math.sin(t * 3 + id));
      g.fillStyle(0xffb349, 0.18);
      g.fillCircle(x, y, 15);
      rect(0x432848, x - 5, y - 8, 10, 16);
      rect(0xffbb3c, x - 3, y - 9, 6, 18);
      rect(0xffbb3c, x - 9, y - 3, 18, 6);
      rect(0xffdd66, x - 5, y - 5, 10, 10);
      rect(0xfffee0, x - 2, y - 5, 4, 10);
      rect(0xfffee0, x - 5, y - 2, 10, 4);
    }
    for (const [id, zone] of q.letterSites) {
      const p = s.level.platforms[id];
      if (!visible(p) || q.journal.has(zone)) continue;
      const x = p.x,
        y = p.y - 27 + Math.round(3 * Math.sin(t * 3));
      g.fillStyle(0xff5791, 0.18);
      g.fillCircle(x, y, 22);
      rect(0x5e2248, x - 12, y - 8, 24, 18);
      rect(0xfff1db, x - 10, y - 6, 20, 14);
      for (let j = 0; j < 5; j++) {
        rect(0xd06b87, x - 10 + j * 2, y - 6 + j, 2, 2);
        rect(0xd06b87, x + 8 - j * 2, y - 6 + j, 2, 2);
      }
      s.heart(g, x, y - 3, 0xff537e);
      for (let j = 0; j < 4; j++)
        rect(0xffb6d6, x - 18 + j * 11, y - 10 - ((t * 12 + j * 7) % 24), 3, 3);
    }
    for (const { site: p, type, phase, life, spec } of q.drones) {
      if (!visible(p) || !life) continue;
      const big = type === "guardián",
        x = p.x,
        y = p.y - 52 + Math.round(Math.sin(t * 4) * 3);
      const light =
        phase === "warn" || phase === "active"
          ? 0xff494e
          : phase === "rest"
            ? 0x96fcda
            : 0xffb449;
      if (big) {
        rect(0x251935, x - 21, y - 10, 42, 19);
        for (const side of [-1, 1])
          rect(light, x + side * 18 - 2, y - 18, 5, 15);
      }
      rect(0x151830, x - 15, y - 12, 30, 24);
      rect(0x9896bd, x - 13, y - 10, 26, 17);
      rect(0xffebd0, x - 10, y - 10, 20, 4);
      rect(0x231930, x - 11, y - 5, 22, 10);
      rect(light, x - 5, y - 4, 10, 7);
      rect(0xfff6cd, x - 3, y - 3, 4, 4);
      for (const side of [-1, 1]) {
        rect(0x272038, x + side * 17 - 4, y - 5, 8, 12);
        rect(
          light,
          x + side * 17 - 3,
          y + 7,
          6,
          Math.floor(t * 15) % 2 ? 4 : 6,
        );
      }
      for (let j = 0; j < life; j++)
        rect(light, x - life * 4 + j * 8, y - 18, 6, 3);
      if (phase === "warn" || phase === "active") {
        rect(
          light,
          x - spec.reach,
          p.y - 40,
          spec.reach * 2,
          40,
          phase === "active" ? 0.62 : 0.25,
        );
        rect(0xfff0ae, x - 2, y - 38, 4, 10);
        rect(0xfff0ae, x - 2, y - 26, 4, 4);
      }
    }
    if (q.flash > 0) {
      g.lineStyle(3, 0x98fff6, q.flash / 0.28);
      g.strokeCircle(
        q.origin.x,
        q.origin.y,
        q.rules.pulseRadius * (1 - q.flash / 0.28),
      );
    }
    if (q.companion && s.state === "playing") {
      const p = s.pilot,
        side = p.x < 65 ? 1 : p.x > 735 ? -1 : -s.facing;
      const x = p.x + side * 35,
        y = p.y - 38 + Math.sin(t * 3) * 3;
      rect(0x08142c, x - 10, y - 8, 20, 16);
      rect(0xeaf9f5, x - 8, y - 6, 16, 12);
      rect(0x28415f, x - 6, y - 4, 12, 6);
      rect(0x96ffdb, x - 4, y - 2, 8, 2);
      rect(0xe9b547, x - 3, y + 6, 6, 4);
      rect(0xfff5c2, x - 2, y + 10, 4, 2);
    }
    if (q.shields && s.state !== "won") {
      g.lineStyle(2, 0x91faff, 0.7);
      g.strokeCircle(s.pilot.x, s.pilot.y - 22, 29);
    }
  }
  npc(g, a, t) {
    const x = Math.round(a.x),
      y = a.y,
      b = Math.floor(t * 1.5) % 2;
    const r = (col, xx, yy, w, h) => {
      g.fillStyle(col);
      g.fillRect(x + xx, y + yy, w, h);
    };
    const coat = [0xe56554, 0xfcb047, 0x50cec9, 0xaa92fa, 0xff99b4][a.zone];
    const sign = this.s.pilot.x < a.x ? -1 : 1;
    r(0x15251f, -11, -26, 22, 26);
    r(a.zone < 2 ? 0x665b45 : 0x758a8d, -9, -24, 18, 22);
    r(a.zone < 2 ? 0xa5a27a : 0xb3c8c1, -7, -36, 14, 14);
    r(0x233630, -5, -32, 12, 8);
    r(0xe0d49e, 1, -30, 4, 2);
    r(0x394638, -9, -6, 7, 6);
    r(0x394638, 4, -6, 7, 6);
    r(0x87785a, 10, -27, 3, 27);
    r(0xdec38b, 10, -23 - b, 6, 6);
    r(0xe5dfb0, 12, -21 - b, 2, 2);
    r(coat, -9, -22, 18, 11);
    r(0x162741, -4, -22, 6, 18);
    r(coat, -10, -38 + b, 20, 6);
    r(coat, -6, -42 + b, 12, 4);
    r(0xfff1b0, sign * 3, -31, 2, 3);
    r(0xf9cb74, -7, -22, 14, 3);
    if (a.zone === 0 || a.zone === 1) {
      r(coat, -13, -36 + b, 26, 4);
      r(0xffdb92, -8, -46 + b, 4, 6);
      r(0xff9454, 10, -27 - b, 8, 10);
      r(0xfff7a1, 12, -25 - b, 4, 6);
    }
    if (a.zone === 0) {
      const rust = 0xbe4142,
        shade = 0x6a2941,
        sun = 0xff9951;
      for (let i = 0; i < 7; i++) {
        const w = 6 + i * 3;
        r(i > 4 ? shade : rust, -11 + i - w / 2, -47 + i * 2 + b, w, 3);
        r(sun, -11 + i - w / 2, -47 + i * 2 + b, 4, 2);
      }
      r(0xf17941, -19, -36 + b, 34, 3);
      r(0xffd371, -7, -40 + b, 13, 2);
      r(0xffda8f, -3, -30, 2, 3);
      r(0xffda8f, 3, -30, 2, 3);
      r(shade, -11, -12, 20, 10);
      for (let i = 0; i < 5; i++) {
        r(rust, -10 - i, -21 + i * 4, 8, 4);
        r(sun, -10 - i, -21 + i * 4, 2, 4);
        r(shade, 3 + i, -21 + i * 4, 6, 4);
      }
      r(0xffd371, -10, -23, 20, 3);
      r(0xffc465, -2, -19, 3, 3);
      r(0xffe1a5, 12, -27, 4, 6);
    }
    if (a.zone === 1) {
      r(0x6a3854, -11, -31, 22, 5);
      r(0xffc668, -9, -31, 7, 4);
      r(0xffc668, 2, -31, 7, 4);
      r(0x5e3153, sign * 6, -30, 2, 2);
    }
    if (a.zone >= 2) {
      r(0x83bdb2, -7, -18, 6, 4);
      r(0x343d43, -3, -43, 2, 7);
      r(0xd5a37b, -5, -45, 4, 2);
      if (a.zone === 2) {
        r(0xffe4b5, sign * 7 - 5, -18 + b, 12, 10);
        r(0x678592, sign * 7 - 1, -16 + b, 4, 6);
      }
      if (a.zone === 3) {
        r(0x282842, -10, -36, 20, 12);
        for (let i = 0; i < 4; i++)
          r(0x84fffc, -7 + 4 * i, -29 - b * i, 2, 3 + b * i);
        r(0xf68e7d, -11, -44 + b, 4, 4);
      }
      if (a.zone === 4) {
        r(0xffd691, -7, -43, 14, 6);
        r(0xffedbf, 11, -31, 5, 8);
        this.s.heart(g, x, y - 48 - b, 0xff89a7);
      }
    }
  }
  camp(g, x, y, t) {
    for (let i = 4; i >= 1; i--) {
      g.fillStyle(0xff9944, 0.055);
      g.fillCircle(x, y - 12, 10 * i);
    }
    g.fillStyle(0x806347);
    g.fillRect(x - 10, y - 4, 20, 4);
    g.fillRect(x - 7, y - 6, 14, 4);
    const frame = Math.floor(t * 8) % 3;
    g.fillStyle(0xc25e30);
    g.fillRect(x - 6, y - 12, 12, 8);
    g.fillRect(x - 4 + frame * 2, y - 20 - frame * 2, 4, 12);
    g.fillStyle(0xefb64d);
    g.fillRect(x - 4, y - 12, 8, 6);
    g.fillRect(x - 2, y - 16 - frame * 2, 4, 8);
    g.fillStyle(0xf9de8a);
    g.fillRect(x - 2, y - 9, 4, 4);
    for (let i = 0; i < 3; i++) {
      const yy = (t * 12 + i * 12) % 38;
      g.fillStyle(0xe7c98c, 0.23 * (1 - yy / 40));
      g.fillRect(
        x - 2 + Math.floor(Math.sin(yy * 0.3) * 3) * 2,
        y - 24 - yy,
        4,
        4,
      );
    }
  }
  animal(g, a, t) {
    const flutter = Math.floor(t * 5 + a.x) % 2,
      x = Math.round(a.x + 6 * Math.sin(t * 1.6 + a.x)),
      y =
        a.y -
        (a.species &&
        a.zone < 2 &&
        Math.abs(this.s.pilot.x - a.x) < 72 &&
        Math.abs(this.s.pilot.y - a.y) < 55
          ? 18 + flutter * 4
          : 0);
    g.fillStyle(a.zone < 2 ? 0x111f21 : 0x859994);
    if (a.zone < 2) {
      if (a.species === 0) {
        // A tiny fox, ears and a white-tipped tail.
        g.fillStyle(0xa46e42);
        g.fillRect(x - 7, y - 10, 16, 8);
        g.fillRect(x + 5, y - 16, 8, 10);
        g.fillRect(x + 5, y - 20, 2, 6);
        g.fillRect(x + 11, y - 18, 2, 4);
        g.fillRect(x - 14, y - 8, 10, 4);
        g.fillStyle(0xd3c9a5);
        g.fillRect(x - 16, y - 8, 4, 4);
      } else {
        // Bird bobbing its head on a bough.
        g.fillRect(x - 6, y - 10, 14, 8);
        g.fillRect(x + 4, y - 16 + flutter * 2, 8, 8);
        g.fillRect(x - 12, y - 4, 8, 2);
        g.fillStyle(0x67978d);
        g.fillRect(x + 5, y - 15 + flutter * 2, 6, 2);
        g.fillStyle(0xb9a778);
        g.fillRect(x + 12, y - 10 + flutter * 2, 4, 2);
      }
      g.fillStyle(0x101d21);
      g.fillRect(x + 9, y - 12 + flutter * 2, 2, 2);
      g.fillRect(x - 4, y - 2, 2, 2);
      g.fillRect(x + 4, y - 2, 2, 2);
    } else {
      // Small maintenance bots and lunar terrarium sprouts.
      g.fillRect(x - 8, y - 14, 16, 10);
      g.fillRect(x - 6, y - 4, 4, 4);
      g.fillRect(x + 4, y - 4, 4, 4);
      g.fillStyle(flutter ? 0xa4d6b7 : 0x628e88);
      g.fillRect(x - 4, y - 10, 8, 2);
      g.fillStyle(0x466657);
      g.fillRect(x - 1, y - 22, 2, 8);
      g.fillRect(x - 6, y - 23, 6, 2);
      g.fillRect(x + 1, y - 25, 6, 2);
    }
  }
}
