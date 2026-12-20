import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('Shared Rolls & Roll Log Integration', () => {
  const rpgViewPath = path.resolve(__dirname, '../src/views/RpgVttView.vue');
  const spaceViewPath = path.resolve(__dirname, '../src/views/WorldVttView.vue');
  const rpgContent = fs.readFileSync(rpgViewPath, 'utf8');
  const spaceContent = fs.readFileSync(spaceViewPath, 'utf8');

  it('RPG VTT registers socket listeners for roll:created and roll:cleared', () => {
    expect(rpgContent).toContain("socket.on('roll:created'");
    expect(rpgContent).toContain("socket.on('roll:cleared'");
    expect(rpgContent).toContain("socket.off('roll:created', onSocketRollCreated)");
    expect(rpgContent).toContain("socket.off('roll:cleared', onSocketRollCleared)");
  });

  it('World VTT does NOT register socket listeners for roll:created or roll:cleared (dice exclusive to RPG VTT)', () => {
    expect(spaceContent).not.toContain("socket.on('roll:created'");
    expect(spaceContent).not.toContain("socket.on('roll:cleared'");
  });

  it('fetches roll history from /api/rolls?mode=rpg on RPG VTT mount', () => {
    expect(rpgContent).toContain('/api/rolls?mode=rpg');
    expect(spaceContent).not.toContain('/api/rolls');
  });

  it('posts rolls to /api/rolls in RPG VTT when rolling percentile or damage', () => {
    expect(rpgContent).toContain("method: 'POST'");
    expect(rpgContent).toContain("body: JSON.stringify");
    expect(rpgContent).toContain("mode: 'rpg'");
    expect(spaceContent).not.toContain("mode: 'world'");
  });

  it('restricts the Clear button to Game Masters in RPG VTT', () => {
    expect(rpgContent).toMatch(/v-if="isGm"[^>]*class="btn-roll-log-clear"/);
  });

  it('renders roller username and role badge in Roll Log HUD in RPG VTT', () => {
    expect(rpgContent).toContain('roll-user-badge');
    expect(rpgContent).toContain('item.username');
  });

  it('renders roller username and role badge in floating HUD banners in RPG VTT', () => {
    expect(rpgContent).toContain('lastPercentileRoll.username');
    expect(rpgContent).toContain('lastDamageRoll.username');
  });

  it('uses formatRollTime helper in Roll Log template in RPG VTT', () => {
    expect(rpgContent).toContain('formatRollTime(item)');
  });

  it('uses lastDamageRoll.dice?.length for breakdown fallback in RPG VTT', () => {
    expect(rpgContent).toContain("lastDamageRoll.dice?.length ? lastDamageRoll.dice.join(' + ') : lastDamageRoll.breakdown");
  });

  it('uses consistent &times; HTML entity for HUD banner close buttons in RPG VTT', () => {
    const rpgMatches = rpgContent.match(/class="hud-close"[^>]*>&times;<\/button>/g);
    expect(rpgMatches?.length).toBe(3);
  });

  it('keeps the rolling user\'s sheet rolls on their character sheet instead of displaying them on their VTT', () => {
    const socketBlock = rpgContent.slice(rpgContent.indexOf("socket.on('roll:created'"), rpgContent.indexOf("socket.on('roll:updated'"));
    expect(socketBlock).toContain("const isFromSheet = roll.source === 'sheet' || roll.rollSummary?.source === 'sheet';");
    expect(socketBlock).toContain('const isMyRoll = roll.userId === authStore.user?.id');
    // User's own sheet roll does not display VTT HUD banner or run VTT 3D dice
    expect(socketBlock).toMatch(/if \(isFromSheet\) \{\s*if \(isMyRoll\) \{\s*\/\/[^\n]*\s*\} else \{/);
    expect(rpgContent).not.toContain('registerVtt3dRollResponder');
    expect(rpgContent).not.toContain('consumePendingSheetVttRoll');
  });

  it('ensures remote clients only receive HUD banner and remote audio without executing 3D dice physics animation', () => {
    const socketBlock = rpgContent.slice(rpgContent.indexOf("socket.on('roll:created'"), rpgContent.indexOf("socket.on('roll:updated'"));
    expect(socketBlock).toContain('const isMyRoll = roll.userId === authStore.user?.id');
    expect(socketBlock).toContain('playDiceSound({ isRemote: true });');
    expect(socketBlock).toContain('showPercentileBannerForRoll(roll);');
    expect(socketBlock).toContain('showDamageBannerForRoll(roll);');
    // Ensure socket.on('roll:created') does NOT contain executeQueuedDiceRoll directly
    expect(socketBlock).not.toContain('executeQueuedDiceRoll');
  });
});

describe('formatRollTime helper behavior', () => {
  function formatRollTime(item) {
    if (!item) return '';
    const raw = item.createdAt || item.timestamp;
    if (!raw) return '';
    const dateStr = typeof raw === 'string' && raw.includes(' ') && !raw.includes('T') ? raw.replace(' ', 'T') + 'Z' : raw;
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? String(raw) : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  }

  it('formats ISO 8601 UTC timestamp', () => {
    const res = formatRollTime({ createdAt: '2026-10-16T14:30:15.000Z' });
    expect(res).toMatch(/^\d{2}:\d{2}:\d{2}$/);
  });

  it('formats SQLite UTC space-delimited timestamp', () => {
    const res = formatRollTime({ createdAt: '2026-10-16 14:30:15' });
    expect(res).toMatch(/^\d{2}:\d{2}:\d{2}$/);
  });

  it('returns empty string for missing or null items', () => {
    expect(formatRollTime(null)).toBe('');
    expect(formatRollTime({})).toBe('');
  });
});
