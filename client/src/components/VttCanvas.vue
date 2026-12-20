<template>
  <div
    ref="containerRef"
    class="vtt-canvas-container"
    :class="{ 'cursor-pan': isPanning || activeTool === 'pan', 'cursor-measure': activeTool === 'measure', 'cursor-ping': activeTool === 'ping', 'cursor-fog': activeTool === 'fog_erase' }"
    @mousedown="onMouseDown"
    @mousemove="onMouseMove"
    @mouseup="onMouseUp"
    @mouseleave="onMouseLeave"
    @wheel.prevent="onWheel"
    @dblclick="onDoubleClick"
  >
    <canvas ref="canvasRef"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, computed } from 'vue';
import { socket } from '../services/socket.js';
import { getTokenDamageOverlayState, drawTokenDamageOverlay } from '../utils/tokenDamageOverlay.js';
import { drawAllPings, isPingDismissHit } from '../utils/pingRenderer.js';
import {
  clampEraserCells,
  createFogStamp,
  normalizeFogData,
  shouldAddFogStamp,
  appendFogStamps,
  traceFogStamp,
  drawFogLayer,
  resolveVttBackdropColor,
} from '../utils/fogOfWar.js';

const props = defineProps({
  map: {
    type: Object,
    default: null,
  },
  tokens: {
    type: Array,
    default: () => [],
  },
  pings: {
    type: [Array, Object],
    default: () => [],
  },
  activeTool: {
    type: String,
    default: 'select', // 'select', 'pan', 'measure', 'ping', 'fog_erase'
  },
  zoomLevel: {
    type: Number,
    default: 1.0,
  },
  panX: {
    type: Number,
    default: 50,
  },
  panY: {
    type: Number,
    default: 50,
  },
  isGm: {
    type: Boolean,
    default: false,
  },
  selectedTokenId: {
    type: [Number, String],
    default: null,
  },
  selectedTokenIds: {
    type: Array,
    default: () => [],
  },
  fogEraser: {
    type: Object,
    default: () => ({ shape: 'circle', size: 3 }),
  },
  snapToGrid: {
    type: Boolean,
    default: true,
  },
});

const emit = defineEmits([
  'update:zoomLevel',
  'update:panX',
  'update:panY',
  'token-moved',
  'tokens-moved',
  'token-selected',
  'tokens-selected',
  'token-dblclick',
  'tokens-updated',
  'map-updated',
  'ping-update',
  'ping-dismiss',
  'fog-changed',
]);

const containerRef = ref(null);
const canvasRef = ref(null);

// Animation loop handle & dirty flag
let animationFrameId = null;
let needsRender = false;

function requestRender() {
  needsRender = true;
  if (!animationFrameId) {
    animationFrameId = requestAnimationFrame(() => {
      animationFrameId = null;
      if (needsRender) {
        needsRender = false;
        drawCanvas();
      }
    });
  }
}

// Canvas transform & interaction state
const panX = ref(props.panX);
const panY = ref(props.panY);

watch(() => props.panX, (val) => {
  if (typeof val === 'number' && val !== panX.value) {
    panX.value = val;
    requestRender();
  }
});
watch(() => props.panY, (val) => {
  if (typeof val === 'number' && val !== panY.value) {
    panY.value = val;
    requestRender();
  }
});
watch(() => props.zoomLevel, () => {
  requestRender();
});
watch(() => props.tokens, () => {
  requestRender();
}, { deep: true });
watch(() => props.map, () => {
  requestRender();
}, { deep: true });
watch(() => props.selectedTokenId, () => {
  requestRender();
});

// Fog of War eraser state (GM only)
const isErasingFog = ref(false);
const pendingFogStamps = ref([]);
const fogHoverWorld = ref(null);
let fogScratchCanvas = null;

watch(() => props.fogEraser, () => {
  requestRender();
}, { deep: true });

// Ping state & animation
const isPingDragging = ref(false);
let lastPingPos = { x: 0, y: 0 };
let lastPingEmitTime = 0;
let pingAnimFrameId = null;

const hasActivePings = computed(() => {
  if (!props.pings) return false;
  if (Array.isArray(props.pings)) return props.pings.length > 0;
  if (typeof props.pings === 'object') return Object.keys(props.pings).length > 0;
  return false;
});

function updatePingAnimation() {
  if (hasActivePings.value) {
    if (!pingAnimFrameId) {
      const loop = () => {
        if (!hasActivePings.value) {
          pingAnimFrameId = null;
          requestRender();
          return;
        }
        drawCanvas();
        pingAnimFrameId = requestAnimationFrame(loop);
      };
      pingAnimFrameId = requestAnimationFrame(loop);
    }
  } else {
    if (pingAnimFrameId) {
      cancelAnimationFrame(pingAnimFrameId);
      pingAnimFrameId = null;
      requestRender();
    }
  }
}

watch(
  () => props.pings,
  () => {
    updatePingAnimation();
    requestRender();
  },
  { deep: true }
);

const isPanning = ref(false);
const panStart = { x: 0, y: 0 };
const isSpacePressed = ref(false);
let hoverWorldPos = null;

// Multi-selection state
const localSelectedTokenIds = ref([]);
const isMarqueeSelecting = ref(false);
const marqueeStart = ref({ x: 0, y: 0 });
const marqueeCurrent = ref({ x: 0, y: 0 });
const marqueeAdditive = ref(false);

// Dragging token state
const draggingToken = ref(null);
const dragCell = ref({ x: 0, y: 0 });
const dragStartCell = ref({ x: 0, y: 0 });
const dragTokensList = ref([]);
const wasGroupClickWithoutShift = ref(false);
const dragStartPointer = ref({ x: 0, y: 0 });
const dragStartScreen = ref({ x: 0, y: 0 });
const dragHasMoved = ref(false);

watch(
  () => props.selectedTokenIds,
  (val) => {
    if (Array.isArray(val)) {
      localSelectedTokenIds.value = [...val];
    }
    requestRender();
  },
  { immediate: true, deep: true }
);

