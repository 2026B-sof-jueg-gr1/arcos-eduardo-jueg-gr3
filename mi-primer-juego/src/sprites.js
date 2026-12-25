// Native 16 × 24 art, drawn one pixel at a time. No filtering, trims or
// pose-dependent bounds: bottom row 23 is the boots in every animation.
export const SPRITE_SIZE = { width: 16, height: 24, scale: 2 };
export const STATES = [
  "idle",
  "walk1",
  "walk2",
  "charge",
  "jump",
  "fall",
  "land",
  "wave",
];
const C = {
  ink: "#10182b",
  dark: "#26344d",
  shade: "#637b91",
  white: "#fff4db",
  light: "#fff0cb",
  teal: "#49e8ef",
  glass: "#09659c",
  pink: "#ff6977",
  rust: "#a85c65",
  skin: "#dda57c",
  hair: "#594752",
  orange: "#e8aa68",
  blue: "#729bb5",
};
export function spritePixels(role, state) {
  const pixels = Array.from({ length: 24 }, () => Array(16).fill(null));
  const r = (color, x, y, w, h) => {
    for (let yy = Math.max(0, y); yy < Math.min(24, y + h); yy++)
      for (let xx = Math.max(0, x); xx < Math.min(16, x + w); xx++)
        pixels[yy][xx] = C[color];
  };
  const crouch = state === "charge" || state === "land",
    dy = crouch ? 4 : 0,
    training = role === "cadet",
    lover = role === "beloved";
  // Keep the soles centred through every pose and when mirrored. Animate
  // the knees and the upper parts of the boots above the contact line.
  const step = state === "walk1" ? -1 : state === "walk2" ? 1 : 0;
  for (const side of [-1, 1]) {
    const x = side === -1 ? 3 : 9;
    const lift = side === step ? 1 : 0;
    r("ink", x - side + step, 18, 3, 4 - lift);
    r(
      training ? "blue" : side === -1 ? "shade" : "white",
      x + 1 + step,
      18,
      2,
      4 - lift,
    );
    r("ink", x, 21 - lift, 4, 2 + lift);
    r("shade", x, 23, 4, 1);
  }
  if (!training) {
    r("ink", 1, 11 + dy, 4, 8 - dy);
    r("shade", 2, 12 + dy, 2, 5 - dy);
    r("pink", 2, 12 + dy, 2, 1);
  }
  r("ink", 4, 12 + dy, 9, 8 - dy);
  r(training ? "orange" : lover ? "pink" : "white", 5, 12 + dy, 7, 7 - dy);
  r(training ? "rust" : "shade", 5, 18, 7, 2);
  r(training ? "blue" : "teal", 6, 14 + dy, 5, 2);
  r("light", 7, 15 + dy, 1, 1);
  r("rust", 10, 15 + dy, 1, 1);
  if (training) {
    r("ink", 4, 4 + dy, 9, 8);
    r("hair", 5, 5 + dy, 7, 4);
    r("blue", 4, 4 + dy, 8, 3);
    r("teal", 3, 6 + dy, 11, 1);
    r("skin", 6, 8 + dy, 7, 4);
    r("ink", 11, 8 + dy, 1, 1);
    r("hair", 5, 8 + dy, 2, 3);
    r("orange", 6, 12 + dy, 5, 1);
  } else {
    // Stepped helmet with a curved visor and a reflected pin of light.
    const suit = lover ? "pink" : "white";
    r("ink", 4, 1 + dy, 9, 13);
    r("ink", 2, 3 + dy, 13, 9);
    r("ink", 1, 5 + dy, 15, 5);
    r("shade", 3, 4 + dy, 11, 7);
    r("shade", 4, 9 + dy, 9, 4);
    r(suit, 4, 3 + dy, 9, 9);
    r(suit, 5, 2 + dy, 7, 2);
    r(suit, 3, 5 + dy, 11, 4);
    r("light", 5, 3 + dy, 5, 1);
    r("dark", 6, 4 + dy, 8, 7);
    r("ink", 5, 5 + dy, 10, 5);
    r("glass", 6, 5 + dy, 8, 4);
    r(lover ? "orange" : "teal", 7, 5 + dy, 7, 2);
    r(lover ? "orange" : "teal", 6, 6 + dy, 3, 2);
    r("white", 7, 5 + dy, 2, 2);
    r("light", 10, 5 + dy, 1, 1);
    r("blue", 2, 6 + dy, 2, 4);
    r("orange", 2, 7 + dy, 1, 2);
    r("rust", 3, 13 + dy, 10, 2);
    r("pink", 3, 13 + dy, 10, 1);
    const tail = ["walk1", "jump", "fall"].includes(state) ? -2 : 1;
    r("rust", 0, 13 + dy + tail, 4, 2);
    r("pink", 0, 13 + dy + tail, 3, 1);
  }
  const raised = state === "fall" || state === "wave",
    arm = raised ? 10 : state === "jump" ? 12 : 15 + Math.floor(dy / 2);
  r("ink", 12, arm, 3, 6);
  r(training ? "orange" : lover ? "pink" : "white", 12, arm, 2, 4);
  r(training ? "skin" : "light", 12, arm + 4, 2, 2);
  if (raised) {
    r("ink", 1, 10, 3, 4);
    r(training ? "skin" : "white", 1, 9, 2, 3);
  }
  return pixels;
}
function draw(ctx, pixels, ox = 0, oy = 0) {
  for (let y = 0; y < pixels.length; y++)
    for (let x = 0; x < pixels[y].length; x++)
      if (pixels[y][x]) {
        ctx.fillStyle = pixels[y][x];
        ctx.fillRect(ox + x, oy + y, 1, 1);
      }
}
export function makeSprites(scene) {
  const atlas = scene.textures.createCanvas("retro-atlas", 16 * 8, 24 * 3),
    ac = atlas.context;
  ["cadet", "astronaut", "beloved"].forEach((role, row) =>
    STATES.forEach((state, col) => {
      const pixels = spritePixels(role, state),
        texture = scene.textures.createCanvas(`pixel-${role}-${state}`, 16, 24);
      draw(texture.context, pixels);
      texture.refresh();
      draw(ac, pixels, col * 16, row * 24);
    }),
  );
  atlas.refresh();
  const reunion = scene.textures.createCanvas("pixel-reunion", 32, 24);
  draw(reunion.context, spritePixels("astronaut", "idle"), 0, 0);
  // Mirror the beloved to face the astronaut, preserving the same foot row.
  draw(
    reunion.context,
    spritePixels("beloved", "idle").map((row) => [...row].reverse()),
    16,
    0,
  );
  reunion.refresh();
}
export function showSprite(sprite, frame, role = "astronaut") {
  if (frame === "beloved") {
    role = "beloved";
    frame = "idle";
  }
  sprite
    .setTexture(
      frame === "reunion" ? "pixel-reunion" : `pixel-${role}-${frame}`,
    )
    .setScale(SPRITE_SIZE.scale);
}
