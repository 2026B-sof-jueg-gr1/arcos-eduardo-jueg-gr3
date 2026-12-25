// A room is a pair of walks on five columns. The walks can merge, split,
// cross and share a landing. Only the rhythm is fixed, never the silhouette.
export const RHYTHM = [
  { type: "umbral", steps: 3, rise: -14, width: 12 },
  { type: "travesía", steps: 5, rise: -6, width: 0 },
  { type: "torre", steps: 4, rise: 6, width: -6 },
  { type: "mirador", steps: 3, rise: -16, width: 14 },
  { type: "trenza", steps: 5, rise: 2, width: 0 },
  { type: "guardián", steps: 4, rise: 10, width: -8 },
];
// Keep a calm approach and a final guardian. Between them alternate
// pressure (tower / braid) with exploration (traverse / overlook).
// Draw without replacement so the cadence changes on every skyline.
const sequences = [
  [1, 2, 3, 4],
  [2, 1, 4, 3],
  [4, 1, 2, 3],
  [2, 3, 4, 1],
  [4, 3, 2, 1],
  [1, 4, 3, 2],
];
function nextZone(deck, roll) {
  const order = deck.splice(roll, 1)[0];
  return [RHYTHM[0], ...order.map((i) => RHYTHM[i]), RHYTHM.at(-1)];
}
const walks = new Map();
function paths(start, length) {
  const key = start * 10 + length;
  if (!walks.has(key)) {
    const all = [];
    function visit(path, previous) {
      if (path.length === length + 1) return all.push(path);
      for (const d of [-1, 0, 1]) {
        const x = path.at(-1) + d;
        if (x < 0 || x > 4 || (d === 0 && previous === 0)) continue;
        visit([...path, x], d);
      }
    }
    visit([start], null);
    walks.set(key, all);
  }
  return walks.get(key);
}
function compose(start, beat, pick) {
  const all = paths(start, beat.steps);
  // Shift the center of gravity through a zone. A traverse ends on a
  // distant balcony, a tower folds back on itself, a braid crosses midway.
  const exits = [0, 1, 2, 3, 4].filter((x) => {
    const distance = Math.abs(start - x);
    switch (beat.type) {
      case "umbral":
        return distance <= 1 && x > 0 && x < 4;
      case "travesía":
        return distance >= 2 && distance <= 3;
      case "torre":
        return distance <= 1;
      case "mirador":
        return x > 0 && x < 4 && distance <= 2;
      case "trenza":
        return distance <= 2;
      default:
        return x === 2;
    }
  });
  const exit = pick(exits);
  const candidates = all.filter((p) => p.at(-1) === exit);
  const first = pick(candidates);
  const score = (p) => {
    let value = 0;
    for (let i = 1; i < p.length; i++) {
      const delta = p[i] - first[i];
      if (delta) value += 2;
      if (i === 1 && delta) value += 3;
      if (beat.type === "torre" && p[i] === p[i - 1]) value += 3;
      if (beat.type === "trenza" && delta * (p[i - 1] - first[i - 1]) < 0)
        value += 8;
      if (beat.type === "mirador") value += Math.abs(delta);
    }
    return value;
  };
  const scores = candidates.map(score);
  const best = Math.max(...scores);
  const second = pick(
    candidates.filter((p, i) => p !== first && scores[i] >= best - 1),
  );
  return [first, second].sort((a, b) => a.join("").localeCompare(b.join("")));
}

