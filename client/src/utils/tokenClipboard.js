/**
 * Pure helpers for copying and pasting adversary/NPC tokens on the RPG VTT.
 */

/**
 * Returns true for adversary/NPC tokens (excludes linked PCs and mounts/vehicles).
 *
 * @param {Object} token
 * @returns {boolean}
 */
export function isCopyableAdversaryToken(token) {
  return Boolean(token && !token.character_id && !token.vehicle_data);
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Computes the next sequential name when pasting an adversary copy onto a map.
 *
 * Examples:
 * - "Dawn Elf Outrider #1" with #1..#4 on map -> "Dawn Elf Outrider #5"
 * - "Goblin" with "Goblin" already on map -> "Goblin #2"
 * - "Goblin" on an empty map -> "Goblin"
 *
 * @param {string} sourceName
 * @param {string[]} existingNames
 * @returns {string}
 */
export function getNextAdversaryCopyName(sourceName, existingNames = []) {
  const raw = String(sourceName || 'Adversary').trim() || 'Adversary';
  const numMatch = raw.match(/^(.*?)\s+#(\d+)$/);
  const baseName = (numMatch ? numMatch[1] : raw).trim() || 'Adversary';
  const hadNumber = Boolean(numMatch);

  const exactBasePattern = new RegExp(`^${escapeRegExp(baseName)}$`, 'i');
  const numberedPattern = new RegExp(`^${escapeRegExp(baseName)}\\s+#(\\d+)$`, 'i');

  let hasExactBase = false;
  let maxNum = 0;

  for (const name of existingNames) {
    if (typeof name !== 'string') continue;
    const trimmed = name.trim();
    if (exactBasePattern.test(trimmed)) {
      hasExactBase = true;
    }
    const m = trimmed.match(numberedPattern);
    if (m) {
      const n = parseInt(m[1], 10);
      if (Number.isFinite(n) && n > maxNum) {
        maxNum = n;
      }
    }
  }

  if (!hadNumber && !hasExactBase && maxNum === 0) {
    return baseName;
  }

  const nextNum = Math.max(maxNum + 1, hasExactBase ? 2 : 1);
  return `${baseName} #${nextNum}`;
}

function boxesOverlap(ax, ay, aSize, bx, by, bSize) {
  return ax < bx + bSize && ax + aSize > bx && ay < by + bSize && ay + aSize > by;
}

function clampCoord(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function roundTwo(val) {
  const r = Math.round(val * 100) / 100;
  return r === 0 ? 0 : r;
}

/**
 * Finds the nearest non-overlapping placement coordinates around `(targetX, targetY)`.
 *
 * @param {Object} params
 * @returns {{ x: number, y: number }}
 */
export function findOpenPasteCoords({
  mapWidth = 20,
  mapHeight = 20,
  existingTokens = [],
  targetX = 0,
  targetY = 0,
  size = 1,
  snapToGrid = true,
}) {
  const safeW = Math.max(1, Number(mapWidth) || 20);
  const safeH = Math.max(1, Number(mapHeight) || 20);
  const tokenSize = Math.max(1, Math.min(10, Math.round(Number(size) || 1)));
  const maxX = Math.max(0, safeW - tokenSize);
  const maxY = Math.max(0, safeH - tokenSize);

  const normalizedExisting = (existingTokens || []).map((t) => ({
    x: Number(t.x) || 0,
    y: Number(t.y) || 0,
    size: Number(t.size) || 1,
  }));

  if (snapToGrid) {
    const startX = clampCoord(Math.round(Number(targetX) || 0), 0, maxX);
    const startY = clampCoord(Math.round(Number(targetY) || 0), 0, maxY);

    const isFree = (cx, cy) =>
      cx >= 0 &&
      cx <= maxX &&
      cy >= 0 &&
      cy <= maxY &&
      !normalizedExisting.some((t) => boxesOverlap(cx, cy, tokenSize, t.x, t.y, t.size));

    if (isFree(startX, startY)) {
      return { x: startX, y: startY };
    }

    const maxRadius = Math.max(safeW, safeH);
    for (let r = 1; r <= maxRadius; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
          const cx = startX + dx;
          const cy = startY + dy;
          if (isFree(cx, cy)) {
            return { x: cx, y: cy };
          }
        }
      }
    }

    return { x: startX, y: startY };
  }

  // Free-move placement: allow exact drop coordinates unless practically on top of another token
  const baseX = roundTwo(clampCoord(Number(targetX) || 0, 0, maxX));
  const baseY = roundTwo(clampCoord(Number(targetY) || 0, 0, maxY));

  const isFreeContinuous = (cx, cy) =>
    cx >= 0 &&
    cx <= maxX &&
    cy >= 0 &&
    cy <= maxY &&
    !normalizedExisting.some((t) => Math.hypot(cx - t.x, cy - t.y) < 0.35);

  if (isFreeContinuous(baseX, baseY)) {
    return { x: baseX, y: baseY };
  }

  const maxRings = Math.max(safeW, safeH) * 2;
  for (let r = 1; r <= maxRings; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
        const cx = roundTwo(baseX + dx * 0.5);
        const cy = roundTwo(baseY + dy * 0.5);
        if (isFreeContinuous(cx, cy)) {
          return { x: cx, y: cy };
        }
      }
    }
  }

  return { x: baseX, y: baseY };
}

/**
 * Builds a clean POST /api/tokens payload for a newly pasted adversary copy.
 * Restores full HP/ESS and clears combat conditions & status effects.
 *
 * @param {Object} params
 * @returns {Object}
 */
export function buildAdversaryPastePayload({ sourceToken, mapId, x, y, name }) {
  const maxHpRaw = sourceToken.max_hp ?? sourceToken.template?.hp_max ?? null;
  const maxHp = maxHpRaw !== null && maxHpRaw !== undefined && Number.isFinite(Number(maxHpRaw))
    ? Math.round(Number(maxHpRaw))
    : null;

  const essRaw = sourceToken.template?.system_data?.ess_max ?? sourceToken.ess_current ?? null;
  const essCurrent = essRaw !== null && essRaw !== undefined && Number.isFinite(Number(essRaw))
    ? Math.round(Number(essRaw))
    : null;

  return {
    map_id: mapId,
    character_id: null,
    template_id: sourceToken.template_id || sourceToken.template?.template_id || null,
    name,
    color: sourceToken.color || '#666666',
    avatar_url: sourceToken.avatar_url || '',
    x,
    y,
    size: Number(sourceToken.size) || 1,
    max_hp: maxHp,
    current_hp: maxHp,
    ess_current: essCurrent,
    conditions: [],
    status_effects: [],
    layer: sourceToken.layer || 'character',
    rotation: Number(sourceToken.rotation) || 0,
    current_speed: Number(sourceToken.current_speed) || 0,
  };
}