watch(
  () => props.selectedTokenId,
  (val) => {
    if (val != null) {
      if (!localSelectedTokenIds.value.includes(val)) {
        localSelectedTokenIds.value = [val];
      }
    } else if (localSelectedTokenIds.value.length <= 1) {
      localSelectedTokenIds.value = [];
    }
    requestRender();
  },
  { immediate: true }
);

function isTokenSelected(tokenId) {
  return localSelectedTokenIds.value.includes(tokenId) || tokenId === props.selectedTokenId;
}

function isTokenBeingDragged(tokenId) {
  if (dragTokensList.value.some((dt) => dt.id === tokenId)) return true;
  if (draggingToken.value && draggingToken.value.id === tokenId) return true;
  return false;
}

function getGroupDeltas(deltaX, deltaY) {
  if (!dragTokensList.value.length) return { deltaX, deltaY };
  let minDx = -Infinity;
  let maxDx = Infinity;
  let minDy = -Infinity;
  let maxDy = Infinity;

  for (const dt of dragTokensList.value) {
    minDx = Math.max(minDx, -dt.origX);
    maxDx = Math.min(maxDx, mapCols.value - dt.size - dt.origX);
    minDy = Math.max(minDy, -dt.origY);
    maxDy = Math.min(maxDy, mapRows.value - dt.size - dt.origY);
  }

  if (minDx > maxDx) {
    minDx = -Infinity;
    maxDx = Infinity;
  }
  if (minDy > maxDy) {
    minDy = -Infinity;
    maxDy = Infinity;
  }

  const unifiedDx = Math.max(minDx, Math.min(maxDx, deltaX));
  const unifiedDy = Math.max(minDy, Math.min(maxDy, deltaY));
  return { deltaX: unifiedDx, deltaY: unifiedDy };
}

// Ruler state
const rulerStart = ref(null);
const rulerEnd = ref(null);
const isMeasuring = ref(false);

// Image cache
const imageCache = new Map();

function getCachedImage(url) {
  if (!url) return null;
  if (imageCache.has(url)) {
    const cached = imageCache.get(url);
    return cached.loaded ? cached.img : null;
  }
  const img = new Image();
  const record = { img, loaded: false };
  imageCache.set(url, record);
  img.onload = () => {
    record.loaded = true;
    requestRender();
  };
  img.onerror = () => {
    imageCache.delete(url);
  };
  img.src = url;
  return null;
}

function handleAssetRenamed({ oldUrl, newUrl }) {
  for (const [key, cached] of Array.from(imageCache.entries())) {
    if (key === oldUrl || key.split('?')[0] === oldUrl) {
      imageCache.delete(key);
      const query = key.includes('?') ? '?' + key.split('?')[1] : '';
      if (newUrl) {
        imageCache.set(newUrl + query, cached);
      }
    }
  }
  if (props.tokens && Array.isArray(props.tokens)) {
    let changed = false;
    const updatedTokens = props.tokens.map((t) => {
      if (t.avatar_url === oldUrl) {
        changed = true;
        return { ...t, avatar_url: newUrl };
      } else if (t.avatar_url && t.avatar_url.split('?')[0] === oldUrl) {
        changed = true;
        const query = t.avatar_url.includes('?') ? '?' + t.avatar_url.split('?')[1] : '';
        return { ...t, avatar_url: newUrl + query };
      }
      return t;
    });
    if (changed) {
      emit('tokens-updated', updatedTokens);
    }
  }
  requestRender();
}

function handleAssetDeleted({ url }) {
  for (const key of Array.from(imageCache.keys())) {
    if (key === url || key.split('?')[0] === url) {
      imageCache.delete(key);
    }
  }
  if (props.tokens && Array.isArray(props.tokens)) {
    let changed = false;
    const updatedTokens = props.tokens.map((t) => {
      if (t.avatar_url === url || (t.avatar_url && t.avatar_url.split('?')[0] === url)) {
        changed = true;
        return { ...t, avatar_url: '' };
      }
      return t;
    });
    if (changed) {
      emit('tokens-updated', updatedTokens);
    }
  }
  requestRender();
}

function handleMapAssetRenamed({ oldUrl, newUrl }) {
  for (const [key, cached] of Array.from(imageCache.entries())) {
    if (key === oldUrl || key.split('?')[0] === oldUrl) {
      imageCache.delete(key);
      const query = key.includes('?') ? '?' + key.split('?')[1] : '';
      if (newUrl) imageCache.set(newUrl + query, cached);
    }
  }
  if (props.map) {
    if (props.map.background_url === oldUrl) {
      emit('map-updated', { ...props.map, background_url: newUrl });
    } else if (props.map.background_url && props.map.background_url.split('?')[0] === oldUrl) {
      const query = props.map.background_url.includes('?') ? '?' + props.map.background_url.split('?')[1] : '';
      emit('map-updated', { ...props.map, background_url: newUrl + query });
    }
  }
  requestRender();
}

function handleMapAssetDeleted({ url }) {
  for (const key of Array.from(imageCache.keys())) {
    if (key === url || key.split('?')[0] === url) {
      imageCache.delete(key);
    }
  }
  if (props.map && (props.map.background_url === url || (props.map.background_url && props.map.background_url.split('?')[0] === url))) {
    emit('map-updated', { ...props.map, background_url: '' });
  }
  requestRender();
}

// Helpers
const gridPx = computed(() => props.map?.grid_size || 40);
const mapCols = computed(() => props.map?.width || 20);
const mapRows = computed(() => props.map?.height || 20);

function roundCoord(val) {
  const r = Math.round(val * 100) / 100;
  return r === 0 ? 0 : r;
}

