import { ink, cream, shape, ellipse, tint, gradient, sparkle } from "./drawing.js";

export const people = [
  { id: "woman", name: "Frau", person: true, face: { eyeY: 130, spread: 36, mouthY: 171 },
    outline: "M49 105 Q52 49 128 49 Q204 49 207 105 L208 133 Q211 165 187 188 Q163 211 128 215 Q93 211 69 188 Q45 165 48 133Z",
    main: "#D98D66", hair: "waves", hairColor: "#4D2B37", eyeColor: "#654027", clothes: "hoodie", clothColor: "#AC8FF5" },
  { id: "man", name: "Mann", person: true, face: { eyeY: 129, spread: 37, mouthY: 172 },
    outline: "M47 103 Q49 48 128 48 Q207 48 209 103 L207 148 Q206 170 188 189 L162 207 Q150 215 128 215 Q106 215 94 207 L68 189 Q50 170 49 148Z",
    main: "#B77456", hair: "fade", hairColor: "#302338", eyeColor: "#54402E", clothes: "shirt", clothColor: "#74D0BE" },
];

export const personOptions = {
  hair: [
    ["none", "Glatze"], ["fade", "Sidecut"], ["short", "Kurz"], ["middle", "Mittelscheitel"],
    ["bob", "Bob"], ["waves", "Wellen"], ["straight", "Lang"], ["curls", "Locken"],
    ["bun", "Dutt"], ["pony", "Zopf"], ["braids", "Flechtzöpfe"], ["afro", "Afro"],
  ],
  expression: [
    ["happy", "Fröhlich"], ["laugh", "Lachflash"], ["love", "Verliebt"], ["wow", "Überrascht"],
    ["angry", "Wütend"], ["sad", "Traurig"], ["sleepy", "Müde"], ["wink", "Zwinkern"],
  ],
  clothes: [
    ["shirt", "T-Shirt"], ["hoodie", "Hoodie"], ["jacket", "Jacke"], ["sweater", "Pullover"],
    ["collar", "Hemd"], ["overalls", "Latzhose"], ["scarf", "Schal"],
  ],
  beard: [
    ["none", "Ohne"], ["stubble", "Stoppeln"], ["mustache", "Schnurrbart"], ["full", "Vollbart"], ["goatee", "Kinnbart"],
  ],
  gesture: [
    ["none", "Ohne"], ["wave", "Winken"], ["peace", "Peace"], ["cheek", "Hand an Wange"], ["thumb", "Daumen hoch"],
  ],
};

export const expressions = {
  happy: { eyes: "open", mouth: "smile" },
  laugh: { eyes: "laugh", mouth: "grin" },
  love: { eyes: "love", mouth: "smile" },
  wow: { eyes: "wide", mouth: "wow" },
  angry: { eyes: "angry", mouth: "fang" },
  sad: { eyes: "cry", mouth: "sad" },
  sleepy: { eyes: "sleepy", mouth: "wow" },
  wink: { eyes: "wink", mouth: "smirk" },
};

export function personDesign(person) {
  return {
    main: person.main,
    accent: "#F39DBD",
    hair: person.hair,
    hairColor: person.hairColor,
    eyeColor: person.eyeColor,
    clothes: person.clothes,
    clothColor: person.clothColor,
    beard: "none",
    gesture: "none",
    eyes: "open",
    mouth: "smile",
    accessory: "none",
    effects: ["none", "none"],
    text: "",
  };
}

const hairTop = {
  none: 57, fade: 57, short: 52, middle: 55, bob: 56, waves: 53,
  straight: 54, curls: 50, bun: 61, pony: 55, braids: 55, afro: 43,
};

export function personFit(design) {
  const seat = hairTop[design.hair];
  const clip = design.hair === "none" ? [186, 91, 13] : [182, 91, 13];
  return { hat: [128, seat, .92], clip, headphones: [77, 134, 132 - seat] };
}

