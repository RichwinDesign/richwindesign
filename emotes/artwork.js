const ink = "#21162f";
const cream = "#fff4fb";
const artworkSize = 256;

export const templates = [
  { id: "cat", name: "Katze", main: "#C9A6FF", accent: "#FF9EBB", draw: drawCat,
    face: { eyeY: 136, spread: 37, mouthY: 167, top: 65 }, eyes: "open", mouth: "cat", effect: "sparkles" },
  { id: "fox", name: "Fuchs", main: "#FF9864", accent: "#FFF0CE", draw: drawFox,
    face: { eyeY: 133, spread: 42, mouthY: 184, top: 69 }, eyes: "laugh", mouth: "smile" },
  { id: "ghost", name: "Geist", main: "#CDE9FF", accent: "#B799F2", draw: drawGhost,
    face: { eyeY: 124, spread: 27, mouthY: 155, top: 51 }, eyes: "open", mouth: "wow", effect: "sparkles" },
  { id: "dragon", name: "Drache", main: "#72E5CD", accent: "#FFC078", draw: drawDragon,
    face: { eyeY: 133, spread: 42, mouthY: 186, top: 67 }, eyes: "open", mouth: "smile", effect: "sparkles" },
  { id: "portal", name: "Portal", main: "#AE86FF", accent: "#8CFAF2", draw: drawPortal,
    face: { eyeY: 124, spread: 28, mouthY: 157, top: 49, scale: .85 }, effect: "sparkles" },
  { id: "mushroom", name: "Pilz", main: "#F982AF", accent: "#FFF2C8", draw: drawMushroom,
    face: { eyeY: 183, spread: 21, mouthY: 201, top: 48, scale: .6 }, eyes: "open", mouth: "smile", effect: "sparkles" },
  { id: "heart", name: "Herz", main: "#FF88A5", accent: "#FFD4E3", draw: drawHeart,
    face: { eyeY: 118, spread: 29, mouthY: 149, top: 55 }, eyes: "open", mouth: "smile", effect: "sparkles" },
  { id: "star", name: "Stern", main: "#FFD471", accent: "#FFF0AD", draw: drawStar,
    face: { eyeY: 124, spread: 29, mouthY: 152, top: 51 }, eyes: "open", mouth: "smile", effect: "sparkles" },
  { id: "text", name: "Schrift", main: "#BFA0FF", accent: "#F5DCF9", text: "GG" },
];

export const layerOptions = {
  eyes: [
    ["none", "Ohne"], ["open", "Offen"], ["laugh", "Lachend"],
    ["love", "Verliebt"], ["wide", "Überrascht"], ["wink", "Zwinkernd"],
  ],
  mouth: [
    ["none", "Ohne"], ["smile", "Lächeln"], ["wow", "Staunen"],
    ["grin", "Grinsen"], ["cat", "Katzenmund"], ["tongue", "Zunge"],
  ],
  accessory: [
    ["none", "Ohne"], ["crown", "Krone"], ["glasses", "Brille"],
    ["bow", "Schleife"], ["flower", "Blume"], ["headphones", "Kopfhörer"],
  ],
  effect: [
    ["none", "Ohne"], ["sparkles", "Funkeln"], ["hearts", "Herzen"],
    ["bolts", "Blitze"], ["confetti", "Konfetti"], ["sweat", "Tropfen"],
  ],
};

export function presetDesign(template) {
  return {
    main: template.main,
    accent: template.accent,
    text: template.text || "",
    eyes: template.eyes || "none",
    mouth: template.mouth || "none",
    accessory: "none",
    effect: template.effect || "none",
  };
}

function shape(ctx, commands, fill, stroke = ink, width = 8) {
  const path = new Path2D(commands);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill(path);
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke(path);
  }
}

function ellipse(ctx, x, y, rx, ry, fill, stroke, width = 6) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

function tint(color, target, amount) {
  const colorValue = Number.parseInt(color.slice(1), 16);
  const targetValue = Number.parseInt(target.slice(1), 16);
  const channels = [16, 8, 0].map((shift) => {
    const from = (colorValue >> shift) & 255;
    const to = (targetValue >> shift) & 255;
    return Math.round(from + (to - from) * amount);
  });
  return "rgb(" + channels.join(", ") + ")";
}

