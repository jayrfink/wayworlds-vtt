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
 */
function drawPaintbrushedStroke(ctx, x1, y1, x2, y2, radius, curveOffset) {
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
  ctx.fillStyle = 'rgba(74, 8, 22, 0.92)';
  ctx.fill();

  if (typeof ctx.stroke === 'function') {
    const bristles = [
      { tStart: 0.02, tEnd: 0.97, offset: -0.032, widthScale: 0.045, color: 'rgba(48, 4, 14, 0.78)' },
      { tStart: 0.04, tEnd: 0.93, offset: 0.028, widthScale: 0.035, color: 'rgba(92, 12, 28, 0.65)' },
      { tStart: 0.08, tEnd: 0.99, offset: 0.006, widthScale: 0.03, color: 'rgba(60, 6, 18, 0.60)' },
    ];
    ctx.lineCap = 'round';
    for (const bristle of bristles) {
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
 * Renders a dark maroon paintbrushed "X" strictly inside the token's inner border.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} cx
 * @param {number} cy
 * @param {number} radius
 */
function drawDeadBrushX(ctx, cx, cy, radius) {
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
    radius * 0.04
  );
  drawPaintbrushedStroke(
    ctx,
    cx + radius * 0.47,
    cy - radius * 0.49,
    cx - radius * 0.49,
    cy + radius * 0.46,
    radius,
    -radius * 0.045
  );

  ctx.restore();
}

/**
 * Renders the red damage/wound overlay inside the token's circular bounds.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {'dead' | 'critical' | 'bloodied' | null} state
 * @param {number} cx
 * @param {number} cy
 * @param {number} radius
 */
export function drawTokenDamageOverlay(ctx, state, cx, cy, radius) {
  if (!ctx || !state) return;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  const bottomY = cy + radius;

  if (state === 'dead') {
    ctx.fillStyle = 'rgba(230, 15, 15, 0.62)';
    ctx.fill();
    drawDeadBrushX(ctx, cx, cy, radius);
  } else if (state === 'critical') {
    const endY = cy - radius * 0.65;
    const grad = ctx.createLinearGradient(cx, bottomY, cx, endY);
    grad.addColorStop(0, 'rgba(255, 20, 20, 0.78)');
    grad.addColorStop(0.7, 'rgba(255, 20, 20, 0.42)');
    grad.addColorStop(1, 'rgba(255, 20, 20, 0)');
    ctx.fillStyle = grad;
    ctx.fill();
  } else if (state === 'bloodied') {
    const endY = cy - radius * 0.1;
    const grad = ctx.createLinearGradient(cx, bottomY, cx, endY);
    grad.addColorStop(0, 'rgba(255, 25, 25, 0.68)');
    grad.addColorStop(0.6, 'rgba(255, 25, 25, 0.30)');
    grad.addColorStop(1, 'rgba(255, 25, 25, 0)');
    ctx.fillStyle = grad;
    ctx.fill();
  }

  ctx.restore();
}