function drawHairBack(ctx, style, hair) {
  const fill = hairMaterial(ctx, hair, 28, 230);
  switch (style) {
    case "waves":
      shape(ctx, "M56 69 Q79 24 131 26 Q189 23 211 85 Q222 113 209 144 Q202 160 219 188 Q227 206 217 225 Q191 240 166 225 Q139 247 113 224 Q86 243 47 225 Q36 214 47 182 Q61 163 49 142 Q33 111 56 69Z", fill);
      break;
    case "straight":
      shape(ctx, "M43 118 Q41 29 128 27 Q215 30 213 118 L218 220 Q203 232 182 225 L172 239 Q145 228 128 231 Q105 230 84 239 L74 224 Q52 229 38 220Z", fill);
      break;
    case "bob":
      shape(ctx, "M42 130 Q38 33 128 33 Q218 33 214 130 L216 194 Q190 215 128 211 Q66 215 40 194Z", fill);
      break;
    case "bun":
      ellipse(ctx, 127, 37, 31, 26, fill, ink, 7);
      shape(ctx, "M107 38 Q116 26 132 25", null, "#ffffff36", 4);
      break;
    case "pony":
      shape(ctx, "M183 70 Q221 54 232 89 Q241 116 224 145 Q213 164 229 184 Q200 194 188 175 Q174 152 188 120 Q193 107 181 97Z", fill);
      ellipse(ctx, 192, 87, 12, 14, "#E4A2DE", ink, 5);
      break;
    case "braids":
      shape(ctx, "M48 99 Q37 129 36 151 Q23 159 32 174 Q22 185 34 196 Q26 205 35 218 Q39 232 57 226 Q74 219 63 209 Q71 198 61 187 Q69 176 60 163 Q70 146 67 113Z M208 99 Q219 129 220 151 Q233 159 224 174 Q234 185 222 196 Q230 205 221 218 Q217 232 199 226 Q182 219 193 209 Q185 198 195 187 Q187 176 196 163 Q186 146 189 113Z", fill);
      for (const x of [47, 209]) {
        shape(ctx, `M${x - 11} 171 Q${x} 176 ${x + 9} 172 M${x - 10} 191 Q${x} 197 ${x + 9} 192 M${x - 10} 211 L${x + 10} 211`, null, "#ffffff41", 4);
      }
      break;
    case "afro":
      shape(ctx, "M42 131 Q22 111 36 90 Q23 70 46 58 Q42 37 68 35 Q78 15 101 23 Q117 9 135 20 Q155 12 168 27 Q193 22 202 42 Q226 44 227 68 Q242 80 228 100 Q241 118 216 134 Q207 156 185 146 Q128 173 75 147 Q48 155 42 131Z", fill);
      break;
  }
}