function gradient(ctx, color, from = 40, to = 212) {
  const paint = ctx.createLinearGradient(64, from, 196, to);
  paint.addColorStop(0, tint(color, "#ffffff", 0.21));
  paint.addColorStop(0.58, color);
  paint.addColorStop(1, tint(color, "#37244e", 0.35));
  return paint;
}

function sparkle(ctx, x, y, radius, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(radius / 16, radius / 16);
  shape(ctx, "M0 -16 Q4 -4 16 0 Q4 4 0 16 Q-4 4 -16 0 Q-4 -4 0 -16Z", fill, ink, 3.5);
  ctx.restore();
}

function drawCat(ctx, main, accent) {
  shape(ctx, "M48 109 L40 44 Q39 29 52 33 Q78 44 97 76 Q127 65 159 76 Q181 43 206 34 Q218 31 216 46 L209 111 Q225 132 223 160 Q219 219 128 222 Q37 220 33 161 Q30 134 48 109Z", gradient(ctx, main));
  shape(ctx, "M56 96 L50 49 Q66 56 85 81 Q67 86 56 96Z M200 96 L206 49 Q189 56 171 81 Q189 86 200 96Z", accent, null);
  shape(ctx, "M69 114 Q85 96 114 94", null, "#ffffff75", 6);
  ellipse(ctx, 71, 165, 16, 9, accent);
  ellipse(ctx, 185, 165, 16, 9, accent);
  shape(ctx, "M44 151 L61 155 M43 171 L58 169 M212 151 L195 155 M213 171 L198 169", null, ink, 4);
}

function drawFox(ctx, main, accent) {
  shape(ctx, "M37 134 L28 47 Q26 28 44 32 Q80 41 102 82 Q128 76 154 82 Q176 41 212 32 Q230 28 228 47 L219 134 Q233 151 228 165 Q210 212 128 224 Q46 212 28 165 Q23 151 37 134Z", gradient(ctx, main));
  shape(ctx, "M46 111 L40 48 Q65 58 86 88 Q64 94 46 111Z M210 111 L216 48 Q191 58 170 88 Q192 94 210 111Z", tint(main, "#27163c", 0.38), null);
  shape(ctx, "M36 153 Q59 137 84 145 Q112 151 128 184 Q144 151 172 145 Q197 137 220 153 Q207 199 128 216 Q49 199 36 153Z", accent, null);
  shape(ctx, "M118 165 Q128 160 138 165 Q137 173 128 177 Q119 173 118 165Z", ink, null);
}

function drawGhost(ctx, main, accent) {
  shape(ctx, "M58 141 Q42 128 31 145 Q18 165 53 182 L54 204 Q54 225 72 218 L92 205 Q98 201 107 209 L121 220 Q129 226 137 219 L153 207 Q160 201 168 208 L184 220 Q199 226 202 209 L204 181 Q237 163 226 146 Q217 132 202 141 L201 111 A73 73 0 0 0 55 111Z", gradient(ctx, main));
  shape(ctx, "M77 98 Q87 70 115 63", null, "#ffffffa8", 8);
  ellipse(ctx, 84, 149, 13, 8, accent);
  ellipse(ctx, 172, 149, 13, 8, accent);
}

function drawDragon(ctx, main, accent) {
  shape(ctx, "M55 150 Q27 148 24 113 Q39 130 62 126 M201 150 Q229 148 232 113 Q217 130 194 126", accent, ink, 7);
  shape(ctx, "M73 109 Q43 77 63 36 Q75 64 101 81 M183 109 Q213 77 193 36 Q181 64 155 81", gradient(ctx, accent), ink, 8);
  shape(ctx, "M79 93 Q87 75 84 59 Q99 61 113 76 Q128 71 143 76 Q157 61 172 59 Q169 75 177 93 Q200 106 207 138 Q231 172 208 198 Q190 219 128 220 Q66 219 48 198 Q25 172 49 138 Q56 106 79 93Z", gradient(ctx, main));
  shape(ctx, "M73 125 Q85 106 110 101", null, "#ffffff81", 6);
  shape(ctx, "M92 165 Q108 150 128 158 Q148 150 164 165 Q190 184 168 202 Q152 211 128 211 Q104 211 88 202 Q66 184 92 165Z", tint(main, "#ffffff", 0.51), null);
  ellipse(ctx, 114, 173, 5, 4, ink);
  ellipse(ctx, 142, 173, 5, 4, ink);
}

