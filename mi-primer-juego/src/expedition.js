// Gameplay runs at fixed physics ticks, independently of Phaser or wall time.
export class Expedition {
  constructor(level, rules, journal = [], saved = {}) {
    this.rules = rules;
    this.level = level;
    this.letterSites = new Map();
    this.stars = new Set();
    this.drones = [];
    this.journal = new Set(
      journal.filter(
        (i) => Number.isInteger(i) && i >= 0 && i < rules.letters.length,
      ),
    );
    this.collected = new Set(saved.collected);
    this.shields = saved.shields ?? 0;
    this.dust = saved.dust ?? 0;
    this.cooldown = Number.isFinite(saved.cooldown) ? saved.cooldown : 0;
    this.flash = 0;
    this.event = null;
    for (const room of level.rooms ?? []) {
      const { zone, layout, routes, layers } = room;
      const index = room.id % 2 ? "left" : "right";
      const pocket = layers[2].find(
        (i) => level.platforms[i].route === "pocket",
      );
      if (layout === "mirador") {
        this.letterSites.set(pocket ?? routes[index][1], zone);
      }
      if (layout === "umbral" && zone === 0) {
        for (const id of layers[1]) this.stars.add(id);
      } else if (layout !== "mirador") this.stars.add(routes[index][0]);
      if (!["torre", "trenza", "guardián"].includes(layout)) continue;
      const type =
        layout === "torre"
          ? "sonda"
          : layout === "trenza"
            ? "vigía"
            : "guardián";
      const site = level.platforms[routes[index].at(-1)];
      const spec = rules.drones[type];
      const prior = saved.drones?.find((d) => d.id === site.id);
      this.drones.push({
        site,
        type,
        spec,
        life: prior?.life ?? spec.hits,
        phase: prior?.phase ?? "idle",
        time: prior?.time ?? 0,
      });
    }
  }
  get companion() {
    return this.drones.some((d) => d.type === "guardián" && !d.life);
  }
  snapshot() {
    return {
      cooldown: this.cooldown,
      collected: [...this.collected],
      shields: this.shields,
      dust: this.dust,
      drones: this.drones.map(({ site, life, phase, time }) => ({
        id: site.id,
        life,
        phase,
        time,
      })),
    };
  }
  reward(amount) {
    this.dust += amount;
    if (this.dust >= this.rules.upgradeCost && !this.shields) {
      this.shields = 1;
      this.dust -= this.rules.upgradeCost;
      this.event = "Escudo listo · Absorbe una descarga";
    }
  }
  tick(p, dt, pulse) {
    this.event = null;
    this.cooldown = Math.max(0, this.cooldown - dt);
    this.flash = Math.max(0, this.flash - dt);
    const id = p.grounded ? p.platformId : null;
    if (this.stars.has(id) && !this.collected.has(id)) {
      this.collected.add(id);
      this.event =
        this.collected.size === 1
          ? "Primera estrella · Reúne cinco para cargar el escudo"
          : "Estrella +1";
      this.reward(1);
    }
    const letter = this.letterSites.get(id);
    if (letter !== undefined && !this.journal.has(letter)) {
      this.journal.add(letter);
      this.reward(2);
      this.event = "✉  «" + this.rules.letters[letter] + "» — L";
    }
    const fire = pulse && this.cooldown === 0;
    if (fire) {
      this.flash = 0.28;
      this.cooldown = this.rules.pulseCooldown;
      this.origin = { x: p.x, y: p.y - 22 };
    }
    for (const d of this.drones) {
      if (!d.life) continue;
      const { site, spec } = d;
      const dist = Math.hypot(site.x - p.x, site.y - p.y);
      if (fire && dist <= this.rules.pulseRadius && d.phase !== "active") {
        d.life--;
        if (!d.life) {
          this.event =
            d.type === "guardián"
              ? "Guardián en calma · +3 estrellas"
              : "Señal reparada · +1 estrella";
          this.reward(spec.hits === 3 ? 3 : 1);
          if (d.type === "guardián")
            this.event = "Sonda reparada · Te acompañará hasta la Luna";
          continue;
        }
        d.phase = "rest";
        d.time = 0;
      }
      // A drone can never redirect a committed jump. Leave the pad or
      // counter before the scan completes. The pulse also works from a nearby ledge.
      if (id !== site.id) {
        d.phase = "idle";
        d.time = 0;
        continue;
      }
      d.time += dt;
      const speed = d.type === "guardián" && d.life === 1 ? 1.45 : 1;
      const limit = d.phase === "idle" ? spec.delay / speed : spec[d.phase];
      if (d.time < limit) continue;
      d.time = 0;
      d.phase = { idle: "warn", warn: "active", active: "rest", rest: "warn" }[
        d.phase
      ];
      if (d.phase === "active" && dist <= spec.reach) {
        if (this.shields) {
          this.shields--;
          this.event = "El escudo absorbió la descarga";
          this.reward(0);
        } else {
          p.drop();
          this.event = "Pulso al ver el aviso rojo o salta para esquivarlo";
        }
      }
    }
    return this.event;
  }
}