function drawHairFront(ctx, style, hair) {
  const fill = hairMaterial(ctx, hair, 30, 133);
  switch (style) {
    case "fade":
      shape(ctx, "M47 131 Q37 101 46 84 Q56 50 89 43 Q106 25 133 36 Q154 30 171 43 Q199 50 206 70 Q221 86 208 113 L199 132 L192 103 Q186 79 168 77 Q125 100 81 83 Q67 93 58 125Z", fill);
      shape(ctx, "M72 71 Q104 51 142 54 M148 57 Q165 54 178 59", null, "#ffffff4d", 5);
      break;
    case "short":
      shape(ctx, "M48 141 L45 117 Q33 82 56 60 Q57 45 74 47 Q84 28 103 34 Q122 20 141 35 Q161 27 177 44 Q204 48 209 73 Q228 90 207 121 L200 145 L191 106 L183 110 L176 86 Q160 109 137 112 L143 94 Q117 117 86 102 L94 87 Q69 93 54 125Z", fill);
      shape(ctx, "M72 71 Q95 53 114 51 M127 48 Q150 49 164 58", null, "#ffffff47", 5);
      break;
    case "middle":
      shape(ctx, "M48 131 Q34 112 44 83 Q62 39 127 35 Q190 31 208 77 Q221 100 208 134 L195 132 Q186 109 174 103 Q144 98 127 66 Q110 107 69 110 L57 135Z", fill);
      shape(ctx, "M61 91 Q88 62 116 58 M138 58 Q170 60 188 82", null, "#ffffff51", 5);
      break;
    case "bob":
      shape(ctx, "M49 143 Q34 130 42 96 Q51 35 128 35 Q205 35 215 96 Q222 128 208 147 L195 142 L194 95 Q162 105 93 91 Q76 106 64 135 L61 195 Q39 186 41 163Z", fill);
      shape(ctx, "M66 77 Q109 47 164 58 M170 60 Q189 67 199 78", null, "#ffffff4b", 5);
      break;
    case "waves":
      shape(ctx, "M49 160 Q37 130 42 101 Q51 35 120 33 Q181 26 206 76 Q219 104 209 140 Q201 164 214 194 Q219 207 209 219 Q186 213 186 190 Q179 170 191 148 Q204 116 188 98 Q148 106 125 64 Q106 107 65 113 Q59 131 69 154 Q81 186 58 210 L44 224 Q49 200 44 181Z", fill);
      shape(ctx, "M57 100 Q75 68 111 60 M142 54 Q178 57 192 82 M55 160 Q67 181 56 200 M201 161 Q197 182 205 197", null, "#ffffff46", 5);
      break;
    case "straight":
      shape(ctx, "M47 223 L43 121 Q42 33 129 32 Q215 32 213 121 L210 223 L189 224 L188 108 Q146 104 122 67 Q106 100 70 109 L68 222Z", fill);
      shape(ctx, "M58 108 Q68 66 109 59 M134 54 Q172 57 193 85 M58 123 L56 202 M201 122 L200 204", null, "#ffffff40", 5);
      break;
    case "curls":
      shape(ctx, "M46 135 Q26 123 37 103 Q25 84 45 71 Q43 49 66 49 Q75 28 98 39 Q115 22 134 34 Q152 23 170 40 Q190 31 201 53 Q224 56 221 78 Q237 91 221 108 Q226 129 207 136 L194 125 Q187 135 177 122 Q161 124 157 105 Q137 114 125 91 Q110 115 89 106 Q85 128 66 125 L57 140Z", fill);
      shape(ctx, "M58 82 Q59 65 77 69 M90 67 Q96 52 112 60 M133 57 Q146 45 158 57 M179 67 Q193 63 200 78", null, "#ffffff52", 4.5);
      break;
    case "bun":
      shape(ctx, "M43 121 Q33 75 69 52 Q94 37 128 39 Q190 37 207 83 Q216 104 209 130 L195 134 Q198 103 175 90 Q144 79 130 65 Q102 97 70 96 Q64 107 58 135Z", fill);
      shape(ctx, "M62 88 Q83 63 113 60 M145 59 Q172 63 191 83", null, "#ffffff51", 4.5);
      break;
    case "pony":
      shape(ctx, "M48 137 Q38 124 42 100 Q43 56 87 40 Q135 20 173 48 Q202 51 210 83 Q219 110 208 133 L194 135 Q192 101 173 93 Q136 97 114 61 Q91 104 65 104 L58 136Z", fill);
      shape(ctx, "M59 90 Q79 63 104 54 M130 51 Q162 57 180 72", null, "#ffffff48", 5);
      break;
    case "braids":
      shape(ctx, "M50 135 Q34 114 43 90 Q49 39 127 32 Q205 36 213 89 Q222 111 205 136 L193 133 Q186 112 174 105 Q146 102 128 67 Q112 106 78 106 Q68 119 62 137Z", fill);
      shape(ctx, "M61 93 Q83 66 115 58 M140 56 Q170 64 194 88", null, "#ffffff4e", 4.5);
      break;
    case "afro":
      shape(ctx, "M43 133 Q29 120 44 108 Q31 88 50 76 Q44 59 64 52 Q61 33 84 30 Q94 11 113 24 Q130 9 147 24 Q170 18 179 36 Q202 28 207 48 Q229 51 227 73 Q242 87 225 102 Q236 119 213 136 L197 127 Q192 109 175 103 Q151 111 131 86 Q110 108 88 100 Q73 115 64 131Z", fill);
      shape(ctx, "M56 88 Q59 74 75 78 M81 57 Q83 44 98 46 M113 46 Q121 34 136 42 M155 44 Q169 37 179 51 M184 68 Q198 62 208 77", null, "#ffffff4a", 4.5);
      break;
  }
}