function drawPortal(ctx, main, accent, design) {
  ellipse(ctx, 128, 129, 83, 91, gradient(ctx, main), ink, 9);
  ellipse(ctx, 128, 129, 61, 69, tint(main, "#140b30", 0.84), ink, 5);
  ctx.save();
  if (design.eyes !== "none" || design.mouth !== "none") ctx.globalAlpha = .3;
  shape(ctx, "M114 176 Q156 181 171 141 Q181 106 147 91 Q112 75 93 105 Q79 132 105 145 Q120 154 137 141 Q151 128 137 117 Q129 111 118 118", null, accent, 10);
  ctx.restore();
  shape(ctx, "M57 110 Q66 68 101 53 M165 195 Q194 177 201 142", null, "#ffffff91", 5.5);
}

function drawMushroom(ctx, main, accent) {
  shape(ctx, "M80 130 Q91 167 72 195 Q65 219 99 223 L157 223 Q191 219 184 195 Q165 167 176 130Z", gradient(ctx, accent, 125, 225), ink, 8);
  shape(ctx, "M30 131 Q35 101 59 64 Q85 28 128 28 Q171 28 197 64 Q221 101 226 131 Q229 158 193 163 Q168 166 128 159 Q88 166 63 163 Q27 158 30 131Z", gradient(ctx, main));
  ellipse(ctx, 81, 122, 18, 14, accent);
  ellipse(ctx, 134, 66, 22, 16, accent);
  ellipse(ctx, 177, 115, 13, 11, accent);
  ellipse(ctx, 118, 112, 7, 7, tint(accent, "#ffffff", .42));
  shape(ctx, "M65 91 Q79 67 96 57", null, "#ffffff90", 6);
}

function drawHeart(ctx, main, accent) {
  shape(ctx, "M128 218 Q111 210 66 168 Q24 132 28 91 Q32 51 71 46 Q106 41 128 75 Q150 41 185 46 Q224 51 228 91 Q232 132 190 168 Q145 210 128 218Z", gradient(ctx, main), ink, 9);
  shape(ctx, "M45 94 Q50 68 72 65 Q87 63 98 72", null, "#fff4fa9c", 7);
  ellipse(ctx, 81, 145, 15, 8, accent);
  ellipse(ctx, 175, 145, 15, 8, accent);
}

function drawStar(ctx, main, accent) {
  shape(ctx, "M117 34 Q128 16 139 34 L163 79 L216 87 Q235 90 223 105 L188 145 L194 203 Q196 221 179 214 L128 190 L77 214 Q60 221 62 203 L68 145 L33 105 Q21 90 40 87 L93 79Z", gradient(ctx, main), ink, 9);
  shape(ctx, "M54 98 L100 91 L125 46", null, "#fff8dda0", 6);
  ellipse(ctx, 86, 145, 13, 7, accent);
  ellipse(ctx, 170, 145, 13, 7, accent);
}

function drawText(ctx, text, main, accent, isCaption) {
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.direction = "inherit";
  const height = isCaption ? 55 : 105;
  const maxWidth = isCaption ? 211 : 218;
  const fontFamily = '"Arial Black", Arial, system-ui, sans-serif';
  ctx.font = `900 ${height}px ${fontFamily}`;
  const width = ctx.measureText(text).width;
  ctx.font = `900 ${Math.min(height, height * maxWidth / width)}px ${fontFamily}`;

  const metrics = ctx.measureText(text);
  const centerY = isCaption ? 216 : 123;
  const baseline = centerY + (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;

  ctx.strokeStyle = ink;
  ctx.lineWidth = isCaption ? 12 : 23;
  ctx.strokeText(text, 128, baseline + (isCaption ? 4 : 9));
  ctx.strokeText(text, 128, baseline);
  ctx.fillStyle = gradient(ctx, main, centerY - height / 2, centerY + height / 2);
  ctx.fillText(text, 128, baseline);
  ctx.lineWidth = isCaption ? 2 : 3.5;
  ctx.strokeStyle = accent;
  ctx.strokeText(text, 128, baseline);
}

function drawEyes(ctx, face, variant, accent) {
  if (variant === "none") return;
  const scale = face.scale || 1;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(128 + side * face.spread, face.eyeY);
    ctx.scale(scale, scale);

    if (variant === "laugh" || (variant === "wink" && side === 1)) {
      shape(ctx, "M-14 3 Q0 -13 14 3", null, ink, 7);
    } else if (variant === "love") {
      shape(ctx, "M0 15 Q-23 1 -18 -9 Q-11 -20 0 -8 Q11 -20 18 -9 Q23 1 0 15Z", accent, ink, 5);
    } else if (variant === "wide") {
      ellipse(ctx, 0, 0, 18, 19, cream, ink, 5);
      ellipse(ctx, 3, 1, 6, 8, ink);
    } else {
      ellipse(ctx, 0, 0, 13, 19, ink);
      ellipse(ctx, -3, -6, 4.5, 6, cream);
    }
    ctx.restore();
  }
}

