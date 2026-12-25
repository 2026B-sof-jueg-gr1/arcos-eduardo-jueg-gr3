import { seededRandom } from "./model.js";

// The old post road. A 400 × 240 woodcut for the title and a set of
// sky planes for the ascent. All landmarks share the same pixel grid.
export function paintNight(canvas, zone = -1) {
  const c = canvas.getContext("2d");
  canvas.width = 400;
  canvas.height = 240;
  const random = seededRandom("La posta del norte" + zone);
  const roll = (n) => Math.floor(random() * n);
  const box = (col, x, y, w = 1, h = 1) => {
    c.fillStyle = col;
    c.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  };
  function disc(col, x, y, r) {
    for (let j = -r; j <= r; j++) {
      const k = Math.floor(Math.sqrt(r * r - j * j));
      box(col, x - k, y + j, 2 * k + 1);
    }
  }
  function slope(col, x, y, u, v, wide = 1) {
    const length = Math.max(Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= length; i++)
      box(
        col,
        x + ((u - x) * i) / length,
        y + ((v - y) * i) / length,
        wide,
        wide,
      );
  }
  const night = [
    "#0e1026",
    "#141834",
    "#1a2246",
    "#222f57",
    "#32416b",
    "#465683",
    "#6b6b92",
    "#ac798a",
    "#eca071",
    "#ffd98c",
  ];
  const wood = [
    "#101827",
    "#112238",
    "#153048",
    "#1b4054",
    "#215564",
    "#326b6b",
    "#558477",
    "#83a47c",
    "#c2bb81",
    "#f2cf83",
  ];
  const dusk = [
    "#211835",
    "#352048",
    "#55294f",
    "#7f364c",
    "#b2504b",
    "#d9734b",
    "#f69659",
    "#ffbc74",
    "#ffdd8a",
    "#fff3bb",
  ];
  const twilight = [
    "#120e24",
    "#1c1030",
    "#2a1435",
    "#38193e",
    "#572449",
    "#723350",
    "#8a4159",
    "#a0515a",
    "#ac585e",
    "#b36260",
  ];
  const sky =
    zone === 0
      ? wood
      : zone === 1
        ? dusk
        : zone === 3
          ? twilight
          : zone >= 2
            ? night
                .slice(0, 6)
                .concat(["#575887", "#565a83", "#504f7e", "#45456e"])
            : night;
  const ink = "#0c1021",
    dark = "#16182c",
    blue = "#2c3051",
    gold = "#ffca69",
    cream = "#ffedaa";
  const bands = [0, 34, 64, 88, 108, 126, 142, 156, 166, 173, 240];
  for (let i = 0; i < 10; i++) {
    box(sky[i], 0, bands[i], 400, bands[i + 1] - bands[i]);
    if (!i) continue;
    for (let x = 0; x < 400; x += 2) {
      if (roll(3)) box(sky[i], x, bands[i] - 1);
      if (!roll(4)) box(sky[i - 1], x + 1, bands[i]);
    }
  }
  for (let i = 0; i < 170; i++) {
    const x = roll(400),
      y = roll(132);
    box(i % 8 ? sky[4 + roll(3)] : cream, x, y);
    if (i % 19 === 0) {
      box("#e2aea1", x - 1, y, 3);
      box("#e2aea1", x, y - 1, 1, 3);
      box(cream, x, y);
    }
  }
  function moon(x, y, r) {
    disc(sky[3], x, y, r + 7);
    disc(sky[4], x, y, r + 3);
    disc("#e7a979", x, y, r);
    disc("#ffdd8a", x, y - 1, r - 1);
    disc("#fff0ac", x + 1, y - 2, r - 3);
    for (let i = 0; i < r; i++) {
      const dx = roll(2 * r) - r,
        dy = roll(2 * r) - r;
      const k = 1 + roll(Math.floor(r / 7));
      if (Math.hypot(dx, dy) + k > r - 4 || dx + dy < 0) continue;
      disc("#f3c77e", x + dx, y + dy, k);
      box("#ffdf90", x + dx - k, y + dy + k, 2 * k);
      box("#ffdf90", x + dx - k + 1, y + dy - k, 2 * k);
    }
  }
  if (zone < 2)
    moon(
      zone === 0 ? 268 : zone === 1 ? 293 : 279,
      zone < 0 ? 59 : 64,
      zone < 0 ? 39 : 24,
    );
  else {
    // An ocean curving away under the old signal station. The same
    // coastlines are visible from the porch on the far side of the climb.
    function earth(x, y, r) {
      disc("#284074", x, y, r + 5);
      disc("#5594bf", x, y, r + 2);
      disc("#9be5db", x, y, r);
      for (let j = 2 - r; j < r; j++) {
        const w = Math.floor(Math.sqrt((r - 2) ** 2 - j * j));
        const latitude = j / r;
        for (let i = -w; i <= w; i++) {
          const u = i / r,
            v = latitude;
          const n =
            Math.sin(u * 13 + v * 6) +
            Math.cos(14 * v - u * 4) +
            0.6 * Math.sin(21 * u + 32 * v) +
            0.25 * Math.sin(61 * u - 28 * v);
          const shade = u + v > 0.48;
          const sea = shade ? "#1f386d" : v < -0.8 ? "#4992c0" : "#3566a8";
          const land = shade ? "#23607b" : n > 1.65 ? "#8fc699" : "#4aaa9e";
          const mist = Math.sin(
            37 * v - 6 * u + Math.sin(u * 9 + v * 4) * 1.4 + 5 * u * u,
          );
          const cloud = mist > 0.88 && n > -0.52;
          box(
            cloud ? (shade ? "#5379a2" : "#b1dedb") : n > 1 ? land : sea,
            x + i,
            y + j,
          );
        }
      }
    }
    if (zone === 2) {
      earth(176, 424, 296);
      // A derelict relay with folded brass wings and a single red beacon.
      const x = 104,
        y = 74;
      for (const side of [-1, 1]) {
        box("#a27c67", x + side * 25 - 21, y, 43, 2);
        for (let i = 0; i < 5; i++) {
          const left = x + side * (18 + i * 8) - 4;
          box("#514662", left, y - 11, 8, 26);
          for (let j = 0; j < 4; j++) {
            box("#232d54", left, y - 10 + j * 6, 7, 5);
            box("#476699", left, y - 10 + j * 6, 7);
          }
        }
      }
      box("#947984", x - 1, y - 28, 2, 53);
      disc("#ff6350", x, y - 29, 1);
      disc("#5b5276", x, y, 14);
      disc("#171c39", x, y, 11);
      box("#96809d", x - 5, y - 19, 11, 40);
      box("#403556", x, y - 18, 7, 40);
      for (const j of [-16, -7, 6, 15]) {
        box("#211d39", x - 7, y + j, 15, 4);
        box("#ad8383", x - 7, y + j, 10);
        box(gold, x - 3, y + j + 2, 2);
      }
      for (let i = 0; i < 14; i++)
        box(
          "#625175",
          x - 18 + roll(35),
          y + 32 + roll(23),
          1 + roll(3),
          1 + roll(3),
        );
    } else if (zone === 3) {
      const x = 285,
        y = 78,
        r = 40;
      function rings(front) {
        for (let i = 0; i < 700; i++) {
          const a = (i * Math.PI) / 700 + (front ? 0 : Math.PI);
          for (let k = 62; k < 81; k++) {
            if (k === 71 || k === 72) continue;
            const dx = Math.cos(a) * k;
            box(
              k < 66 ? "#b36677" : k < 76 ? "#ffb878" : "#ec7e67",
              x + dx,
              y + Math.sin(a) * k * 0.22 - dx * 0.32,
            );
          }
        }
      }
      rings(false);
      disc("#f7af6e", x, y, r);
      for (let j = -r + 1; j < r; j++) {
        const w = Math.floor(Math.sqrt(r * r - j * j));
        for (let i = -w; i <= w; i++) {
          const band = Math.sin((j + i * 0.32 + i * i * 0.004) * 0.52);
          const light = 1 - Math.hypot(i + 16, j + 19) / 57 + band * 0.11;
          box(
            ["#65305c", "#953e58", "#c5595a", "#e78161", "#f8b77b"][
              Math.max(0, Math.min(4, Math.floor(light * 5)))
            ],
            x + i,
            y + j,
          );
        }
      }
      rings(true);
      // Split rocks, purple in shadow, with warm facets towards the rings.
      for (let i = 0; i < 29; i++) {
        const cx = roll(440) - 20,
          cy = 151 + roll(125) - cx * 0.09;
        const size = i % 3 ? 2 + roll(6) : 12 + roll(14);
        const lean = (roll(8) - 4) * 0.09;
        const fault = 0.3 + roll(6) * 0.1;
        for (let k = -size; k <= size; k++) {
          const u = k / size,
            t = cy + k * lean;
          const a = Math.min(1.1 + u, 0.62 + 0.25 * u, 1.45 - u * 1.35);
          const b = Math.min(1.66 + u * 1.5, 0.68 - 0.25 * u, 1.05 - u);
          const top = Math.floor(t - size * a),
            bottom = Math.ceil(t + size * b);
          const seam = Math.floor(
            t - size * (a * 0.48 - Math.abs(u - 0.18) * 0.28),
          );
          box("#19112c", cx + k, top, 1, bottom - top);
          if (u < fault)
            box(
              "#332049",
              cx + k,
              top,
              1,
              Math.min(bottom, seam + Math.floor((fault - u) * size * 0.27)) -
                top,
            );
          if (u > -0.6) box("#673152", cx + k, top, 1, Math.max(1, seam - top));
          if (u > fault)
            box(
              "#47224a",
              cx + k,
              top,
              1,
              Math.max(1, Math.floor((bottom - top) * 0.7)),
            );
          if (u > -0.25) box("#af5761", cx + k, top, 1, 1 + roll(2));
        }
      }
    } else {
      earth(110, 65, 29);
      hills(155, 16, "#686590");
      hills(161, 16, "#393d69");
      hills(185, 10, "#70698a");
      hills(191, 10, "#252743");
      // The last post office. Its lit window answers the lantern at camp.
      const x = 306,
        y = 169;
      box("#1d2039", x - 2, y - 52, 2, 52);
      box("#cd5158", x, y - 51, 17, 6);
      box("#8e3655", x + 14, y - 49, 8, 6);
      box("#1b203d", x - 17, y - 21, 35, 30);
      roof(x, y - 19, 20, 19, "#332e52", "#bb8292");
      for (const k of [-10, 0, 10]) {
        box("#ab5755", x + k - 3, y - 14, 7, 12);
        box(gold, x + k - 2, y - 13, 5, 9);
        box("#83475a", x + k, y - 13, 1, 10);
      }
      hills(183, 8, "#141a32");
      for (let i = 0; i < 65; i++) {
        const a = roll(400),
          b = 195 + roll(46),
          w = roll(20);
        box("#303356", a, b, w);
        box("#0d1128", a + 3, b + 1, w, 2);
      }
    }
    return;
  }

  function cloud(x, y, w, col, rim) {
    for (let i = 0; i < w; i++) {
      const n = i / w;
      const h = Math.max(
        1,
        Math.floor(
          Math.sin(Math.PI * n) *
            (5 +
              Math.sin(i * 0.17) * 2 +
              Math.sin(i * 0.08) +
              Math.sin(i * 0.32)),
        ),
      );
      box(col, x + i, y - h, 1, h);
      if (!roll(3)) box(rim, x + i, y - h);
    }
    box(col, x - 8, y, w + 22);
    box(col, x + w * 0.6, y + 3, w * 0.6);
    box(rim, x + w * 0.9, y + 2, w * 0.3);
  }
  for (const [x, y, w, i] of [
    [-40, 50, 80, 2],
    [337, 43, 86, 2],
    [210, 91, 75, 4],
    [314, 102, 82, 4],
    [5, 123, 75, 5],
    [95, 147, 121, 6],
    [182, 154, 82, 7],
    [-30, 174, 104, 8],
    [299, 154, 122, 7],
  ]) {
    cloud(x, y, w, sky[i], sky[i + 1]);
  }
  function hills(y, amp, col) {
    let noise = 0;
    for (let i = 0; i < 400; i++) {
      noise = 0.92 * noise + (roll(3) - 1) * 0.9;
      const h =
        y +
        Math.sin(i * 0.038 + y) * amp +
        Math.sin(i * 0.1) * amp * 0.28 +
        noise;
      box(col, i, h, 1, 242 - h);
    }
  }
  function fir(x, y, h, p, edge) {
    box(p, x - 1, y - h, 2, h);
    for (let j = 3; j < h - 3; j++) {
      const w = Math.floor(j * 0.16 * (1 - (j % 7) * 0.054)) + roll(2);
      box(p, x - w, y - h + j, 2 * w + 1);
      if (j % 5 === 2) {
        box(p, x - w - 1, y - h + j + 1, w * 2 + 3);
        box(edge, x - w, y - h + j, 2);
      }
    }
  }
  function roof(x, y, w, h, color, rim) {
    for (let j = 0; j < h; j++) {
      const d = Math.ceil(w * Math.pow(j / h, 1.4));
      box(color, x - d, y - h + j, 2 * d + 1);
      box(rim, x + d, y - h + j);
    }
    box(color, x - w - 2, y, w * 2 + 5, 2);
  }
  function tower(x, y, width, h, col, light) {
    box(col, x - width, y - h, width * 2 + 1, h);
    box(col, x - width - 2, y - h, width * 2 + 5, 4);
    roof(x, y - h, width + 2, Math.round(width * 2.6), col, light);
    box(col, x, y - h - width * 3 - 6, 1, 12);
    box("#c65d50", x + 1, y - h - width * 3 - 5, 8, 3);
    for (let j = 6; j < h - 4; j += 8) {
      box(gold, x - 3, y - h + j, 1, 3);
      if (roll(2)) box("#ec8956", x + 1, y - h + j, 2, 3);
    }
  }
  hills(165, 10, sky[5]);
  for (let i = 0; i < 40; i++) {
    const x = roll(400),
      y = 160 + roll(14) + Math.round(Math.sin(x * 0.07) * 8);
    box(sky[4], x, y, 7, 28);
    roof(x + 3, y, 4, 6, sky[4], sky[5]);
  }
  tower(205, 192, 6, 44, sky[4], sky[6]);
  tower(221, 190, 4, 26, sky[4], sky[6]);
  hills(184, 7, sky[3]);
  for (let i = 0; i < 85; i++)
    fir(roll(400), 201 + roll(8), 14 + roll(30), sky[3], sky[4]);
  for (let i = 0; i < 46; i++) {
    const x = 48 + roll(245),
      y = 184 + roll(24);
    box(sky[2], x, y, 11, 30);
    roof(x + 5, y, 6, 6 + roll(6), sky[2], sky[4]);
    box(roll(2) ? gold : "#dc7952", x + 2, y + 3, 2, 2);
    box("#fd9759", x + 6, y + 3, 1, 2);
  }
  // Long arcade with light between the piers.
  for (let x = 34; x < 360; x += 27) {
    box(sky[1], x, 208, 28, 4);
    box(sky[1], x, 211, 5, 40);
    for (let j = 0; j < 8; j++) {
      const h = 8 - Math.floor(Math.sqrt(64 - (j - 8) ** 2));
      box(sky[1], x + 5 + j, 212, 1, h);
      box(sky[1], x + 26 - j, 212, 1, h);
    }
    box(sky[4], x, 207, 28);
  }
  hills(232, 9, sky[1]);
  for (let i = 0; i < 20; i++) fir(roll(110), 251, 22 + roll(77), ink, dark);
  if (zone >= 0) {
    tower(56, 199, 10, 78, sky[2], sky[4]);
    tower(77, 197, 6, 57, sky[2], sky[4]);
    for (let i = 0; i < 26; i++)
      fir(
        roll(2) ? roll(61) : 340 + roll(60),
        254,
        64 + roll(130),
        sky[1],
        sky[2],
      );
    return;
  }
  for (let i = 0; i < 17; i++)
    fir(340 + roll(60), 242, 50 + roll(116), ink, dark);
  // Broken stone tower, with old drain holes, a ledge and clusters of ivy.
  const cliff = 256;
  box(ink, cliff + 8, 160, 160, 100);
  for (let j = 0; j < 11; j++) {
    const left = cliff + Math.min(9, j) * 2 + roll(4);
    for (let x = left; x < 400;) {
      const w = 9 + roll(15),
        y = 162 + j * 8;
      box(ink, x, y, w, 8);
      box(j < 3 ? blue : dark, x, y, w - 1, 6);
      box(j < 3 ? "#56506a" : blue, x, y, 5 + roll(w - 5));
      if (!roll(3)) box(ink, x + 2, y + 4, w - 6, 3);
      x += w;
    }
  }
  for (let i = 0; i < 14; i++) {
    const x = cliff + roll(144),
      h = 6 + roll(35);
    box("#142932", x, 160, 2, h);
    for (let y = 0; y < h; y += 3)
      box(y < 6 ? "#708651" : "#274442", x - 2 + roll(4), 160 + y, 3, 3);
  }
  for (let x = cliff; x < 400; x += 2) {
    const h = roll(6);
    box("#26403a", x, 158, 3, 5 + roll(3));
    box("#517246", x, 157 - h, 2, h + 5);
    box("#c0b351", x, 157, 2, 2);
    if (!roll(6)) box(gold, x, 157 - h, 2, 2);
  }
  // The traveller is seen from behind. A patched pack, a rolled blanket,
  // and the long vermilion scarf recur in the game below.
  const x = 296,
    y = 157;
  function stamp(lines, palette, ox, oy) {
    lines.forEach((row, j) =>
      [...row].forEach((k, i) => {
        if (palette[k]) box(palette[k], ox + i * 2, oy + j * 2, 2, 2);
      }),
    );
  }
  stamp(
    [
      "     swwwwwws   ",
      "    wlllllllws  ",
      "   wlwwwwwwwwss ",
      "  wlwwwwwwwwssb ",
      "  wwwwwwwwwsssb ",
      "  bbbwwwwwssbbb ",
      "  cbbswwwssbbdb ",
      "  tbbswsssbdddb ",
      "  tbbssssbbddb  ",
      "   bbbsbbdddb   ",
      "    rrrrrrrrr   ",
      "   orooooorrrr  ",
      "  wwbbbdddbbss  ",
      "  wwadggaadbsbs ",
      " wsbggggggabbbs ",
      " wsbgaaaaagdssb ",
      " sbbgadddagdsbb ",
      " bdbgadddagbdbb ",
      "   bgagggagdb   ",
      "   bdddddddbb   ",
      "   wsbb  ssbb   ",
      "   ssbb  sbbb   ",
      "  bdddb  bdddb  ",
      "  ddddb  ddddb  ",
    ],
    {
      l: cream,
      w: "#e2c592",
      s: "#a58177",
      b: "#574459",
      d: "#231e34",
      c: "#bcebd1",
      t: "#599697",
      r: "#bd363a",
      o: "#f76a40",
      g: "#92513c",
      a: "#d78850",
    },
    x - 14,
    y - 48,
  );
  for (let i = 0; i < 55; i++) {
    const yy = 130 - Math.floor(Math.sin(i * 0.14) * 3 + i * 0.19);
    const h = 5 + Math.floor(Math.sin(i * 0.15) * 1.6);
    box("#982037", x + 10 + i, yy, 1, h);
    box("#da3e36", x + 10 + i, yy, 1, h - 2);
    box("#ff8950", x + 10 + i, yy);
  }
  for (let i = 0; i < 27; i++)
    box(roll(2) ? gold : "#e87a4c", 243 + roll(150), 132 + roll(48));
}
