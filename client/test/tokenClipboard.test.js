/**
 * @vitest-environment happy-dom
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import fs from 'node:fs';
import path from 'node:path';
import {
  isCopyableAdversaryToken,
  getNextAdversaryCopyName,
  findOpenPasteCoords,
  buildAdversaryPastePayload,
} from '../src/utils/tokenClipboard.js';
import VttCanvas from '../src/components/VttCanvas.vue';
import AdversaryTokenHud from '../src/components/AdversaryTokenHud.vue';

describe('Adversary Token Copy & Paste Utilities', () => {
  describe('isCopyableAdversaryToken', () => {
    it('accepts template-backed adversaries and custom NPCs, rejects PCs and mounts/vehicles', () => {
      expect(isCopyableAdversaryToken({ id: 1, name: 'Dawn Elf Outrider #1', template_id: 'dawn-elf-t1' })).toBe(true);
      expect(isCopyableAdversaryToken({ id: 2, name: 'Mercenary' })).toBe(true);
      expect(isCopyableAdversaryToken({ id: 3, name: 'Rier', character_id: 1 })).toBe(false);
      expect(isCopyableAdversaryToken({ id: 4, name: 'Hoverbike', vehicle_data: { hull_points: 12 } })).toBe(false);
      expect(isCopyableAdversaryToken(null)).toBe(false);
    });
  });

  describe('getNextAdversaryCopyName', () => {
    it('increments numbered adversary names sequentially and handles gaps', () => {
      expect(
        getNextAdversaryCopyName('Dawn Elf Outrider #1', [
          'Dawn Elf Outrider #1',
          'Dawn Elf Outrider #2',
          'Dawn Elf Outrider #3',
          'Dawn Elf Outrider #4',
        ])
      ).toBe('Dawn Elf Outrider #5');

      expect(
        getNextAdversaryCopyName('Dawn Elf Outrider #1', [
          'Dawn Elf Outrider #1',
          'Dawn Elf Outrider #3',
        ])
      ).toBe('Dawn Elf Outrider #4');

      expect(getNextAdversaryCopyName('Dawn Elf Outrider #2', [])).toBe('Dawn Elf Outrider #1');
    });

    it('numbers unnumbered tokens when duplicates exist and keeps original when map has none', () => {
      expect(getNextAdversaryCopyName('Goblin', [])).toBe('Goblin');
      expect(getNextAdversaryCopyName('Goblin', ['Goblin'])).toBe('Goblin #2');
      expect(getNextAdversaryCopyName('Goblin', ['Goblin', 'Goblin #2'])).toBe('Goblin #3');
    });
  });

  describe('findOpenPasteCoords', () => {
    it('returns exact cell when free, or spirals to nearest open cell when occupied', () => {
      expect(
        findOpenPasteCoords({
          mapWidth: 20,
          mapHeight: 20,
          existingTokens: [{ x: 1, y: 1, size: 1 }],
          targetX: 5,
          targetY: 6,
          size: 1,
          snapToGrid: true,
        })
      ).toEqual({ x: 5, y: 6 });

      const next = findOpenPasteCoords({
        mapWidth: 20,
        mapHeight: 20,
        existingTokens: [{ x: 5, y: 6, size: 1 }],
        targetX: 5,
        targetY: 6,
        size: 1,
        snapToGrid: true,
      });
      expect(next).not.toEqual({ x: 5, y: 6 });
      expect(Math.abs(next.x - 5)).toBeLessThanOrEqual(1);
      expect(Math.abs(next.y - 6)).toBeLessThanOrEqual(1);

      // Multi-cell token avoids overlap and stays within bounds
      const big = findOpenPasteCoords({
        mapWidth: 10,
        mapHeight: 10,
        existingTokens: [{ x: 8, y: 8, size: 2 }],
        targetX: 9,
        targetY: 9,
        size: 2,
        snapToGrid: true,
      });
      expect(big.x).toBeLessThanOrEqual(8);
      expect(big.y).toBeLessThanOrEqual(8);
      expect(big.x === 8 && big.y === 8).toBe(false);
    });

    it('preserves fractional coords when snapToGrid is false and offsets on repeated paste', () => {
      expect(
        findOpenPasteCoords({
          mapWidth: 20,
          mapHeight: 20,
          existingTokens: [],
          targetX: 4.35,
          targetY: 7.8,
          size: 1,
          snapToGrid: false,
        })
      ).toEqual({ x: 4.35, y: 7.8 });

      const offset = findOpenPasteCoords({
        mapWidth: 20,
        mapHeight: 20,
        existingTokens: [{ x: 4.35, y: 7.8, size: 1 }],
        targetX: 4.35,
        targetY: 7.8,
        size: 1,
        snapToGrid: false,
      });
      expect(Math.hypot(offset.x - 4.35, offset.y - 7.8)).toBeGreaterThanOrEqual(0.35);
    });
  });

  describe('buildAdversaryPastePayload', () => {
    it('builds a fresh full-HP copy with cleared conditions/statuses and preserved identity', () => {
      const sourceToken = {
        id: 109,
        template_id: 'dawn-elf-outrider-t1',
        name: 'Dawn Elf Outrider #1',
        color: '#588278',
        avatar_url: '/uploads/tokens/outrider.png',
        size: 1,
        current_hp: 0,
        max_hp: 24,
        ess_current: 3,
        conditions: ['Wounded', 'Prone'],
        status_effects: ['stunned'],
        layer: 'gm',
        rotation: 90,
        current_speed: 12,
        template: {
          template_id: 'dawn-elf-outrider-t1',
          hp_max: 24,
          system_data: { ess_max: 15 },
        },
      };

      const payload = buildAdversaryPastePayload({
        sourceToken,
        mapId: 13,
        x: 6,
        y: 7,
        name: 'Dawn Elf Outrider #2',
      });

      expect(payload).toEqual({
        map_id: 13,
        character_id: null,
        template_id: 'dawn-elf-outrider-t1',
        name: 'Dawn Elf Outrider #2',
        color: '#588278',
        avatar_url: '/uploads/tokens/outrider.png',
        x: 6,
        y: 7,
        size: 1,
        max_hp: 24,
        current_hp: 24,
        ess_current: 15,
        conditions: [],
        status_effects: [],
        layer: 'gm',
        rotation: 90,
        current_speed: 12,
      });
    });
  });
});

describe('VttCanvas, AdversaryTokenHud & RpgVttView Clipboard Integration', () => {
  beforeEach(() => {
    const mockCtx = {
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
      createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    };
    HTMLCanvasElement.prototype.getContext = vi.fn(() => mockCtx);
    HTMLCanvasElement.prototype.getBoundingClientRect = vi.fn(() => ({
      left: 0,
      top: 0,
      width: 800,
      height: 600,
    }));
  });

  it('exposes getHoverGridPos() on VttCanvas when hovering the map', async () => {
    const wrapper = mount(VttCanvas, {
      props: {
        map: { id: 1, width: 20, height: 20, grid_size: 40 },
        tokens: [],
        panX: 0,
        panY: 0,
        zoomLevel: 1.0,
      },
    });

    expect(wrapper.vm.getHoverGridPos()).toBeNull();
    await wrapper.find('.vtt-canvas-container').trigger('mousemove', { clientX: 220, clientY: 140 });
    expect(wrapper.vm.getHoverGridPos()).toEqual({ x: 5.5, y: 3.5 });

    await wrapper.find('.vtt-canvas-container').trigger('mouseleave', {});
    expect(wrapper.vm.getHoverGridPos()).toBeNull();
    wrapper.unmount();
  });

  it('emits copy-token from AdversaryTokenHud for GM users', async () => {
    const token = { id: 109, name: 'Outrider', template: { threat_tier: 1, category: 'npc', hp_max: 20 } };
    const wrapper = mount(AdversaryTokenHud, {
      props: { token, isGm: true },
    });

    const copyBtn = wrapper.find('.btn-hud-copy-token');
    expect(copyBtn.exists()).toBe(true);
    await copyBtn.trigger('click');
    expect(wrapper.emitted('copy-token')?.[0]?.[0]).toEqual(token);
    wrapper.unmount();
  });

  it('wires Ctrl/Cmd+C, Ctrl/Cmd+V, and UI Copy/Paste buttons in RpgVttView.vue', () => {
    const rpgPath = path.resolve(__dirname, '../src/views/RpgVttView.vue');
    const src = fs.readFileSync(rpgPath, 'utf8');

    expect(src).toContain('ref="vttCanvasRef"');
    expect(src).toContain('@copy-token="copyAdversaryTokens([$event])"');
    expect(src).toContain('class="secondary btn-copy-token"');
    expect(src).toContain('class="secondary btn-paste-token"');
    expect(src).toContain('class="secondary full-width btn-paste-sidebar"');
    expect(src).toContain('copySelectedAdversaries()');
    expect(src).toContain('pasteCopiedAdversaries({ useCursor: true })');
  });
});