function findHitTokenAtWorld(worldPos) {
  const gx = worldPos.x / gridPx.value;
  const gy = worldPos.y / gridPx.value;
  const hitTestOrder = [...props.tokens].sort((a, b) => {
    const sizeA = Number(a.size) || 1;
    const sizeB = Number(b.size) || 1;
    return sizeA - sizeB;
  });
  return (
    hitTestOrder.find((t) => {
      if (t.layer === 'gm' && !props.isGm) return false;
      const tx = Number(t.x) || 0;
      const ty = Number(t.y) || 0;
      const size = Number(t.size) || 1;
      return gx >= tx && gx < tx + size && gy >= ty && gy < ty + size;
    }) || null
  );
}

function getCellFromWorld(wx, wy) {
  const mapW = mapCols.value * gridPx.value;
  const mapH = mapRows.value * gridPx.value;
  if (wx < 0 || wy < 0 || wx >= mapW || wy >= mapH) {
    return null;
  }
  const cx = Math.floor(wx / gridPx.value);
  const cy = Math.floor(wy / gridPx.value);
  return {
    x: Math.max(0, Math.min(mapCols.value - 1, cx)),
    y: Math.max(0, Math.min(mapRows.value - 1, cy)),
  };
}

function getWorldFromScreen(sx, sy) {
  if (!canvasRef.value) return { x: 0, y: 0 };
  const rect = canvasRef.value.getBoundingClientRect();
  const mouseX = sx - rect.left;
  const mouseY = sy - rect.top;
  return {
    x: (mouseX - panX.value) / props.zoomLevel,
    y: (mouseY - panY.value) / props.zoomLevel,
  };
}

// Resize canvas
function resizeCanvas() {
  if (!containerRef.value || !canvasRef.value) return;
  const rect = containerRef.value.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const dpr = typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1;
  const nextW = Math.round(rect.width * dpr);
  const nextH = Math.round(rect.height * dpr);
  if (canvasRef.value.width === nextW && canvasRef.value.height === nextH) return;
  canvasRef.value.width = Math.round(rect.width * dpr);
  canvasRef.value.height = Math.round(rect.height * dpr);
  canvasRef.value.style.width = `${rect.width}px`;
  canvasRef.value.style.height = `${rect.height}px`;
  drawCanvas();
}

function startRenderLoop() {
  requestRender();
}

function stopRenderLoop() {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
  if (pingAnimFrameId) {
    cancelAnimationFrame(pingAnimFrameId);
    pingAnimFrameId = null;
  }
  needsRender = false;
}

// Canvas rendering
function drawCanvas() {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1;
  const width = canvas.width;
  const height = canvas.height;

  // Clear canvas buffer
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, width, height);

  if (!props.map) {
    // Render blank background when no map is active
    ctx.fillStyle = '#0d1117';
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#8b949e';
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center';
    const cssW = width / dpr;
    const cssH = height / dpr;
    ctx.fillText('No Active Map Loaded. Select or Create a Map in GM Panel.', cssW / 2, cssH / 2);
    ctx.restore();
    return;
  }

  const mapW = mapCols.value * gridPx.value;
  const mapH = mapRows.value * gridPx.value;

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.translate(panX.value, panY.value);
  ctx.scale(props.zoomLevel, props.zoomLevel);

  // 1. Draw Map Background
  drawBackground(ctx, mapW, mapH);

  // 2. Draw Grid Lines
  drawGrid(ctx, mapW, mapH);

  // 3. Draw Tokens
  drawTokens(ctx);

  // 4. Draw Dragging Ghost Token(s)
  if (dragTokensList.value.length > 0 && dragCell.value && dragStartCell.value) {
    const rawDx = dragCell.value.x - dragStartCell.value.x;
    const rawDy = dragCell.value.y - dragStartCell.value.y;
    const { deltaX, deltaY } = getGroupDeltas(rawDx, rawDy);
    const shouldSnap = props.snapToGrid && (rawDx !== 0 || rawDy !== 0);
    for (const dt of dragTokensList.value) {
      const rawTargetX = Math.max(0, Math.min(mapCols.value - dt.size, dt.origX + deltaX));
      const rawTargetY = Math.max(0, Math.min(mapRows.value - dt.size, dt.origY + deltaY));
      const targetCell = {
        x: shouldSnap ? Math.round(rawTargetX) : roundCoord(rawTargetX),
        y: shouldSnap ? Math.round(rawTargetY) : roundCoord(rawTargetY),
      };
      drawGhostToken(ctx, dt.token, targetCell);
    }
  } else if (draggingToken.value) {
    drawGhostToken(ctx, draggingToken.value, dragCell.value);
  }

  // 4b. Draw Fog of War (above tokens so players cannot see hidden areas)
  drawFogOverlay(ctx, mapW, mapH, dpr);

  // 4c. Draw Marquee Selection (above fog for maximum visibility)
  drawMarqueeSelection(ctx);

  // 5. Draw Tactical Pings
  drawAllPings(ctx, props.pings, performance.now());

  // 6. Draw Measurement Ruler
  if (rulerStart.value && rulerEnd.value) {
    drawMeasurementRuler(ctx);
  }

  // 7. Draw GM eraser cursor preview
  drawFogEraserPreview(ctx);

  ctx.restore();
}

function fogEraserSizePx() {
  return clampEraserCells(props.fogEraser?.size) * gridPx.value;
}

function drawFogOverlay(ctx, mapW, mapH, dpr) {
  if (!props.map || !props.map.fog_enabled) return;
  const canvas = canvasRef.value;
  if (!canvas || typeof document === 'undefined') return;
  if (!fogScratchCanvas) fogScratchCanvas = document.createElement('canvas');
  if (fogScratchCanvas.width !== canvas.width) fogScratchCanvas.width = canvas.width;
  if (fogScratchCanvas.height !== canvas.height) fogScratchCanvas.height = canvas.height;

  const stamps = pendingFogStamps.value.length
    ? [...normalizeFogData(props.map.fog_data), ...pendingFogStamps.value]
    : normalizeFogData(props.map.fog_data);

  drawFogLayer({
    ctx,
    scratch: fogScratchCanvas,
    transform: [
      dpr * props.zoomLevel, 0, 0, dpr * props.zoomLevel,
      dpr * panX.value, dpr * panY.value,
    ],
    mapW,
    mapH,
    stamps,
    isGm: props.isGm,
    fogColor: props.isGm ? undefined : resolveVttBackdropColor(containerRef.value),
  });
}