function drawMouth(ctx, face, variant, accent) {
  if (variant === "none") return;
  ctx.save();
  ctx.translate(128, face.mouthY);
  ctx.scale(face.scale || 1, face.scale || 1);

  switch (variant) {
    case "smile":
      shape(ctx, "M-12 -3 Q0 11 12 -3", null, ink, 6.5);
      break;
    case "wow":
      ellipse(ctx, 0, 0, 11, 14, ink);
      ellipse(ctx, 1, 5, 5, 4, accent);
      break;
    case "grin":
      shape(ctx, "M-19 -8 Q0 -4 19 -8 Q17 13 0 13 Q-17 13 -19 -8Z", ink, ink, 4);
      shape(ctx, "M-15 -6 Q0 -2 15 -6 L12 1 Q0 4 -12 1Z", cream, null);
      break;
    case "cat":
      shape(ctx, "M-8 -8 Q0 -13 8 -8 Q7 -3 0 1 Q-7 -3 -8 -8Z", ink, null);
      shape(ctx, "M0 0 Q-7 12 -17 5 M0 0 Q7 12 17 5", null, ink, 5);
      break;
    case "tongue":
      shape(ctx, "M-16 -7 Q0 -3 16 -7 Q14 11 0 11 Q-14 11 -16 -7Z", ink, ink, 4);
      shape(ctx, "M-5 5 Q4 1 12 5 L11 13 Q9 22 2 20 Q-4 20 -5 13Z", accent, ink, 4);
      break;
  }
  ctx.restore();
}

function drawAccessory(ctx, face, variant, accent) {
  if (variant === "none") return;
  ctx.save();
  if (variant === "glasses") {
    const radius = Math.min(20, face.spread - 4);
    for (const side of [-1, 1]) {
      const x = 128 + side * face.spread;
      ellipse(ctx, x, face.eyeY, radius, radius, "#ffffff23", ink, 7);
      ellipse(ctx, x, face.eyeY, radius, radius, "#ffffff00", accent, 3);
    }
    shape(ctx, `M${128 - face.spread + radius} ${face.eyeY} Q128 ${face.eyeY - 9} ${128 + face.spread - radius} ${face.eyeY}`, null, ink, 6);
  } else if (variant === "headphones") {
    const y = face.top + 55;
    ctx.translate(128, y);
    shape(ctx, "M-77 0 Q-76 -71 0 -73 Q76 -71 77 0", null, ink, 13);
    shape(ctx, "M-77 0 Q-76 -71 0 -73 Q76 -71 77 0", null, accent, 6);
    ellipse(ctx, -77, 3, 13, 22, accent, ink, 6);
    ellipse(ctx, 77, 3, 13, 22, accent, ink, 6);
  } else {
    ctx.translate(variant === "crown" ? 128 : 179, face.top - 5);
    switch (variant) {
      case "crown":
        shape(ctx, "M-35 -11 L-15 -3 L0 -27 L15 -3 L35 -11 L27 23 L-27 23Z", accent, ink, 6);
        ellipse(ctx, 0, 9, 6, 7, cream, ink, 3);
        break;
      case "bow":
        shape(ctx, "M-3 -3 Q-31 -28 -34 -8 L-34 10 Q-32 26 -3 5 M3 -3 Q31 -28 34 -8 L34 10 Q32 26 3 5", accent, ink, 6);
        ellipse(ctx, 0, 1, 9, 9, tint(accent, "#ffffff", .42), ink, 5);
        break;
      case "flower":
        for (let i = 0; i < 5; i++) {
          const angle = i * Math.PI * 2 / 5 - Math.PI / 2;
          ellipse(ctx, Math.cos(angle) * 13, Math.sin(angle) * 13, 11, 11, accent, ink, 3.5);
        }
        ellipse(ctx, 0, 0, 8, 8, "#ffda71", ink, 3.5);
        break;
    }
  }
  ctx.restore();
}

