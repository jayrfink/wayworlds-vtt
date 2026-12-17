import { describe, it, expect, vi } from 'vitest';
import { getTokenDamageOverlayState, drawTokenDamageOverlay } from '../src/utils/tokenDamageOverlay.js';

describe('Token Damage & Wounded Red Overlay', () => {
  describe('getTokenDamageOverlayState', () => {
    it('returns null for null/undefined or vehicle tokens', () => {
      expect(getTokenDamageOverlayState(null)).toBeNull();
      expect(
        getTokenDamageOverlayState({
          current_hp: 5,
          max_hp: 50,
          vehicle_data: { hull_points: 5 },
        })
      ).toBeNull();
    });

    it('returns null when adversary STA is 50% or higher and not wounded', () => {
      expect(getTokenDamageOverlayState({ current_hp: 50, max_hp: 50 })).toBeNull();
      expect(getTokenDamageOverlayState({ current_hp: 25, max_hp: 50 })).toBeNull();
    });

    it('returns "bloodied" when adversary STA is strictly less than 50% and at least 20%', () => {
      expect(getTokenDamageOverlayState({ current_hp: 24, max_hp: 50 })).toBe('bloodied');
      expect(getTokenDamageOverlayState({ current_hp: 10, max_hp: 50 })).toBe('bloodied');
    });

    it('returns "critical" when adversary STA is strictly less than 20% and greater than 0', () => {
      expect(getTokenDamageOverlayState({ current_hp: 9, max_hp: 50 })).toBe('critical');
      expect(getTokenDamageOverlayState({ current_hp: 1, max_hp: 50 })).toBe('critical');
    });

    it('returns "dead" when adversary STA is 0 or negative', () => {
      expect(getTokenDamageOverlayState({ current_hp: 0, max_hp: 50 })).toBe('dead');
      expect(getTokenDamageOverlayState({ current_hp: -5, max_hp: 50 })).toBe('dead');
    });

    it('returns "bloodied" for PC tokens marked wounded in status_effects or conditions', () => {
      expect(
        getTokenDamageOverlayState({
          name: 'Captain Carter',
          character_id: 1,
          status_effects: ['wounded'],
        })
      ).toBe('bloodied');

      expect(
        getTokenDamageOverlayState({
          name: 'Dralasite Medic',
          status_effects: ['🩸'],
        })
      ).toBe('bloodied');

      expect(
        getTokenDamageOverlayState({
          name: 'NPC Ally',
          conditions: ['Wounded'],
        })
      ).toBe('bloodied');

      // Safely handles JSON string representation of status_effects or conditions
      expect(
        getTokenDamageOverlayState({
          name: 'Vrusk Scout',
          status_effects: '["wounded"]',
        })
      ).toBe('bloodied');

      expect(
        getTokenDamageOverlayState({
          name: 'Mortal Tech',
          conditions: '["Stunned", "Wounded"]',
        })
      ).toBe('bloodied');

      // Gracefully ignores invalid JSON strings
      expect(
        getTokenDamageOverlayState({
          name: 'Corrupted Token',
          status_effects: 'invalid json [',
          conditions: 'not json',
        })
      ).toBeNull();
    });

    it('prioritizes "dead" and "critical" over "wounded" status when STA is below 20% or 0', () => {
      expect(
        getTokenDamageOverlayState({
          current_hp: 5,
          max_hp: 50,
          status_effects: ['wounded'],
          conditions: ['Wounded'],
        })
      ).toBe('critical');

      expect(
        getTokenDamageOverlayState({
          current_hp: 0,
          max_hp: 50,
          status_effects: ['wounded'],
        })
      ).toBe('dead');
    });
  });

  describe('drawTokenDamageOverlay', () => {
    function createMockCtx() {
      const stops = [];
      const fillStyles = [];
      const points = [];
      const gradientMock = {
        addColorStop: vi.fn((offset, color) => stops.push({ offset, color })),
      };
      const ctx = {
        stops,
        fillStyles,
        points,
        gradientMock,
        save: vi.fn(),
        restore: vi.fn(),
        beginPath: vi.fn(),
        arc: vi.fn(),
        clip: vi.fn(),
        moveTo: vi.fn((x, y) => points.push({ x, y })),
        lineTo: vi.fn((x, y) => points.push({ x, y })),
        quadraticCurveTo: vi.fn(),
        closePath: vi.fn(),
        stroke: vi.fn(),
        fill: vi.fn(() => fillStyles.push(ctx.fillStyle)),
        createLinearGradient: vi.fn(() => gradientMock),
        fillStyle: null,
        strokeStyle: null,
        lineWidth: 1,
        lineCap: 'butt',
      };
      return ctx;
    }

    it('draws full transparent red circle and dark maroon paintbrushed X inside border when state is "dead"', () => {
      const ctx = createMockCtx();
      const cx = 100;
      const cy = 100;
      const radius = 20;
      drawTokenDamageOverlay(ctx, 'dead', cx, cy, radius);

      expect(ctx.save).toHaveBeenCalled();
      expect(ctx.arc).toHaveBeenCalledWith(cx, cy, radius, 0, Math.PI * 2);
      expect(ctx.arc).toHaveBeenCalledWith(cx, cy, radius - 2, 0, Math.PI * 2);
      expect(ctx.fillStyles[0]).toBe('rgba(184, 16, 32, 0.63)');
      expect(ctx.fillStyles).toContain('rgba(74, 8, 22, 0.92)');
      expect(ctx.stroke).toHaveBeenCalled();
      expect(ctx.points.length).toBeGreaterThan(0);
      for (const pt of ctx.points) {
        expect(Math.hypot(pt.x - cx, pt.y - cy)).toBeLessThan(radius - 2);
      }
      expect(ctx.restore).toHaveBeenCalled();
    });

    it('draws bottom-up linear gradient to mid-token when state is "bloodied"', () => {
      const ctx = createMockCtx();
      drawTokenDamageOverlay(ctx, 'bloodied', 100, 100, 20);

      // bottomY = 120, endY = 100 - 20 * 0.10 = 98
      expect(ctx.createLinearGradient).toHaveBeenCalledWith(100, 120, 100, 98);
      expect(ctx.stops[0].offset).toBe(0);
      expect(ctx.stops[ctx.stops.length - 1]).toEqual({ offset: 1, color: 'rgba(206, 24, 40, 0)' });
      expect(ctx.fill).toHaveBeenCalled();
      expect(ctx.stroke).not.toHaveBeenCalled();
    });

    it('draws higher bottom-up linear gradient when state is "critical"', () => {
      const ctx = createMockCtx();
      drawTokenDamageOverlay(ctx, 'critical', 100, 100, 20);

      // bottomY = 120, endY = 100 - 20 * 0.65 = 87
      expect(ctx.createLinearGradient).toHaveBeenCalledWith(100, 120, 100, 87);
      expect(ctx.stops[0].offset).toBe(0);
      expect(ctx.stops[ctx.stops.length - 1]).toEqual({ offset: 1, color: 'rgba(204, 19, 36, 0)' });
      expect(ctx.fill).toHaveBeenCalled();
      expect(ctx.stroke).not.toHaveBeenCalled();
    });

    it('uses wine-red linear gradients for player tokens when bloodied or critical', () => {
      const bloodiedCtx = createMockCtx();
      drawTokenDamageOverlay(bloodiedCtx, 'bloodied', 100, 100, 20, { isPlayer: true });
      expect(bloodiedCtx.createLinearGradient).toHaveBeenCalledWith(100, 120, 100, 98);
      expect(bloodiedCtx.stops[0]).toEqual({ offset: 0, color: 'rgba(158, 22, 56, 0.70)' });
      expect(bloodiedCtx.stops[bloodiedCtx.stops.length - 1]).toEqual({ offset: 1, color: 'rgba(158, 22, 56, 0)' });
      expect(bloodiedCtx.stroke).not.toHaveBeenCalled();

      const criticalCtx = createMockCtx();
      drawTokenDamageOverlay(criticalCtx, 'critical', 100, 100, 20, { isPlayer: true });
      expect(criticalCtx.createLinearGradient).toHaveBeenCalledWith(100, 120, 100, 87);
      expect(criticalCtx.stops[0]).toEqual({ offset: 0, color: 'rgba(152, 18, 52, 0.80)' });
      expect(criticalCtx.stops[criticalCtx.stops.length - 1]).toEqual({ offset: 1, color: 'rgba(152, 18, 52, 0)' });
      expect(criticalCtx.stroke).not.toHaveBeenCalled();
    });

    it('draws wine-red circle and dark grey paintbrushed X inside border for player token at 0 STA', () => {
      const ctx = createMockCtx();
      const cx = 100;
      const cy = 100;
      const radius = 20;
      drawTokenDamageOverlay(ctx, 'dead', cx, cy, radius, { isPlayer: true });

      expect(ctx.arc).toHaveBeenCalledWith(cx, cy, radius, 0, Math.PI * 2);
      expect(ctx.arc).toHaveBeenCalledWith(cx, cy, radius - 2, 0, Math.PI * 2);
      expect(ctx.fillStyles[0]).toBe('rgba(138, 16, 48, 0.64)');
      expect(ctx.fillStyles).toContain('rgba(42, 45, 50, 0.94)');
      expect(ctx.stroke).toHaveBeenCalled();
      expect(ctx.points.length).toBeGreaterThan(0);
      for (const pt of ctx.points) {
        expect(Math.hypot(pt.x - cx, pt.y - cy)).toBeLessThan(radius - 2);
      }
    });
  });
});