function drawFogEraserPreview(ctx) {
  if (!props.isGm || props.activeTool !== 'fog_erase' || !props.map?.fog_enabled) return;
  if (!fogHoverWorld.value) return;
  const size = fogEraserSizePx();
  ctx.save();
  ctx.beginPath();
  traceFogStamp(ctx, createFogStamp(props.fogEraser?.shape, fogHoverWorld.value.x, fogHoverWorld.value.y, size));
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.fill();
  ctx.lineWidth = Math.max(1, 2 / props.zoomLevel);
  ctx.strokeStyle = '#ffffff';
  ctx.setLineDash([6 / props.zoomLevel, 4 / props.zoomLevel]);
  ctx.stroke();
  ctx.restore();
}

function addFogStampAt(worldPos) {
  const size = fogEraserSizePx();
  const list = pendingFogStamps.value;
  const last = list.length ? list[list.length - 1] : null;
  if (!shouldAddFogStamp(last, worldPos.x, worldPos.y, size)) return;
  list.push(createFogStamp(props.fogEraser?.shape, worldPos.x, worldPos.y, size));
}

function commitFogErase() {
  isErasingFog.value = false;
  if (!pendingFogStamps.value.length) return;
  const next = appendFogStamps(props.map?.fog_data, pendingFogStamps.value);
  pendingFogStamps.value = [];
  emit('fog-changed', next);
  requestRender();
}