function drawClothes(ctx, style, cloth, skin) {
  shape(ctx, "M105 194 L151 194 L152 211 Q189 213 203 237 L204 242 Q180 252 128 252 Q76 252 52 242 L53 237 Q67 213 104 211Z", gradient(ctx, cloth, 191, 253), ink, 7);
  shape(ctx, "M105 196 L151 196 L153 214 Q148 229 128 231 Q108 229 103 214Z", gradient(ctx, skin, 196, 232), ink, 4.5);

  switch (style) {
    case "hoodie":
      shape(ctx, "M82 220 Q81 206 98 206 L128 227 L158 206 Q175 206 174 220 L151 237 L105 237Z", tint(cloth, "#ffffff", .22), ink, 4.5);
      shape(ctx, "M111 233 L109 248 M145 233 L147 248", null, cream, 3.5);
      break;
    case "jacket":
      shape(ctx, "M83 218 L107 213 L128 229 L149 213 L173 218 L159 246 L97 246Z", tint(cloth, "#1c1630", .48), ink, 4);
      shape(ctx, "M105 215 L119 232 L112 236 L128 250 M151 215 L137 232 L144 236 L128 250", null, cream, 3.5);
      break;
    case "sweater":
      shape(ctx, "M102 221 Q128 241 154 221 M71 236 L83 240 M185 236 L173 240", null, tint(cloth, "#ffffff", .58), 6);
      break;
    case "collar":
      shape(ctx, "M104 212 L128 226 L112 241 L95 220Z M152 212 L128 226 L144 241 L161 220Z", tint(cloth, "#ffffff", .55), ink, 4);
      shape(ctx, "M128 238 L128 249", null, ink, 3);
      break;
    case "overalls":
      shape(ctx, "M86 218 L99 216 L113 241 L143 241 L157 216 L170 218 L159 246 Q128 256 97 246Z", tint(cloth, "#30234b", .55), ink, 4);
      ellipse(ctx, 111, 241, 4, 4, cream);
      ellipse(ctx, 145, 241, 4, 4, cream);
      break;
    case "scarf":
      shape(ctx, "M90 213 Q127 230 166 212 L173 225 Q149 246 102 235 L95 245 L77 241Z", tint(cloth, "#ffffff", .33), ink, 5);
      shape(ctx, "M107 227 Q135 234 155 224", null, cream, 3);
      break;
    default:
      shape(ctx, "M76 229 L67 242 M180 229 L189 242", null, tint(cloth, "#271633", .48), 4);
  }
}

function skinMaterial(ctx, skin, from = 50, to = 216) {
  const paint = ctx.createLinearGradient(94, from, 164, to);
  paint.addColorStop(0, tint(skin, "#FFF2D6", .27));
  paint.addColorStop(.47, skin);
  paint.addColorStop(.8, tint(skin, "#A15169", .21));
  paint.addColorStop(1, tint(skin, "#4E2D55", .22));
  return paint;
}

function glow(ctx, x, y, rx, ry, color, strength) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(rx, ry);
  const rgba = color;
  const paint = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  const opacity = Math.round(strength * 255).toString(16).padStart(2, "0");
  paint.addColorStop(0, rgba + opacity);
  paint.addColorStop(1, rgba + "00");
  ellipse(ctx, 0, 0, 1, 1, paint);
  ctx.restore();
}

function hairMaterial(ctx, hair, from, to) {
  const paint = ctx.createLinearGradient(73, from, 183, to);
  paint.addColorStop(0, tint(hair, "#21162f", .22));
  paint.addColorStop(.26, tint(hair, "#FFDFE2", .29));
  paint.addColorStop(.46, tint(hair, "#D1ABF4", .19));
  paint.addColorStop(.64, hair);
  paint.addColorStop(1, tint(hair, "#241532", .44));
  return paint;
}

function irisMaterial(ctx, color) {
  const paint = ctx.createLinearGradient(-7, -15, 5, 15);
  paint.addColorStop(0, tint(color, "#22142d", .68));
  paint.addColorStop(.53, color);
  paint.addColorStop(.77, tint(color, "#FFD8AB", .46));
  paint.addColorStop(1, tint(color, "#FFF2CA", .68));
  return paint;
}

