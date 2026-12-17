/**
 * Determines the damage/wound red overlay tier for an RPG VTT token.
 *
 * @param {Object} token
 * @returns {'dead' | 'critical' | 'bloodied' | null}
 */
export function getTokenDamageOverlayState(token) {
  if (!token || token.vehicle_data) return null;

  const hasMaxHp =
    token.max_hp !== null &&
    token.max_hp !== undefined &&
    token.max_hp !== '' &&
    Number(token.max_hp) > 0;
  const hasCurHp =
    token.current_hp !== null &&
    token.current_hp !== undefined &&
    token.current_hp !== '';

  if (hasMaxHp && hasCurHp) {
    const cur = Number(token.current_hp);
    const max = Number(token.max_hp);
    if (Number.isFinite(cur) && Number.isFinite(max) && max > 0) {
      if (cur <= 0) return 'dead';
      const ratio = cur / max;
      if (ratio < 0.2) return 'critical';
      if (ratio < 0.5) return 'bloodied';
    }
  }

  const isWoundedEntry = (val) => {
    if (typeof val !== 'string') return false;
    const lower = val.trim().toLowerCase();
    return lower === 'wounded' || lower === '🩸';
  };

  const parseList = (val) => {
    if (Array.isArray(val)) return val;
    if (typeof val === 'string') {
      try {
        const parsed = JSON.parse(val);
        if (Array.isArray(parsed)) return parsed;
      } catch {}
    }
    return [];
  };

  const statusEffects = parseList(token.status_effects);
  const conditions = parseList(token.conditions);

  if (statusEffects.some(isWoundedEntry) || conditions.some(isWoundedEntry)) {
    return 'bloodied';
  }

  return null;
}

const ADVERSARY_X_PALETTE = {
  main: 'rgba(74, 8, 22, 0.92)',
  bristles: [
    { tStart: 0.02, tEnd: 0.97, offset: -0.032, widthScale: 0.045, color: 'rgba(48, 4, 14, 0.78)' },
    { tStart: 0.04, tEnd: 0.93, offset: 0.028, widthScale: 0.035, color: 'rgba(92, 12, 28, 0.65)' },
    { tStart: 0.08, tEnd: 0.99, offset: 0.006, widthScale: 0.03, color: 'rgba(60, 6, 18, 0.60)' },
  ],
};

const PLAYER_X_PALETTE = {
  main: 'rgba(42, 45, 50, 0.94)',
  bristles: [
    { tStart: 0.02, tEnd: 0.97, offset: -0.032, widthScale: 0.045, color: 'rgba(24, 26, 30, 0.80)' },
    { tStart: 0.04, tEnd: 0.93, offset: 0.028, widthScale: 0.035, color: 'rgba(68, 72, 78, 0.68)' },
    { tStart: 0.08, tEnd: 0.99, offset: 0.006, widthScale: 0.03, color: 'rgba(34, 36, 40, 0.62)' },
  ],
};

/**
 * Draws a tapered hand-brushed stroke with dry-brush bristle streaks along a subtle curve.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x1
 * @param {number} y1
 * @param {number} x2
 * @param {number} y2
 * @param {number} radius
 * @param {number} curveOffset
 * @param {{ main: string, bristles: Array }} [palette]
 */
function drawPaintbrushedStroke(ctx, x1, y1, x2, y2, radius, curveOffset, palette = ADVERSARY_X_PALETTE) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len <= 0) return;

  const nx = -dy / len;
  const ny = dx / len;
  const ctrlX = (x1 + x2) / 2 + nx * curveOffset;
  const ctrlY = (y1 + y2) / 2 + ny * curveOffset;

  const pointAt = (t) => {
    const mt = 1 - t;
    return {
      x: mt * mt * x1 + 2 * mt * t * ctrlX + t * t * x2,
      y: mt * mt * y1 + 2 * mt * t * ctrlY + t * t * y2,
    };
  };

  const steps = 14;
  const leftEdge = [];
  const rightEdge = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const pt = pointAt(t);
    const halfW =
      radius *
      (0.065 * (1 - t) +
        0.04 * t +
        0.055 * Math.sin(t * Math.PI) +
        0.012 * Math.sin(t * Math.PI * 3));
    leftEdge.push({ x: pt.x + nx * halfW, y: pt.y + ny * halfW });
    rightEdge.push({ x: pt.x - nx * halfW, y: pt.y - ny * halfW });
  }

  ctx.beginPath();
  ctx.moveTo(leftEdge[0].x, leftEdge[0].y);
  for (let i = 1; i < leftEdge.length; i++) {
    ctx.lineTo(leftEdge[i].x, leftEdge[i].y);
  }
  for (let i = rightEdge.length - 1; i >= 0; i--) {
    ctx.lineTo(rightEdge[i].x, rightEdge[i].y);
  }
  if (typeof ctx.closePath === 'function') {
    ctx.closePath();
  }
  ctx.fillStyle = palette.main;
  ctx.fill();

  if (typeof ctx.stroke === 'function') {
    ctx.lineCap = 'round';
    for (const bristle of palette.bristles) {
      ctx.beginPath();
      const bSteps = 8;
      for (let i = 0; i <= bSteps; i++) {
        const t = bristle.tStart + (bristle.tEnd - bristle.tStart) * (i / bSteps);
        const pt = pointAt(t);
        const bx = pt.x + nx * (radius * bristle.offset);
        const by = pt.y + ny * (radius * bristle.offset);
        if (i === 0) {
          ctx.moveTo(bx, by);
        } else {
          ctx.lineTo(bx, by);
        }
      }
      ctx.strokeStyle = bristle.color;
      ctx.lineWidth = Math.max(0.6, radius * bristle.widthScale);
      ctx.stroke();
    }
  }
}