function drawBackground(ctx, mapW, mapH) {
  if (!props.map) return;
  const preset = props.map.preset_bg || 'grid_only';
  const customUrl = props.map.background_url;

  if (customUrl) {
    const img = getCachedImage(customUrl);
    if (img) {
      ctx.drawImage(img, 0, 0, mapW, mapH);
      return;
    }
  }

  switch (preset) {
    case 'ship_deck': {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, mapW, mapH);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      for (let x = 0; x < mapW; x += gridPx.value / 2) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, mapH);
        ctx.stroke();
      }
      break;
    }
    case 'badlands_desert': {
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(0, 0, mapW, mapH);
      ctx.fillStyle = '#9a3412';
      for (let x = 10; x < mapW; x += 40) {
        for (let y = 10; y < mapH; y += 40) {
          ctx.beginPath();
          ctx.arc(x, y, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case 'starfield': {
      ctx.fillStyle = '#030712';
      ctx.fillRect(0, 0, mapW, mapH);
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 60; i++) {
        const sx = ((i * 137) % mapW);
        const sy = ((i * 243) % mapH);
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 2) + 1, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'grassland': {
      ctx.fillStyle = '#14532d';
      ctx.fillRect(0, 0, mapW, mapH);
      ctx.fillStyle = '#166534';
      for (let x = 15; x < mapW; x += 30) {
        for (let y = 15; y < mapH; y += 30) {
          ctx.fillRect(x, y, 4, 8);
        }
      }
      break;
    }
    case 'grid_only':
    default: {
      ctx.fillStyle = '#111827';
      ctx.fillRect(0, 0, mapW, mapH);
      break;
    }
  }
}

function drawGrid(ctx, mapW, mapH) {
  if (!props.map) return;
  // Grid lines can be hidden per map; token snapping uses cell coordinates and is unaffected.
  if (props.map.grid_visible === false || props.map.grid_visible === 0) return;
  const gSize = gridPx.value;
  const color = props.map.grid_color || '#333333';

  ctx.strokeStyle = color;
  const lineThickness = Number(props.map.grid_line_width) > 0 ? Number(props.map.grid_line_width) : 1;
  ctx.lineWidth = Math.max(lineThickness, lineThickness / props.zoomLevel);

  ctx.beginPath();
  for (let c = 0; c <= mapCols.value; c++) {
    const x = c * gSize;
    ctx.moveTo(x, 0);
    ctx.lineTo(x, mapH);
  }
  for (let r = 0; r <= mapRows.value; r++) {
    const y = r * gSize;
    ctx.moveTo(0, y);
    ctx.lineTo(mapW, y);
  }
  ctx.stroke();
}

function drawMarqueeSelection(ctx) {
  if (!isMarqueeSelecting.value || !marqueeStart.value || !marqueeCurrent.value) return;
  const minX = Math.min(marqueeStart.value.x, marqueeCurrent.value.x);
  const maxX = Math.max(marqueeStart.value.x, marqueeCurrent.value.x);
  const minY = Math.min(marqueeStart.value.y, marqueeCurrent.value.y);
  const maxY = Math.max(marqueeStart.value.y, marqueeCurrent.value.y);
  const width = maxX - minX;
  const height = maxY - minY;
  if (width < 1 && height < 1) return;

  ctx.save();
  ctx.fillStyle = 'rgba(56, 189, 248, 0.15)';
  ctx.fillRect(minX, minY, width, height);

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = Math.max(1, 1.5 / props.zoomLevel);
  ctx.setLineDash([5 / props.zoomLevel, 3 / props.zoomLevel]);
  ctx.strokeRect(minX, minY, width, height);
  ctx.restore();
}

function drawTokens(ctx) {
  const gSize = gridPx.value;

  // Layering: larger tokens (e.g. vehicles size >= 2) render first (underneath), smaller tokens on top
  const sortedTokens = [...props.tokens].sort((a, b) => {
    const sizeA = Number(a.size) || 1;
    const sizeB = Number(b.size) || 1;
    return sizeB - sizeA;
  });

  sortedTokens.forEach((token) => {
    if (isTokenBeingDragged(token.id)) {
      // Skip drawing normal token if being dragged
      return;
    }
    renderSingleToken(ctx, token, token.x, token.y, gSize, isTokenSelected(token.id));
  });
}

function drawGhostToken(ctx, token, cell) {
  ctx.save();
  ctx.globalAlpha = 0.6;
  renderSingleToken(ctx, token, cell.x, cell.y, gridPx.value, true);
  ctx.restore();
}

function renderSingleToken(ctx, token, cellX, cellY, gSize, isSelected) {
  const size = token.size || 1;
  const px = cellX * gSize;
  const py = cellY * gSize;
  const tokenPx = size * gSize;
  const cx = px + tokenPx / 2;
  const cy = py + tokenPx / 2;
  const radius = tokenPx / 2 - 3;
  const isHiddenGm = token.layer === 'gm';

  ctx.save();
  if (isHiddenGm) {
    ctx.globalAlpha *= 0.55;
  }

  // Selected Token Glow
  if (isSelected) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(192, 192, 192, 0.4)';
    ctx.fill();
    ctx.strokeStyle = '#c0c0c0';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // Token Base Circle
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#1f2937';
  ctx.fill();

  // Avatar Image or Initials
  if (token.avatar_url) {
    const img = getCachedImage(token.avatar_url);
    if (img) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(img, px + 3, py + 3, tokenPx - 6, tokenPx - 6);
      ctx.restore();
    } else {
      drawInitials(ctx, token.name, cx, cy, radius);
    }
  } else {
    drawInitials(ctx, token.name, cx, cy, radius);
  }

  // Damage / Wounded Red Overlay
  const damageOverlayState = getTokenDamageOverlayState(token);
  if (damageOverlayState) {
    drawTokenDamageOverlay(ctx, damageOverlayState, cx, cy, radius, {
      isPlayer: Boolean(token.character_id),
    });
  }

  // Token Colored Ring Border
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = token.color || (token.character_id ? '#52889c' : '#666666');
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();

  // Hidden (GM Layer) Dashed Outer Ring & Badge
  if (isHiddenGm) {
    ctx.save();
    ctx.beginPath();
    ctx.setLineDash([4, 4]);
    ctx.arc(cx, cy, radius + 2, 0, Math.PI * 2);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('🙈', px + 2, py + 2);
    ctx.restore();
  }

  // Status & Tactical Condition Badges (⚡ Stunned, 💀 Unconscious, 🩸 Wounded, 🎯 Pinned, 🛡️ In Cover, 👣 Prone, 🧪 Poisoned, 🔥 Burning)
  const conditionIconMap = {
    stunned: '⚡',
    unconscious: '💀',
    wounded: '🩸',
    pinned: '🎯',
    'in cover': '🛡️',
    incover: '🛡️',
    prone: '👣',
    poisoned: '🧪',
    burning: '🔥',
    damaged: '💥',
    adrift: '🛰️',
    disabled: '⚡',
    '⚡': '⚡',
    '💀': '💀',
    '🩸': '🩸',
    '🎯': '🎯',
    '🛡️': '🛡️',
    '👣': '👣',
    '🧪': '🧪',
    '🔥': '🔥',
    '💥': '💥',
    '🛰️': '🛰️',
  };

  function parseEffectList(val) {
    if (!val) return [];
    if (Array.isArray(val)) return val;
    if (typeof val === 'string' && val.trim()) {
      try {
        const parsed = JSON.parse(val);
        if (Array.isArray(parsed)) return parsed;
      } catch {
        return [val.trim()];
      }
    }
    return [];
  }

  function resolveConditionIcon(item) {
    if (!item || typeof item !== 'string') return '';
    const trimmed = item.trim();
    const emojiMatch = trimmed.match(/^([\uD800-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF]|\p{Extended_Pictographic})/u);
    if (emojiMatch) return emojiMatch[0];
    const key = trimmed.toLowerCase();
    return conditionIconMap[key] || trimmed;
  }

  const combinedEffects = [
    ...parseEffectList(token.status_effects),
    ...parseEffectList(token.conditions),
  ];
  const uniqueIcons = [];
  for (const eff of combinedEffects) {
    const icon = resolveConditionIcon(eff);
    if (icon && !uniqueIcons.includes(icon)) {
      uniqueIcons.push(icon);
    }
  }

  if (uniqueIcons.length > 0) {
    const iconStr = uniqueIcons.join('');
    ctx.save();
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = 1;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(iconStr, px + tokenPx - 2, py + 2);
    ctx.restore();
  }

  // Vehicle Token Overlays (Speed badge & Damage condition icon)
  if (token.vehicle_data) {
    // Damage Condition Indicator (🔥 Burning, ⚠️ Damaged)
    let conditions = token.vehicle_data.damage_conditions;
    if (typeof conditions === 'string') {
      try {
        conditions = JSON.parse(conditions);
      } catch {
        conditions = [];
      }
    }
    conditions = Array.isArray(conditions) ? conditions : [];
    if (conditions.length > 0) {
      const isBurning = conditions.some(
        c => typeof c === 'string' && (c.toLowerCase().includes('burn') || c.includes('🔥'))
      );
      const icon = isBurning ? '🔥' : '⚠️';
      ctx.save();
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(icon, px + 2, py + 2);
      ctx.restore();
    }

    // Speed Pill Badge (e.g. "60 m/t")
    const currentSpeed = Number(token.vehicle_data.current_speed) || 0;
    if (currentSpeed > 0) {
      ctx.save();
      const speedText = `${currentSpeed} m/t`;
      const fontSize = Math.max(9, Math.min(12, Math.round(gSize * 0.22)));
      ctx.font = `bold ${fontSize}px monospace`;
      const textMetrics = ctx.measureText(speedText);
      const textWidth = textMetrics.width;
      const badgeH = fontSize + 4;
      const badgeW = textWidth + 8;
      const badgeX = cx - badgeW / 2;
      const badgeY = py + tokenPx - badgeH - 2;

      ctx.fillStyle = 'rgba(11, 19, 32, 0.85)';
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 3);
      } else {
        ctx.rect(badgeX, badgeY, badgeW, badgeH);
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#00e5ff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(speedText, cx, badgeY + badgeH / 2);
      ctx.restore();
    }
  }
}

