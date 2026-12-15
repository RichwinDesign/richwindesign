export const ink = "#21162f";
export const cream = "#fff4fb";

export function shape(ctx, commands, fill, stroke = ink, width = 8) {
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

export function ellipse(ctx, x, y, rx, ry, fill, stroke, width = 6) {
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

export function tint(color, target, amount) {
  const colorValue = Number.parseInt(color.slice(1), 16);
  const targetValue = Number.parseInt(target.slice(1), 16);
  const channels = [16, 8, 0].map((shift) => {
    const from = (colorValue >> shift) & 255;
    const to = (targetValue >> shift) & 255;
    return Math.round(from + (to - from) * amount);
  });
  return "rgb(" + channels.join(", ") + ")";
}

export function gradient(ctx, color, from = 40, to = 212) {
  const paint = ctx.createLinearGradient(64, from, 196, to);
  paint.addColorStop(0, tint(color, "#ffffff", 0.21));
  paint.addColorStop(0.58, color);
  paint.addColorStop(1, tint(color, "#37244e", 0.35));
  return paint;
}

export function sparkle(ctx, x, y, radius, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(radius / 16, radius / 16);
  shape(ctx, "M0 -16 Q4 -4 16 0 Q4 4 0 16 Q-4 4 -16 0 Q-4 -4 0 -16Z", fill, ink, 3.5);
  ctx.restore();
}

