const ink = "#21162f";
const cream = "#fff4fb";
const artworkSize = 256;

export const templates = [
  { id: "cat", name: "Katze", main: "#C9A6FF", accent: "#FF9EBB", draw: drawCat },
  { id: "fox", name: "Fuchs", main: "#FF9864", accent: "#FFF0CE", draw: drawFox },
  { id: "ghost", name: "Geist", main: "#CDE9FF", accent: "#B799F2", draw: drawGhost },
  { id: "dragon", name: "Drache", main: "#72E5CD", accent: "#FFC078", draw: drawDragon },
  { id: "portal", name: "Portal", main: "#AE86FF", accent: "#8CFAF2", draw: drawPortal },
  { id: "mushroom", name: "Pilz", main: "#F982AF", accent: "#FFF2C8", draw: drawMushroom },
  { id: "heart", name: "Herz", main: "#FF88A5", accent: "#FFD4E3", draw: drawHeart },
  { id: "star", name: "Stern", main: "#FFD471", accent: "#FFF0AD", draw: drawStar },
  { id: "text", name: "Schrift", main: "#BFA0FF", accent: "#F5DCF9", text: "GG" },
];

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

function eyes(ctx, y, left = 91, right = 165) {
  for (const x of [left, right]) {
    ellipse(ctx, x, y, 13, 19, ink);
    ellipse(ctx, x - 3, y - 6, 4.5, 6, cream);
  }
}

function smile(ctx, y) {
  shape(ctx, `M116 ${y} Q128 ${y + 13} 140 ${y}`, null, ink, 6.5);
}

function drawCat(ctx, main, accent) {
  shape(ctx, "M48 109 L40 44 Q39 29 52 33 Q78 44 97 76 Q127 65 159 76 Q181 43 206 34 Q218 31 216 46 L209 111 Q225 132 223 160 Q219 219 128 222 Q37 220 33 161 Q30 134 48 109Z", gradient(ctx, main));
  shape(ctx, "M56 96 L50 49 Q66 56 85 81 Q67 86 56 96Z M200 96 L206 49 Q189 56 171 81 Q189 86 200 96Z", accent, null);
  shape(ctx, "M69 114 Q85 96 114 94", null, "#ffffff75", 6);
  ellipse(ctx, 71, 165, 16, 9, accent);
  ellipse(ctx, 185, 165, 16, 9, accent);
  eyes(ctx, 136);
  shape(ctx, "M120 159 Q128 154 136 159 Q135 165 128 170 Q121 165 120 159Z", ink, null);
  shape(ctx, "M128 169 Q121 182 111 173 M128 169 Q135 182 145 173", null, ink, 5);
  shape(ctx, "M44 151 L61 155 M43 171 L58 169 M212 151 L195 155 M213 171 L198 169", null, ink, 4);
  sparkle(ctx, 222, 84, 15, "#fff5d5");
}

function drawFox(ctx, main, accent) {
  shape(ctx, "M37 134 L28 47 Q26 28 44 32 Q80 41 102 82 Q128 76 154 82 Q176 41 212 32 Q230 28 228 47 L219 134 Q233 151 228 165 Q210 212 128 224 Q46 212 28 165 Q23 151 37 134Z", gradient(ctx, main));
  shape(ctx, "M46 111 L40 48 Q65 58 86 88 Q64 94 46 111Z M210 111 L216 48 Q191 58 170 88 Q192 94 210 111Z", tint(main, "#27163c", 0.38), null);
  shape(ctx, "M36 153 Q59 137 84 145 Q112 151 128 184 Q144 151 172 145 Q197 137 220 153 Q207 199 128 216 Q49 199 36 153Z", accent, null);
  shape(ctx, "M70 137 Q87 120 104 138 M152 138 Q169 120 186 137", null, ink, 8);
  shape(ctx, "M118 165 Q128 160 138 165 Q137 173 128 177 Q119 173 118 165Z", ink, null);
  smile(ctx, 185);
  sparkle(ctx, 121, 55, 10, cream);
}

function drawGhost(ctx, main, accent) {
  shape(ctx, "M58 141 Q42 128 31 145 Q18 165 53 182 L54 204 Q54 225 72 218 L92 205 Q98 201 107 209 L121 220 Q129 226 137 219 L153 207 Q160 201 168 208 L184 220 Q199 226 202 209 L204 181 Q237 163 226 146 Q217 132 202 141 L201 111 A73 73 0 0 0 55 111Z", gradient(ctx, main));
  shape(ctx, "M77 98 Q87 70 115 63", null, "#ffffffa8", 8);
  ellipse(ctx, 84, 149, 13, 8, accent);
  ellipse(ctx, 172, 149, 13, 8, accent);
  eyes(ctx, 124, 101, 155);
  ellipse(ctx, 128, 155, 11, 14, ink);
  ellipse(ctx, 130, 160, 5, 5, accent);
  sparkle(ctx, 206, 58, 18, accent);
  sparkle(ctx, 37, 89, 11, accent);
}

