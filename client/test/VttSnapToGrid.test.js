/**
 * @vitest-environment happy-dom
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import fs from 'node:fs';
import path from 'node:path';
import VttCanvas from '../src/components/VttCanvas.vue';

describe('VTT Snap to Grid Toggle & Free Token Positioning', () => {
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
      roundRect: vi.fn(),
      rect: vi.fn(),
      arc: vi.fn(),
      clip: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      fillRect: vi.fn(),
      strokeRect: vi.fn(),
      fillText: vi.fn(),
      drawImage: vi.fn(),
      measureText: vi.fn(() => ({ width: 50 })),
      setLineDash: vi.fn(),
      createRadialGradient: vi.fn(() => ({
        addColorStop: vi.fn(),
      })),
    };
    HTMLCanvasElement.prototype.getContext = vi.fn(() => mockCtx);
    HTMLCanvasElement.prototype.getBoundingClientRect = vi.fn(() => ({
      left: 0,
      top: 0,
      width: 800,
      height: 600,
    }));
  });

  it('allows free sub-grid token movement when snapToGrid is false', async () => {
    const token = { id: 10, name: 'Scout', x: 2, y: 3, size: 1, layer: 'character' };
    const wrapper = mount(VttCanvas, {
      props: {
        map: { id: 1, width: 20, height: 20, grid_size: 40 },
        tokens: [token],
        activeTool: 'select',
        panX: 0,
        panY: 0,
        zoomLevel: 1.0,
        snapToGrid: false,
      },
    });

    const container = wrapper.find('.vtt-canvas-container');
    // Token (2,3) covers [80..120, 120..160]. Grab center at (100, 140), drag (+20px, +10px).
    await container.trigger('mousedown', { button: 0, clientX: 100, clientY: 140 });
    await container.trigger('mousemove', { clientX: 120, clientY: 150 });
    await container.trigger('mouseup', { button: 0, clientX: 120, clientY: 150 });

    const moved = wrapper.emitted('token-moved');
    expect(moved).toBeTruthy();
    expect(moved[0][0]).toEqual({ id: 10, x: 2.5, y: 3.25 });
    wrapper.unmount();
  });

  it('snaps token movement to integer grid cells when snapToGrid is true', async () => {
    const token = { id: 11, name: 'Guard', x: 2, y: 3, size: 1, layer: 'character' };
    const wrapper = mount(VttCanvas, {
      props: {
        map: { id: 1, width: 20, height: 20, grid_size: 40 },
        tokens: [token],
        activeTool: 'select',
        panX: 0,
        panY: 0,
        zoomLevel: 1.0,
        snapToGrid: true,
      },
    });

    const container = wrapper.find('.vtt-canvas-container');
    // Drag (+26px, +10px) on 40px grid => (+0.65, +0.25) cells -> rounds to (3, 3)
    await container.trigger('mousedown', { button: 0, clientX: 100, clientY: 140 });
    await container.trigger('mousemove', { clientX: 126, clientY: 150 });
    await container.trigger('mouseup', { button: 0, clientX: 126, clientY: 150 });

    const moved = wrapper.emitted('token-moved');
    expect(moved).toBeTruthy();
    expect(moved[0][0]).toEqual({ id: 11, x: 3, y: 3 });
    wrapper.unmount();
  });

  it('hits tokens at fractional coordinates on click and double-click without moving on tiny jitter', async () => {
    const token = { id: 12, name: 'Drifter', x: 2.45, y: 3.65, size: 1, layer: 'character' };
    const wrapper = mount(VttCanvas, {
      props: {
        map: { id: 1, width: 20, height: 20, grid_size: 40 },
        tokens: [token],
        activeTool: 'select',
        panX: 0,
        panY: 0,
        zoomLevel: 1.0,
        snapToGrid: true,
      },
    });

    const container = wrapper.find('.vtt-canvas-container');
    // Token spans [98..138, 146..186] in world pixels. Click at (130, 175) -> cell (3.25, 4.375)
    await container.trigger('mousedown', { button: 0, clientX: 130, clientY: 175 });
    await container.trigger('mousemove', { clientX: 131, clientY: 176 }); // < 3px jitter
    await container.trigger('mouseup', { button: 0, clientX: 131, clientY: 176 });

    expect(wrapper.emitted('token-selected')?.[0]?.[0]?.id).toBe(12);
    expect(wrapper.emitted('token-moved')).toBeFalsy();

    await container.trigger('dblclick', { clientX: 130, clientY: 175 });
    expect(wrapper.emitted('token-dblclick')?.[0]?.[0]?.id).toBe(12);
    wrapper.unmount();
  });

  it('integrates per-map Snap to Grid toggle, GM Map Manager setting, and socket/API sync in RpgVttView.vue', () => {
    const rpgPath = path.resolve(__dirname, '../src/views/RpgVttView.vue');
    const rpgContent = fs.readFileSync(rpgPath, 'utf8');

    const toolbarMatch = rpgContent.match(/<nav class="vtt-toolbar">([\s\S]*?)<\/nav>/);
    const toolbar = toolbarMatch ? toolbarMatch[1] : '';
    expect(toolbar).toContain('v-if="isGm && activeMap"');
    expect(toolbar).toContain('btn-snap-toggle');
    expect(toolbar).toContain('<svg class="tool-icon"');
    expect(toolbar).toContain('@click="toggleSnapToGrid"');
    expect(toolbar).toContain('Snap:');

    expect(rpgContent).toContain(':snap-to-grid="snapToGrid"');
    expect(rpgContent).toContain('const snapToGrid = computed(() => activeMap.value?.snap_to_grid !== false && activeMap.value?.snap_to_grid !== 0);');
    expect(rpgContent).toContain('body: JSON.stringify({ snap_to_grid: next })');
    expect(rpgContent).toContain('v-model="activeMapForm.snap_to_grid"');
    expect(rpgContent).toContain('snap_to_grid: Boolean(activeMapForm.snap_to_grid)');

    // Ensure snapToGrid is tied to the loaded map rather than per-user localStorage state
    const saveStateMatch = rpgContent.match(/function persistVttStateNow\(\) \{[\s\S]*?\n\}/);
    expect(saveStateMatch?.[0] || '').not.toContain('snapToGrid');
  });

  it('places GM Map Manager Grid and Snap checkboxes to the right of their labels without full-width input styling', () => {
    const rpgPath = path.resolve(__dirname, '../src/views/RpgVttView.vue');
    const rpgContent = fs.readFileSync(rpgPath, 'utf8');

    expect(rpgContent).toMatch(/<label class="grid-visible-label">\s*<span>Show Grid Lines<\/span>\s*<input[^>]*class="grid-visible-checkbox"/);
    expect(rpgContent).toMatch(/<label class="grid-visible-label">\s*<span>Snap Tokens to Grid<\/span>\s*<input[^>]*class="snap-to-grid-checkbox"/);
    expect(rpgContent).toMatch(/\.grid-visible-label input\[type="checkbox"\]\s*\{[^}]*width:\s*16px;[^}]*background:\s*transparent;/s);
  });
});
