/**
 * @vitest-environment happy-dom
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import WorldVttCanvas from '../src/components/WorldVttCanvas.vue';
import fs from 'node:fs';
import path from 'node:path';

describe('WorldVttCanvas & WorldVttView - Regional/World Map Mode', () => {
  let mockCtx;

  beforeEach(() => {
    mockCtx = {
      setTransform: vi.fn(),
      clearRect: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      scale: vi.fn(),
      translate: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      closePath: vi.fn(),
      arc: vi.fn(),
      clip: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      fillRect: vi.fn(),
      fillText: vi.fn(),
      drawImage: vi.fn(),
      setLineDash: vi.fn(),
    };
    HTMLCanvasElement.prototype.getContext = vi.fn(() => mockCtx);
    HTMLCanvasElement.prototype.getBoundingClientRect = vi.fn(() => ({
      left: 0,
      top: 0,
      width: 800,
      height: 600,
    }));
  });

  it('renders WorldMarker pins for party, battle, faction, poi, and hazard and emits marker-selected on click', async () => {
    const markers = [
      { id: 1, marker_type: 'party', name: 'Iron Company', hex_q: 0, hex_r: 0, x_miles: 0, y_miles: 0, color: '#4fc3f7' },
      { id: 2, marker_type: 'battle', name: 'Siege of Crag', hex_q: 2, hex_r: 1, x_miles: 15, y_miles: 5.2, linked_map_id: 9 },
      { id: 3, marker_type: 'faction', name: 'Ulvwylde Banner', hex_q: 4, hex_r: 2, x_miles: 30, y_miles: 10.4 },
      { id: 4, marker_type: 'poi', name: 'Sunken Shrine', hex_q: 1, hex_r: 3, x_miles: 15, y_miles: 15.6 },
      { id: 5, marker_type: 'hazard', name: 'Ash Mire', hex_q: 3, hex_r: 3, x_miles: 27, y_miles: 15.6 },
    ];
    const wrapper = mount(WorldVttCanvas, {
      props: {
        map: { id: 1, width: 20, height: 20, grid_size: 40, hex_miles: 6 },
        markers,
        activeTool: 'select',
        panX: 0,
        panY: 0,
        zoomLevel: 1.0,
      },
    });

    // Click near hex (0,0) center: hexW = sqrt(3)*40 ~= 69.28 -> cx ~= 34.6, cy = 40
    await wrapper.find('.world-vtt-canvas-container').trigger('mousedown', {
      button: 0,
      clientX: 35,
      clientY: 40,
    });
    expect(wrapper.emitted('marker-selected')?.[0]?.[0]).toEqual(markers[0]);
    wrapper.unmount();
  });

  it('WorldVttView supports all 5 marker types, hex q/r movement, and linked Tactical VTT scenes without printing marker coordinates', () => {
    const viewSrc = fs.readFileSync(path.resolve(__dirname, '../src/views/WorldVttView.vue'), 'utf-8');
    const rpgSrc = fs.readFileSync(path.resolve(__dirname, '../src/views/RpgVttView.vue'), 'utf-8');
    for (const t of ['party', 'battle', 'faction', 'poi', 'hazard']) {
      expect(viewSrc).toContain(`value: '${t}'`);
    }
    expect(viewSrc).toContain('/api/world-markers');
    expect(viewSrc).toContain('hex_q');
    expect(viewSrc).toContain('hex_r');
    expect(viewSrc).toContain('linked_map_id');
    expect(viewSrc).toContain('launchLinkedTacticalScene');

    // Coordinate displays are omitted from both VTT inspector panels and token/marker lists
    expect(viewSrc).not.toContain('Hex (q, r):');
    expect(viewSrc).not.toContain('Overland Miles:');
    expect(viewSrc).not.toContain('formatHexCoord');
    expect(rpgSrc).not.toContain('<span class="label">Position:</span>');
    expect(rpgSrc).not.toContain('({{ t.x }}, {{ t.y }})');
  });

  it('WorldVttView styles shortcut-tip and key-badge with font-size: 13px to match toolbar fonts', () => {
    const viewSrc = fs.readFileSync(path.resolve(__dirname, '../src/views/WorldVttView.vue'), 'utf-8');
    expect(viewSrc).toMatch(/\.shortcut-tip\s*\{[^}]*font-size:\s*13px;/);
    expect(viewSrc).toMatch(/\.key-badge\s*\{[^}]*font-size:\s*13px;/);
  });

  it('allows free sub-hex marker movement when snapToGrid is false and snaps to hexes when true', async () => {
    const marker = { id: 10, marker_type: 'poi', name: 'Waystation', hex_q: 1, hex_r: 0, color: '#4fc3f7' };
    // grid_size=40 => hexW = sqrt(3)*40 ~= 69.282, hexH = 80, rowHeight = 60
    // Marker (1,0) center is at wx = 1.5*hexW ~= 103.92, wy = 40.
    const freeWrapper = mount(WorldVttCanvas, {
      props: {
        map: { id: 1, width: 20, height: 20, grid_size: 40, hex_miles: 6 },
        markers: [marker],
        activeTool: 'select',
        panX: 0,
        panY: 0,
        zoomLevel: 1.0,
        snapToGrid: false,
      },
    });

    const freeContainer = freeWrapper.find('.world-vtt-canvas-container');
    const hexW = Math.sqrt(3) * 40;
    const startX = 1.5 * hexW;
    const startY = 40;
    // Small jitter < 3px should NOT move marker
    await freeContainer.trigger('mousedown', { button: 0, clientX: startX, clientY: startY });
    await freeContainer.trigger('mousemove', { clientX: startX + 1, clientY: startY + 1 });
    await freeContainer.trigger('mouseup', { button: 0, clientX: startX + 1, clientY: startY + 1 });
    expect(freeWrapper.emitted('marker-moved')).toBeFalsy();

    // Drag half a hex down (dy = +30px => r = 0.5) and slightly right (dx = +0.25*hexW)
    const endX = startX + 0.25 * hexW;
    const endY = startY + 30;
    await freeContainer.trigger('mousedown', { button: 0, clientX: startX, clientY: startY });
    await freeContainer.trigger('mousemove', { clientX: endX, clientY: endY });
    await freeContainer.trigger('mouseup', { button: 0, clientX: endX, clientY: endY });

    const freeMoved = freeWrapper.emitted('marker-moved');
    expect(freeMoved).toBeTruthy();
    expect(freeMoved[0][0].id).toBe(10);
    expect(freeMoved[0][0].hex_q).toBeCloseTo(1, 2);
    expect(freeMoved[0][0].hex_r).toBeCloseTo(0.5, 2);
    freeWrapper.unmount();

    // With snapToGrid: true, a +0.25*hexW, +15px drag stays snapped to hex (1, 0) (or nearest integer hex)
    const snapWrapper = mount(WorldVttCanvas, {
      props: {
        map: { id: 1, width: 20, height: 20, grid_size: 40, hex_miles: 6 },
        markers: [marker],
        activeTool: 'select',
        panX: 0,
        panY: 0,
        zoomLevel: 1.0,
        snapToGrid: true,
      },
    });
    const snapContainer = snapWrapper.find('.world-vtt-canvas-container');
    await snapContainer.trigger('mousedown', { button: 0, clientX: startX, clientY: startY });
    await snapContainer.trigger('mousemove', { clientX: startX + hexW, clientY: startY });
    await snapContainer.trigger('mouseup', { button: 0, clientX: startX + hexW, clientY: startY });

    const snapMoved = snapWrapper.emitted('marker-moved');
    expect(snapMoved).toBeTruthy();
    expect(snapMoved[0][0]).toEqual({ id: 10, hex_q: 2, hex_r: 0 });
    snapWrapper.unmount();
  });

  it('integrates per-map Snap to Grid toggle, GM Map Manager checkbox, and API sync in WorldVttView.vue', () => {
    const viewSrc = fs.readFileSync(path.resolve(__dirname, '../src/views/WorldVttView.vue'), 'utf-8');
    const toolbarMatch = viewSrc.match(/<nav class="vtt-toolbar">([\s\S]*?)<\/nav>/);
    const toolbar = toolbarMatch ? toolbarMatch[1] : '';

    expect(toolbar).toContain('btn-snap-toggle');
    expect(toolbar).toContain('@click="toggleSnapToGrid"');
    expect(toolbar).toContain('Snap:');
    expect(viewSrc).toContain(':snap-to-grid="snapToGrid"');
    expect(viewSrc).toContain('v-model="activeMapForm.snap_to_grid"');
    expect(viewSrc).toContain('snap_to_grid: Boolean(activeMapForm.snap_to_grid)');
    expect(viewSrc).toContain('body: JSON.stringify({ snap_to_grid: next })');
    expect(viewSrc).toMatch(/<label class="grid-visible-label">\s*<span>Snap Markers to Grid<\/span>\s*<input[^>]*class="snap-to-grid-checkbox"/);
  });
});