/**
 * Renders a dark maroon (adversary) or dark grey (player) paintbrushed "X" strictly inside the token's inner border.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} cx
 * @param {number} cy
 * @param {number} radius
 * @param {{ main: string, bristles: Array }} [palette]
 */
function drawDeadBrushX(ctx, cx, cy, radius, palette = ADVERSARY_X_PALETTE) {
  if (typeof ctx.moveTo !== 'function' || typeof ctx.lineTo !== 'function') return;

  const innerClipRadius = Math.max(1, radius - 2);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, innerClipRadius, 0, Math.PI * 2);
  ctx.clip();

  drawPaintbrushedStroke(
    ctx,
    cx - radius * 0.48,
    cy - radius * 0.47,
    cx + radius * 0.49,
    cy + radius * 0.48,
    radius,
    radius * 0.04,
    palette
  );
  drawPaintbrushedStroke(
    ctx,
    cx + radius * 0.47,
    cy - radius * 0.49,
    cx - radius * 0.49,
    cy + radius * 0.46,
    radius,
    -radius * 0.045,
    palette
  );

  ctx.restore();
}

/**
 * Renders the damage/wound red (or wine-red for player tokens) overlay inside the token's circular bounds.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {'dead' | 'critical' | 'bloodied' | null} state
 * @param {number} cx
 * @param {number} cy
 * @param {number} radius
 * @param {{ isPlayer?: boolean }} [options]
 */
export function drawTokenDamageOverlay(ctx, state, cx, cy, radius, options = {}) {
  if (!ctx || !state) return;

  const isPlayer = Boolean(options?.isPlayer);

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  const bottomY = cy + radius;

  if (state === 'dead') {
    ctx.fillStyle = isPlayer ? 'rgba(138, 16, 48, 0.64)' : 'rgba(184, 16, 32, 0.63)';
    ctx.fill();
    drawDeadBrushX(ctx, cx, cy, radius, isPlayer ? PLAYER_X_PALETTE : ADVERSARY_X_PALETTE);
  } else if (state === 'critical') {
    const endY = cy - radius * 0.65;
    const grad = ctx.createLinearGradient(cx, bottomY, cx, endY);
    if (isPlayer) {
      grad.addColorStop(0, 'rgba(152, 18, 52, 0.80)');
      grad.addColorStop(0.7, 'rgba(152, 18, 52, 0.44)');
      grad.addColorStop(1, 'rgba(152, 18, 52, 0)');
    } else {
      grad.addColorStop(0, 'rgba(204, 19, 36, 0.79)');
      grad.addColorStop(0.7, 'rgba(204, 19, 36, 0.43)');
      grad.addColorStop(1, 'rgba(204, 19, 36, 0)');
    }
    ctx.fillStyle = grad;
    ctx.fill();
  } else if (state === 'bloodied') {
    const endY = cy - radius * 0.1;
    const grad = ctx.createLinearGradient(cx, bottomY, cx, endY);
    if (isPlayer) {
      grad.addColorStop(0, 'rgba(158, 22, 56, 0.70)');
      grad.addColorStop(0.6, 'rgba(158, 22, 56, 0.32)');
      grad.addColorStop(1, 'rgba(158, 22, 56, 0)');
    } else {
      grad.addColorStop(0, 'rgba(206, 24, 40, 0.69)');
      grad.addColorStop(0.6, 'rgba(206, 24, 40, 0.31)');
      grad.addColorStop(1, 'rgba(206, 24, 40, 0)');
    }
    ctx.fillStyle = grad;
    ctx.fill();
  }

  ctx.restore();
}