function drawPersonEyes(ctx, person, design) {
  const { face } = person;

  for (const side of [-1, 1]) {
    const x = 128 + side * face.spread;
    ctx.save();
    ctx.translate(x, face.eyeY);
    ctx.scale(-side, person.id === "woman" ? 1 : .93);
    const color = design.hairColor;
    const variant = design.eyes;
    if (variant !== "none") {
      const brow = variant === "angry" ? "M-19 -25 Q-9 -29 15 -14 Q11 -13 7 -14 Q-11 -22 -19 -22Z"
        : variant === "cry" ? "M-18 -21 Q-3 -21 12 -30 L10 -25 Q-3 -17 -18 -18Z"
        : variant === "wide" ? "M-17 -31 Q-2 -43 14 -31 L13 -27 Q-1 -37 -17 -27Z"
        : "M-18 -25 Q-4 -35 14 -27 L13 -23 Q-5 -28 -18 -22Z";
      shape(ctx, brow, tint(color, "#42283B", .23), null);
    }

    if (variant === "laugh" || variant === "sleepy" || (variant === "wink" && side === 1)) {
      const line = variant === "sleepy" ? "M-17 -4 Q-2 9 17 -2" : "M-18 1 Q-2 -17 17 0";
      shape(ctx, line + " M-14 -1 L-22 -5", null, ink, 5.5);
      shape(ctx, variant === "sleepy" ? "M-13 12 Q-2 16 11 12" : "M-12 9 Q-2 4 9 8", null, tint(design.main, "#713151", .42), 2.4);
    } else if (variant === "love") {
      const fill = ctx.createLinearGradient(0, -17, 0, 17);
      fill.addColorStop(0, "#FFA7C3");
      fill.addColorStop(1, "#D94D78");
      shape(ctx, "M0 17 Q-27 4 -21 -8 Q-15 -20 0 -9 Q15 -20 21 -8 Q27 4 0 17Z", fill, ink, 4.5);
      shape(ctx, "M-14 -5 Q-11 -9 -6 -5", null, cream, 3.5);
    } else if (variant === "star") {
      sparkle(ctx, 0, 0, 21, "#FFD980");
    } else if (variant !== "none") {
      const lid = variant === "angry" ? "M-22 -10 Q-5 -14 19 -3 Q24 17 3 19 Q-18 17 -22 -10Z"
        : variant === "wide" ? "M-22 0 Q-21 -23 0 -24 Q24 -24 23 0 Q22 22 0 22 Q-21 22 -22 0Z"
        : "M-23 -1 Q-17 -21 0 -20 Q18 -20 23 -4 Q24 15 7 19 Q-14 23 -23 -1Z";
      const shadow = ctx.createLinearGradient(0, -20, 0, 18);
      shadow.addColorStop(0, "#DBBFD7");
      shadow.addColorStop(.34, "#FFF7F0");
      shadow.addColorStop(1, "#FFF3EC");
      shape(ctx, lid, shadow, ink, 3.8);
      const irisY = variant === "angry" ? 4 : -1;
      const r = variant === "wide" ? 10 : 13.5;
      ctx.save();
      ctx.clip(new Path2D(lid));
      ellipse(ctx, 2, irisY, r, r + 3, irisMaterial(ctx, design.eyeColor), tint(design.eyeColor, "#1c1128", .58), 2.7);
      ellipse(ctx, 1, irisY - 2, 6, 8.8, "#21152d");
      shape(ctx, `M-4 ${irisY+10} Q0 ${irisY+15} 7 ${irisY+10}`, null, "#FFF1C7A8", 2);
      ellipse(ctx, -3.2, irisY - 6, 5.4, 5.7, "#FFFAF7");
      ellipse(ctx, 7.5, irisY + 5.9, 2.2, 2.9, "#FFF8F2");
      ctx.restore();
      const upperLid = variant === "angry" ? "M-22 -10 Q-5 -14 19 -3"
        : variant === "wide" ? "M-22 0 Q-21 -23 0 -24 Q24 -24 23 0"
        : "M-23 -1 Q-17 -21 0 -20 Q18 -20 23 -4";
      shape(ctx, upperLid, null, ink, person.id === "woman" ? 5.7 : 5);
      if (variant === "cry") {
        shape(ctx, "M-10 14 Q0 16 10 14 Q10 26 6 30 Q1 35 -4 31 Q-10 26 -10 14Z", "#A9E2FF", ink, 3);
        shape(ctx, "M-5 20 Q-4 26 -2 27", null, cream, 2.3);
      } else if (person.id === "woman") {
        shape(ctx, "M-21 -4 Q-24 -6 -28 -12 M-18 -10 Q-20 -13 -22 -16", null, ink, 3.7);
      }
    }
    ctx.restore();
  }
}