function drawInitials(ctx, name, cx, cy, radius) {
  const initials = (name || 'T')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  ctx.font = `bold ${Math.round(radius * 0.9)}px sans-serif`;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(initials, cx, cy);
}

function drawMeasurementRuler(ctx) {
  const startCell = rulerStart.value;
  const endCell = rulerEnd.value;
  const gSize = gridPx.value;

  const sx = (startCell.x + 0.5) * gSize;
  const sy = (startCell.y + 0.5) * gSize;
  const ex = (endCell.x + 0.5) * gSize;
  const ey = (endCell.y + 0.5) * gSize;

  const dx = Math.abs(endCell.x - startCell.x);
  const dy = Math.abs(endCell.y - startCell.y);
  const cellDist = Math.max(dx, dy);
  const feet = cellDist * 5;
  const meters = cellDist * 2;

  ctx.save();
  ctx.strokeStyle = '#58a6ff';
  ctx.lineWidth = 3;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(ex, ey);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.fillStyle = '#58a6ff';
  ctx.beginPath();
  ctx.arc(sx, sy, 5, 0, Math.PI * 2);
  ctx.arc(ex, ey, 5, 0, Math.PI * 2);
  ctx.fill();

  const midX = (sx + ex) / 2;
  const midY = (sy + ey) / 2;
  const labelText = `${cellDist} cells (${feet} ft / ${meters} m)`;

  ctx.font = 'bold 13px sans-serif';
  const textMetrics = ctx.measureText(labelText);
  const bgW = textMetrics.width + 16;
  const bgH = 24;

  ctx.fillStyle = 'rgba(13, 17, 23, 0.9)';
  ctx.strokeStyle = '#58a6ff';
  ctx.lineWidth = 1;
  ctx.fillRect(midX - bgW / 2, midY - bgH / 2, bgW, bgH);
  ctx.strokeRect(midX - bgW / 2, midY - bgH / 2, bgW, bgH);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(labelText, midX, midY);

  ctx.restore();
}

function initTokenDragState(hitToken, worldPos, e, groupTokens) {
  const origX = Number(hitToken.x) || 0;
  const origY = Number(hitToken.y) || 0;
  draggingToken.value = hitToken;
  dragStartCell.value = { x: origX, y: origY };
  dragCell.value = { x: origX, y: origY };
  dragStartPointer.value = { x: worldPos.x / gridPx.value, y: worldPos.y / gridPx.value };
  dragStartScreen.value = { x: e.clientX, y: e.clientY };
  dragHasMoved.value = false;
  dragTokensList.value = groupTokens.map((t) => ({
    id: t.id,
    origX: Number(t.x) || 0,
    origY: Number(t.y) || 0,
    size: Number(t.size) || 1,
    token: t,
  }));
}

function onMouseDown(e) {
  if (!props.map) return;
  const worldPos = getWorldFromScreen(e.clientX, e.clientY);
  const cell = getCellFromWorld(worldPos.x, worldPos.y);

  if (e.button === 1 || isSpacePressed.value || props.activeTool === 'pan') {
    if (e.button === 1) e.preventDefault();
    isPanning.value = true;
    panStart.x = e.clientX - panX.value;
    panStart.y = e.clientY - panY.value;
    return;
  }

  if (e.button === 0) {
    const pingList = Array.isArray(props.pings)
      ? props.pings
      : (props.pings && typeof props.pings === 'object')
      ? Object.values(props.pings)
      : [];
    for (const ping of pingList) {
      if (ping && isPingDismissHit(ping, worldPos.x, worldPos.y)) {
        emit('ping-dismiss', { userId: ping.userId });
        return;
      }
    }

    if (props.activeTool === 'fog_erase' && props.isGm) {
      if (props.map.fog_enabled) {
        isErasingFog.value = true;
        pendingFogStamps.value = [];
        fogHoverWorld.value = { x: worldPos.x, y: worldPos.y };
        addFogStampAt(worldPos);
        requestRender();
      }
      return;
    }

    if (props.activeTool === 'ping') {
      isPingDragging.value = true;
      lastPingPos = { x: worldPos.x, y: worldPos.y };
      lastPingEmitTime = performance.now();
      emit('ping-update', { x: worldPos.x, y: worldPos.y, isDragging: true });
      return;
    }

    if (props.activeTool === 'select') {
      const hitToken = findHitTokenAtWorld(worldPos);

      if (hitToken) {
        const isShift = Boolean(e.shiftKey || e.ctrlKey || e.metaKey);
        const alreadySelected = localSelectedTokenIds.value.includes(hitToken.id);

        if (isShift) {
          if (alreadySelected) {
            localSelectedTokenIds.value = localSelectedTokenIds.value.filter((id) => id !== hitToken.id);
            const remaining = props.tokens.filter((t) => localSelectedTokenIds.value.includes(t.id));
            emit('tokens-selected', remaining);
            emit('token-selected', remaining[0] || null);
            draggingToken.value = null;
            dragTokensList.value = [];
            wasGroupClickWithoutShift.value = false;
          } else {
            localSelectedTokenIds.value = [...localSelectedTokenIds.value, hitToken.id];
            const allSelected = props.tokens.filter((t) => localSelectedTokenIds.value.includes(t.id));
            emit('tokens-selected', allSelected);
            emit('token-selected', hitToken);

            initTokenDragState(hitToken, worldPos, e, allSelected);
            wasGroupClickWithoutShift.value = false;
          }
        } else {
          if (alreadySelected) {
            wasGroupClickWithoutShift.value = localSelectedTokenIds.value.length > 1;
            emit('token-selected', hitToken);
            const allSelected = props.tokens.filter((t) => localSelectedTokenIds.value.includes(t.id));
            initTokenDragState(hitToken, worldPos, e, allSelected);
          } else {
            wasGroupClickWithoutShift.value = false;
            localSelectedTokenIds.value = [hitToken.id];
            emit('tokens-selected', [hitToken]);
            emit('token-selected', hitToken);

            initTokenDragState(hitToken, worldPos, e, [hitToken]);
          }
        }
      } else {
        const isShift = Boolean(e.shiftKey || e.ctrlKey || e.metaKey);
        isMarqueeSelecting.value = true;
        marqueeStart.value = { x: worldPos.x, y: worldPos.y };
        marqueeCurrent.value = { x: worldPos.x, y: worldPos.y };
        marqueeAdditive.value = isShift;
      }
      requestRender();
    } else if (cell && props.activeTool === 'measure') {
      rulerStart.value = cell;
      rulerEnd.value = cell;
      isMeasuring.value = true;
      requestRender();
    }
  }
}