function drawEffect(ctx, variant, main, accent) {
  switch (variant) {
    case "sparkles":
      sparkle(ctx, 218, 66, 19, tint(accent, "#ffffff", .35));
      sparkle(ctx, 39, 183, 15, accent);
      break;
    case "hearts":
      for (const [x, y, scale] of [[37, 79, .76], [215, 54, 1]]) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        shape(ctx, "M0 16 Q-29 -3 -18 -12 Q-9 -20 0 -10 Q9 -20 18 -12 Q29 -3 0 16Z", accent, ink, 4.5);
        ctx.restore();
      }
      break;
    case "bolts":
      shape(ctx, "M43 40 L24 74 L37 74 L33 96 L55 64 L41 64Z", "#ffda71", ink, 5);
      shape(ctx, "M220 130 L201 162 L214 162 L209 186 L234 151 L219 151Z", "#ffda71", ink, 5);
      break;
    case "confetti":
      shape(ctx, "M31 68 L23 56 M57 54 L56 42 M209 52 L217 40 M225 77 L236 73 M210 193 L225 201 M49 198 L42 212", null, accent, 7);
      ellipse(ctx, 35, 101, 5, 5, main, ink, 2.5);
      ellipse(ctx, 228, 111, 6, 6, main, ink, 2.5);
      break;
    case "sweat":
      shape(ctx, "M215 44 Q230 66 230 75 A14 14 0 0 1 202 75 Q202 64 215 44Z", "#8cdbff", ink, 5);
      shape(ctx, "M210 70 Q205 78 212 81", null, cream, 3);
      break;
  }
}

function prepareCanvas(canvas) {
  const ctx = canvas.getContext("2d");
  const scale = canvas.width / artworkSize;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, artworkSize, artworkSize);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  return ctx;
}

export function paintLayerSample(canvas, layer, variant, design) {
  const ctx = prepareCanvas(canvas);
  if (variant === "none") {
    ellipse(ctx, 128, 128, 51, 51, "#21192d", "#aa97bd", 7);
    shape(ctx, "M93 163 L163 93", null, "#aa97bd", 7);
    return;
  }

  const face = { eyeY: 128, spread: 38, mouthY: 128, top: 91, scale: 1.24 };
  const backdrop = tint(design.main, "#1d1828", .31);

  if (layer === "eyes") {
    ellipse(ctx, 128, 128, 98, 68, backdrop, ink, 7);
    drawEyes(ctx, face, variant, design.accent);
  } else if (layer === "mouth") {
    ellipse(ctx, 128, 128, 86, 66, backdrop, ink, 7);
    drawMouth(ctx, { ...face, scale: 2.7 }, variant, design.accent);
  } else if (layer === "accessory") {
    const faceSample = { ...face, eyeY: 133, top: 113 };
    ellipse(ctx, 128, 140, 81, 69, backdrop, ink, 7);
    drawAccessory(ctx, faceSample, variant, design.accent);
  } else {
    ctx.translate(-18, -18);
    ctx.scale(1.14, 1.14);
    ellipse(ctx, 128, 121, 71, 66, backdrop, ink, 7);
    drawEffect(ctx, variant, design.main, design.accent);
  }
}

export function paint(canvas, template, design = presetDesign(template)) {
  const ctx = prepareCanvas(canvas);
  const text = design.text.trim();

  if (!template.draw) {
    drawEffect(ctx, design.effect, design.main, design.accent);
    drawText(ctx, text || template.text, design.main, design.accent, false);
    return;
  }

  ctx.save();
  if (text) {
    ctx.translate(24, 1);
    ctx.scale(.81, .81);
  }
  template.draw(ctx, design.main, design.accent, design);
  drawEffect(ctx, design.effect, design.main, design.accent);
  drawEyes(ctx, template.face, design.eyes, design.accent);
  drawMouth(ctx, template.face, design.mouth, design.accent);
  drawAccessory(ctx, template.face, design.accessory, design.accent);
  ctx.restore();

  if (text) {
    drawText(ctx, text, cream, design.accent, true);
  }
}