function drawPersonMouth(ctx, face, variant, skin) {
  if (variant === "none") return;
  ctx.save();
  ctx.translate(128, face.mouthY + 1);
  const crease = tint(skin, "#57233E", .54);
  const interior = "#4D203D";
  const lip = tint(skin, "#DB5076", .49);
  const tongue = "#F39DBA";

  if (variant === "smile" || variant === "sad" || variant === "smirk" || variant === "cat") {
    const line = {
      smile: "M-14 -2 Q0 11 14 -2",
      sad: "M-12 5 Q0 -11 12 5",
      smirk: "M-13 4 Q3 10 15 -6",
      cat: "M-16 -2 Q-6 10 0 1 Q6 10 16 -2",
    }[variant];
    shape(ctx, line, null, crease, 6);
    shape(ctx, line, null, interior, 3.4);
    shape(ctx, "M-5 10 Q0 12 5 10", null, lip, 2.4);
  } else if (variant === "wow") {
    ellipse(ctx, 0, 2, 11, 14, lip, crease, 3);
    ellipse(ctx, 0, 2, 8, 11, interior);
    ellipse(ctx, 1, 8, 5, 3.4, tongue);
  } else if (variant === "fang") {
    shape(ctx, "M-19 6 Q-17 -10 0 -12 Q17 -10 19 6 Q12 12 0 7 Q-12 12 -19 6Z", interior, crease, 4);
    shape(ctx, "M-14 -1 Q0 -11 14 -1 Q0 -3 -14 -1Z M7 -4 L13 -2 L10 5Z", cream, null);
  } else {
    shape(ctx, "M-21 -7 Q0 0 21 -7 Q20 9 12 14 Q0 22 -12 14 Q-20 9 -21 -7Z", interior, crease, 4);
    shape(ctx, "M-17 -5 Q0 1 17 -5 L13 3 Q0 8 -13 3Z", cream, null);
    if (variant === "tongue") {
      shape(ctx, "M-5 7 Q5 1 12 6 Q17 17 8 21 Q-1 24 -5 16Z", tongue, interior, 3);
      shape(ctx, "M4 13 L3 18", null, "#A95270", 2);
    } else {
      shape(ctx, "M-8 12 Q0 7 9 12 Q6 16 0 17 Q-6 16 -8 12Z", tongue, null);
    }
  }
  ctx.restore();
}

function drawBeard(ctx, type, hair) {
  if (type === "none") return;
  const fill = gradient(ctx, hair, 150, 214);
  if (type === "stubble") {
    shape(ctx, "M66 159 Q71 184 90 195 Q105 205 128 206 Q151 205 166 195 Q185 184 190 159 Q184 196 160 209 Q148 215 128 215 Q108 215 96 209 Q72 196 66 159Z", tint(hair, "#AA8066", .58), null);
    for (const [x, y] of [[81,185],[88,194],[101,201],[113,205],[125,209],[140,206],[153,202],[168,192],[176,184]]) {
      ellipse(ctx, x, y, 1.8, 1.8, hair);
    }
    return;
  }

  if (type === "full") {
    shape(ctx, "M62 149 Q78 159 84 179 Q99 196 119 190 Q128 187 137 190 Q157 196 172 179 Q178 159 194 149 Q194 185 173 204 Q153 221 128 222 Q103 221 83 204 Q62 185 62 149Z", fill, ink, 5);
    shape(ctx, "M92 200 Q105 211 116 211 M140 211 Q151 211 164 200", null, "#ffffff36", 3.5);
  } else if (type === "goatee") {
    shape(ctx, "M107 190 Q128 202 149 190 Q148 211 128 218 Q108 211 107 190Z", fill, ink, 4);
  }

  if (type === "mustache" || type === "full") {
    shape(ctx, "M128 161 Q120 148 111 155 Q104 161 97 158 Q101 170 113 169 Q121 169 128 164 Q135 169 143 169 Q155 170 159 158 Q152 161 145 155 Q136 148 128 161Z", fill, ink, 3.5);
  }
}