function onDoubleClick(e) {
  if (!props.map || props.activeTool !== 'select') return;
  const worldPos = getWorldFromScreen(e.clientX, e.clientY);
  const hitToken = findHitTokenAtWorld(worldPos);
  if (hitToken) {
    emit('token-dblclick', hitToken);
  }
}

function onMouseMove(e) {
  const worldPos = getWorldFromScreen(e.clientX, e.clientY);
  hoverWorldPos = { x: worldPos.x, y: worldPos.y };
  const cell = getCellFromWorld(worldPos.x, worldPos.y);

  if (isPanning.value) {
    panX.value = e.clientX - panStart.x;
    panY.value = e.clientY - panStart.y;
    emit('update:panX', panX.value);
    emit('update:panY', panY.value);
    requestRender();
    return;
  }

  if (props.activeTool === 'fog_erase' && props.isGm) {
    fogHoverWorld.value = { x: worldPos.x, y: worldPos.y };
    if (isErasingFog.value) addFogStampAt(worldPos);
    requestRender();
    return;
  }

  if (isPingDragging.value) {
    const now = performance.now();
    lastPingPos = { x: worldPos.x, y: worldPos.y };
    if (now - lastPingEmitTime >= 30) {
      lastPingEmitTime = now;
      emit('ping-update', { x: worldPos.x, y: worldPos.y, isDragging: true });
    }
    return;
  }

  if (isMarqueeSelecting.value) {
    marqueeCurrent.value = { x: worldPos.x, y: worldPos.y };
    requestRender();
    return;
  }

  if (draggingToken.value) {
    const gx = worldPos.x / gridPx.value;
    const gy = worldPos.y / gridPx.value;
    if (!dragHasMoved.value) {
      const screenDist = Math.hypot(
        e.clientX - dragStartScreen.value.x,
        e.clientY - dragStartScreen.value.y
      );
      if (screenDist < 3) {
        return;
      }
      dragHasMoved.value = true;
    }
    const freeX = dragStartCell.value.x + (gx - dragStartPointer.value.x);
    const freeY = dragStartCell.value.y + (gy - dragStartPointer.value.y);
    dragCell.value = props.snapToGrid
      ? { x: Math.round(freeX), y: Math.round(freeY) }
      : { x: roundCoord(freeX), y: roundCoord(freeY) };
    requestRender();
    return;
  }

  if (rulerStart.value && props.activeTool === 'measure' && isMeasuring.value) {
    rulerEnd.value = cell;
    requestRender();
    return;
  }
}

function onMouseLeave(e) {
  hoverWorldPos = null;
  fogHoverWorld.value = null;
  onMouseUp(e);
}