const materials = [
  ["branch", "shelf", "bough"],
  ["bough", "cliff", "branch"],
  ["ruin", "arch", "panel"],
  ["shard", "cliff", "ruin"],
  ["shard", "shelf", "panel"],
];
export function buildRooms(seed, random, zones) {
  const pick = (a) => a[Math.floor(random() * a.length)];
  const roll = (n) => Math.floor(random() * (2 * n + 1)) - n;
  const floor = {
    id: 0,
    x: 400,
    y: 0,
    column: 2,
    width: 800,
    height: 60,
    shape: "cliff",
    zone: 0,
    kind: "ground",
  };
  const platforms = [floor],
    rooms = [],
    zoneStarts = [],
    links = [];
  const deck = [...sequences];
  let base = 0;
  for (const [zone, rules] of zones.entries()) {
    zoneStarts.push({ zone, y: base });
    // The first zone introduces the probe before the two-hit sentry.
    const order = nextZone(
      deck,
      zone === 0 ? 0 : Math.floor(random() * deck.length),
    );
    for (const beat of order) {
      const entry = platforms.at(-1),
        id = rooms.length;
      const pair = compose(entry.column, beat, pick);
      const layers = [[entry]];
      const routes = { left: [], right: [] };
      // Paired short rises permit a real two-rung leap. The slower route
      // remains available, including when the shortcut has a sentinel.
      const quick = ["travesía", "trenza"].includes(beat.type)
        ? pick([2, 3])
        : -1;
      for (let i = 1; i <= beat.steps; i++) {
        const hub = i === beat.steps;
        const short = quick > 0 && (i === quick || i === quick + 1);
        base -= short ? 80 + roll(3) : pick(rules.rise) + beat.rise + roll(5);
        const columns = new Set(pair.map((path) => path[i]));
        if (i === 2 && ["torre", "mirador", "guardián"].includes(beat.type)) {
          // A lateral pocket with a way back to the main ascent.
          const extra = [0, 1, 2, 3, 4].filter(
            (x) =>
              !columns.has(x) &&
              layers.at(-1).some((p) => Math.abs(p.column - x) <= 1) &&
              pair.some((path) => Math.abs(path[i + 1] - x) <= 1),
          );
          if (extra.length) columns.add(pick(extra));
        }
        const layer = [];
        for (const col of columns) {
          const branch = pair.findIndex((path) => path[i] === col);
          const shape = hub ? "terrace" : pick(materials[zone]);
          const desired = hub
            ? 142 - zone * 6
            : rules.width + beat.width + roll(5) * 2;
          // Keep adjacent silhouettes apart even when both drift inward.
          const adjacent = columns.has(col - 1) || columns.has(col + 1);
          const width = adjacent ? Math.min(desired, 128) : desired;
          const x = Math.min(
            790 - width / 2,
            Math.max(10 + width / 2, 84 + col * 158 + roll(adjacent ? 10 : 14)),
          );
          const p = {
            id: platforms.length,
            x,
            column: col,
            y: base + (hub ? 0 : roll(5)),
            width,
            height: hub
              ? 26
              : ["branch", "panel", "bough"].includes(shape)
                ? 12
                : 20,
            zone,
            shape,
            kind: hub ? "hub" : "ledge",
            room: id,
            oneWay: true,
            route: hub ? null : (["left", "right"][branch] ?? "pocket"),
          };
          platforms.push(p);
          layer.push(p);
          for (const from of layers.at(-1))
            if (Math.abs(from.column - col) <= 1) links.push([from.id, p.id]);
          if (!hub)
            pair.forEach((path, index) => {
              if (path[i] === col) routes[index ? "right" : "left"].push(p.id);
            });
        }
        layers.push(layer);
      }
      rooms.push({
        id,
        zone,
        layout: beat.type,
        entry: entry.id,
        exit: platforms.at(-1).id,
        routes,
        layers: layers.map((row) => row.map((p) => p.id)),
        quick,
      });
    }
  }
  // Stone outcrops interrupt pass-through sequences. Reserve a clear
  // approach below and headroom for the preceding leap, including its arc.
  for (const room of rooms) {
    if (!["torre", "umbral", "mirador", "guardián"].includes(room.layout))
      continue;
    const row = room.layers[2];
    for (const id of row) {
      const p = platforms[id];
      if (room.layers[1].some((i) => platforms[i].column === p.column))
        continue;
      if (p.width > 120 || row.length === 1) continue;
      p.oneWay = false;
      p.shape = "cliff";
    }
  }
  const ground = 480 - base;
  for (const p of [...platforms, ...zoneStarts]) p.y += ground;
  return {
    kind: "campaign",
    revision: 5,
    seed,
    height: ground + 64,
    ground,
    spawn: 400,
    zones,
    platforms,
    rooms,
    zoneStarts,
    goal: platforms.at(-1),
    links,
    routePlans: { left: [], right: [] },
  };
}