export function drawPerson(ctx, person, design) {
  const skin = design.main;
  const hair = design.hairColor;
  drawHairBack(ctx, design.hair, hair);
  drawClothes(ctx, design.clothes, design.clothColor, skin);
  for (const side of [-1, 1]) {
    const ear = 128 + side * 79;
    ellipse(ctx, ear, 139, 16, 20, skinMaterial(ctx, skin, 113, 162), ink, 6);
    shape(ctx, `M${ear - side * 3} 131 Q${ear + side * 11} 130 ${ear + side * 6} 146`, null, tint(skin, "#5A2D48", .45), 3.7);
  }
  shape(ctx, person.outline, skinMaterial(ctx, skin), ink, 7);
  ctx.save();
  ctx.clip(new Path2D(person.outline));
  glow(ctx, 101, 88, 59, 57, "#FFEDD2", .24);
  glow(ctx, 73, 158, 28, 23, "#F66481", .48);
  glow(ctx, 183, 158, 28, 23, "#F66481", .48);
  glow(ctx, 137, 182, 47, 33, "#FFB9A1", .18);
  shape(ctx, "M51 130 Q51 176 78 193 Q112 215 145 210 Q186 201 201 168 Q191 206 148 217 Q95 224 66 198 Q48 181 51 130Z", "#7C3E653A", null);
  ctx.restore();
  shape(ctx, "M72 106 Q80 91 98 88", null, "#FFF0DA86", 3.5);
  for (const side of [-1, 1]) {
    const cheekX = 128 + 49 * side;
    shape(ctx, `M${cheekX-4} 161 l2 -2 m4 4 l4 -3`, null, "#FFDEC290", 2.3);
  }

  drawPersonEyes(ctx, person, design);
  shape(ctx, "M123 146 Q128 142 133 147 Q130 154 126 152", tint(skin, "#A95C67", .21), tint(skin, "#55283E", .35), 2.8);
  shape(ctx, "M125 146 Q128 144 130 146", null, "#FFF1DCB0", 2.2);

  drawBeard(ctx, design.beard, hair);
  drawPersonMouth(ctx, person.face, design.mouth, skin);
  drawHairFront(ctx, design.hair, hair);
}

export function drawPersonGesture(ctx, style, skin) {
  if (style === "none") return;
  const fill = gradient(ctx, skin, 132, 224);
  switch (style) {
    case "wave":
      shape(ctx, "M188 201 Q180 193 181 180 L181 163 Q181 157 186 157 Q191 157 193 164 L194 144 Q194 137 199 137 Q205 137 205 144 L205 155 L209 133 Q211 127 216 129 Q221 130 220 137 L218 155 L223 140 Q226 135 230 138 Q234 140 232 146 L228 166 L232 159 Q236 155 239 159 Q242 163 237 175 L230 194 Q225 210 210 214 Q197 215 188 201Z", fill, ink, 5.5);
      shape(ctx, "M195 180 Q201 171 211 174 M229 121 L234 113 M238 134 L246 130", null, tint(skin, "#3e263b", .57), 3.5);
      break;
    case "peace":
      shape(ctx, "M183 200 Q176 187 180 173 Q181 168 187 168 L187 143 Q187 133 193 133 Q199 133 200 141 L202 157 L210 140 Q215 132 220 136 Q225 139 221 147 L214 167 Q225 168 227 178 L223 199 Q221 214 204 217 Q191 218 183 200Z", fill, ink, 5.5);
      shape(ctx, "M188 174 Q195 177 194 185 M200 174 L212 174 M198 187 Q206 182 216 186", null, tint(skin, "#3e263b", .57), 3.5);
      break;
    case "cheek":
      shape(ctx, "M171 202 Q164 192 172 182 L177 172 Q178 167 182 166 Q186 166 187 170 L190 159 Q193 154 197 157 Q201 159 199 165 L203 161 Q207 159 210 163 Q213 166 209 171 L207 178 Q215 175 219 181 Q223 185 218 192 L211 201 Q202 217 183 215Z", fill, ink, 5.5);
      shape(ctx, "M184 189 Q191 183 204 185", null, tint(skin, "#3e263b", .57), 3.5);
      break;
    case "thumb":
      shape(ctx, "M182 201 Q178 191 183 183 Q189 177 198 174 Q202 168 201 156 Q201 149 206 148 Q213 148 215 155 Q218 162 215 170 L226 170 Q235 170 237 178 Q238 183 233 187 Q236 192 232 196 Q235 201 230 205 Q227 215 211 215 L193 214 Q185 213 182 201Z", fill, ink, 5.5);
      shape(ctx, "M217 184 L230 184 M216 193 L230 193 M215 201 L228 201", null, tint(skin, "#3e263b", .57), 3.3);
      break;
  }
}