function onMouseUp(e) {
  if (isErasingFog.value) {
    commitFogErase();
    return;
  }

  if (isPingDragging.value) {
    isPingDragging.value = false;
    let posX = lastPingPos.x;
    let posY = lastPingPos.y;
    if (e && typeof e.clientX === 'number' && typeof e.clientY === 'number') {
      const worldPos = getWorldFromScreen(e.clientX, e.clientY);
      posX = worldPos.x;
      posY = worldPos.y;
    }
    emit('ping-update', { x: posX, y: posY, isDragging: false });
    return;
  }

  if (isMeasuring.value) {
    isMeasuring.value = false;
    requestRender();
  }

  if (isPanning.value) {
    isPanning.value = false;
    requestRender();
  }

  if (isMarqueeSelecting.value) {
    isMarqueeSelecting.value = false;
    const startX = marqueeStart.value.x;
    const startY = marqueeStart.value.y;
    const currX = marqueeCurrent.value.x;
    const currY = marqueeCurrent.value.y;

    const minX = Math.min(startX, currX);
    const maxX = Math.max(startX, currX);
    const minY = Math.min(startY, currY);
    const maxY = Math.max(startY, currY);

    const dist = Math.hypot(maxX - minX, maxY - minY);
    if (dist < 4) {
      if (!marqueeAdditive.value) {
        localSelectedTokenIds.value = [];
        emit('tokens-selected', []);
        emit('token-selected', null);
      }
    } else {
      const gSize = gridPx.value;
      const hitTokens = props.tokens.filter((t) => {
        if (t.layer === 'gm' && !props.isGm) return false;
        const tx = (Number(t.x) || 0) * gSize;
        const ty = (Number(t.y) || 0) * gSize;
        const tSize = (Number(t.size) || 1) * gSize;
        return minX < tx + tSize && maxX > tx && minY < ty + tSize && maxY > ty;
      });

      let nextIds = [];
      if (marqueeAdditive.value) {
        nextIds = Array.from(new Set([...localSelectedTokenIds.value, ...hitTokens.map((t) => t.id)]));
      } else {
        nextIds = hitTokens.map((t) => t.id);
      }
      localSelectedTokenIds.value = nextIds;
      const selectedObjects = props.tokens.filter((t) => nextIds.includes(t.id));
      emit('tokens-selected', selectedObjects);
      emit('token-selected', selectedObjects[0] || null);
    }
    requestRender();
  }

  if (draggingToken.value) {
    const rawDx = dragCell.value.x - dragStartCell.value.x;
    const rawDy = dragCell.value.y - dragStartCell.value.y;

    if (dragHasMoved.value && (rawDx !== 0 || rawDy !== 0)) {
      const { deltaX, deltaY } = getGroupDeltas(rawDx, rawDy);
      const movedTokens = [];
      const list = dragTokensList.value.length > 0 ? dragTokensList.value : [{
        id: draggingToken.value.id,
        origX: Number(draggingToken.value.x) || 0,
        origY: Number(draggingToken.value.y) || 0,
        size: Number(draggingToken.value.size) || 1,
        token: draggingToken.value,
      }];

      for (const dt of list) {
        const rawTargetX = Math.max(0, Math.min(mapCols.value - dt.size, dt.origX + deltaX));
        const rawTargetY = Math.max(0, Math.min(mapRows.value - dt.size, dt.origY + deltaY));
        const targetX = props.snapToGrid ? Math.round(rawTargetX) : roundCoord(rawTargetX);
        const targetY = props.snapToGrid ? Math.round(rawTargetY) : roundCoord(rawTargetY);
        if (targetX !== dt.origX || targetY !== dt.origY) {
          movedTokens.push({
            id: dt.id,
            x: targetX,
            y: targetY,
          });
        }
      }

      if (movedTokens.length > 0) {
        if (movedTokens.length === 1) {
          emit('token-moved', movedTokens[0]);
        } else {
          emit('tokens-moved', movedTokens);
        }
      }
    } else if (wasGroupClickWithoutShift.value && draggingToken.value) {
      localSelectedTokenIds.value = [draggingToken.value.id];
      emit('tokens-selected', [draggingToken.value]);
      emit('token-selected', draggingToken.value);
    }

    draggingToken.value = null;
    dragTokensList.value = [];
    wasGroupClickWithoutShift.value = false;
    dragHasMoved.value = false;
    requestRender();
  }
}

function onWheel(e) {
  const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
  let newZoom = Math.min(3.0, Math.max(0.25, props.zoomLevel * zoomFactor));
  newZoom = Math.round(newZoom * 100) / 100;

  if (newZoom === props.zoomLevel) return;

  if (canvasRef.value) {
    const rect = canvasRef.value.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    panX.value = mouseX - ((mouseX - panX.value) * newZoom) / props.zoomLevel;
    panY.value = mouseY - ((mouseY - panY.value) * newZoom) / props.zoomLevel;
    emit('update:panX', panX.value);
    emit('update:panY', panY.value);
  }

  emit('update:zoomLevel', newZoom);
  requestRender();
}

function onKeyDown(e) {
  if (e.code === 'Space' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
    e.preventDefault();
    if (!isSpacePressed.value) {
      isSpacePressed.value = true;
    }
  }
  if (e.key === 'Escape' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
    if (localSelectedTokenIds.value.length > 0) {
      localSelectedTokenIds.value = [];
      emit('tokens-selected', []);
      emit('token-selected', null);
      requestRender();
    }
  }
}

function onKeyUp(e) {
  if (e.code === 'Space') {
    isSpacePressed.value = false;
  }
}

watch(
  () => props.activeTool,
  (newTool) => {
    if (newTool !== 'measure') {
      rulerStart.value = null;
      rulerEnd.value = null;
      isMeasuring.value = false;
    }
    if (newTool !== 'fog_erase') {
      commitFogErase();
      fogHoverWorld.value = null;
    }
    if (newTool !== 'ping' && isPingDragging.value) {
      isPingDragging.value = false;
      emit('ping-update', { x: lastPingPos.x, y: lastPingPos.y, isDragging: false });
    }
    requestRender();
  }
);

let resizeObserver = null;

onMounted(() => {
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  if (containerRef.value) {
    resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
    });
    resizeObserver.observe(containerRef.value);
  }

  startRenderLoop();
  if (hasActivePings.value) {
    updatePingAnimation();
  }

  socket.on('token:asset-renamed', handleAssetRenamed);
  socket.on('token:asset-deleted', handleAssetDeleted);
  socket.on('map:asset-renamed', handleMapAssetRenamed);
  socket.on('map:asset-deleted', handleMapAssetDeleted);
});

onBeforeUnmount(() => {
  stopRenderLoop();
  if (pingAnimFrameId) {
    cancelAnimationFrame(pingAnimFrameId);
    pingAnimFrameId = null;
  }
  socket.off('token:asset-renamed', handleAssetRenamed);
  socket.off('token:asset-deleted', handleAssetDeleted);
  socket.off('map:asset-renamed', handleMapAssetRenamed);
  socket.off('map:asset-deleted', handleMapAssetDeleted);
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }
  window.removeEventListener('resize', resizeCanvas);
  window.removeEventListener('keydown', onKeyDown);
  window.removeEventListener('keyup', onKeyUp);
});

defineExpose({
  getHoverGridPos() {
    if (!hoverWorldPos || !props.map) return null;
    return {
      x: hoverWorldPos.x / gridPx.value,
      y: hoverWorldPos.y / gridPx.value,
    };
  },
});
</script>

<style scoped>
.vtt-canvas-container {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
  background-color: var(--bg-primary, #0d0f12);
  user-select: none;
}

canvas {
  display: block;
  width: 100%;
  height: 100%;
  transform: translateZ(0);
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
}

.cursor-pan {
  cursor: grab;
}

.cursor-pan:active {
  cursor: grabbing;
}

.cursor-measure {
  cursor: crosshair;
}

.cursor-fog {
  cursor: crosshair;
}

.cursor-ping {
  cursor: crosshair;
}
</style>