function drawDragon(ctx, main, accent) {
  shape(ctx, "M55 150 Q27 148 24 113 Q39 130 62 126 M201 150 Q229 148 232 113 Q217 130 194 126", accent, ink, 7);
  shape(ctx, "M73 109 Q43 77 63 36 Q75 64 101 81 M183 109 Q213 77 193 36 Q181 64 155 81", gradient(ctx, accent), ink, 8);
  shape(ctx, "M79 93 Q87 75 84 59 Q99 61 113 76 Q128 71 143 76 Q157 61 172 59 Q169 75 177 93 Q200 106 207 138 Q231 172 208 198 Q190 219 128 220 Q66 219 48 198 Q25 172 49 138 Q56 106 79 93Z", gradient(ctx, main));
  shape(ctx, "M73 125 Q85 106 110 101", null, "#ffffff81", 6);
  shape(ctx, "M92 165 Q108 150 128 158 Q148 150 164 165 Q190 184 168 202 Q152 211 128 211 Q104 211 88 202 Q66 184 92 165Z", tint(main, "#ffffff", 0.51), null);
  eyes(ctx, 133, 87, 169);
  ellipse(ctx, 114, 173, 5, 4, ink);
  ellipse(ctx, 142, 173, 5, 4, ink);
  smile(ctx, 185);
  sparkle(ctx, 221, 80, 14, accent);
}

function drawPortal(ctx, main, accent) {
  ellipse(ctx, 128, 129, 83, 91, gradient(ctx, main), ink, 9);
  ellipse(ctx, 128, 129, 61, 69, tint(main, "#140b30", 0.84), ink, 5);
  shape(ctx, "M114 176 Q156 181 171 141 Q181 106 147 91 Q112 75 93 105 Q79 132 105 145 Q120 154 137 141 Q151 128 137 117 Q129 111 118 118", null, accent, 10);
  shape(ctx, "M57 110 Q66 68 101 53 M165 195 Q194 177 201 142", null, "#ffffff91", 5.5);
  sparkle(ctx, 206, 65, 26, accent);
  sparkle(ctx, 52, 185, 21, accent);
  sparkle(ctx, 213, 192, 12, main);
  sparkle(ctx, 50, 60, 10, main);
}

function drawMushroom(ctx, main, accent) {
  shape(ctx, "M80 130 Q91 167 72 195 Q65 219 99 223 L157 223 Q191 219 184 195 Q165 167 176 130Z", gradient(ctx, accent, 125, 225), ink, 8);
  shape(ctx, "M30 131 Q35 101 59 64 Q85 28 128 28 Q171 28 197 64 Q221 101 226 131 Q229 158 193 163 Q168 166 128 159 Q88 166 63 163 Q27 158 30 131Z", gradient(ctx, main));
  ellipse(ctx, 81, 122, 18, 14, accent);
  ellipse(ctx, 134, 66, 22, 16, accent);
  ellipse(ctx, 177, 115, 13, 11, accent);
  ellipse(ctx, 118, 112, 7, 7, tint(accent, "#ffffff", .42));
  shape(ctx, "M65 91 Q79 67 96 57", null, "#ffffff90", 6);
  ellipse(ctx, 107, 184, 6, 9, ink);
  ellipse(ctx, 149, 184, 6, 9, ink);
  smile(ctx, 196);
  sparkle(ctx, 218, 59, 14, accent);
}

function drawHeart(ctx, main, accent) {
  shape(ctx, "M128 218 Q111 210 66 168 Q24 132 28 91 Q32 51 71 46 Q106 41 128 75 Q150 41 185 46 Q224 51 228 91 Q232 132 190 168 Q145 210 128 218Z", gradient(ctx, main), ink, 9);
  shape(ctx, "M45 94 Q50 68 72 65 Q87 63 98 72", null, "#fff4fa9c", 7);
  ellipse(ctx, 81, 145, 15, 8, accent);
  ellipse(ctx, 175, 145, 15, 8, accent);
  eyes(ctx, 118, 99, 157);
  smile(ctx, 145);
  sparkle(ctx, 207, 63, 24, accent);
  sparkle(ctx, 43, 180, 15, accent);
}

function drawStar(ctx, main, accent) {
  shape(ctx, "M117 34 Q128 16 139 34 L163 79 L216 87 Q235 90 223 105 L188 145 L194 203 Q196 221 179 214 L128 190 L77 214 Q60 221 62 203 L68 145 L33 105 Q21 90 40 87 L93 79Z", gradient(ctx, main), ink, 9);
  shape(ctx, "M54 98 L100 91 L125 46", null, "#fff8dda0", 6);
  ellipse(ctx, 86, 145, 13, 7, accent);
  ellipse(ctx, 170, 145, 13, 7, accent);
  eyes(ctx, 124, 99, 157);
  smile(ctx, 148);
  sparkle(ctx, 221, 58, 16, accent);
  sparkle(ctx, 40, 181, 13, accent);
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

export function paint(canvas, template, design = template) {
  const ctx = canvas.getContext("2d");
  const scale = canvas.width / artworkSize;
  const text = design.text?.trim();
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, artworkSize, artworkSize);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  if (!template.draw) {
    drawText(ctx, text || template.text, design.main, design.accent, false);
    return;
  }

  ctx.save();
  if (text) {
    ctx.translate(24, 1);
    ctx.scale(0.81, 0.81);
  }
  template.draw(ctx, design.main, design.accent);
  ctx.restore();

  if (text) {
    drawText(ctx, text, cream, design.accent, true);
  }
}
