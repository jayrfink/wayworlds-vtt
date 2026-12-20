/**
 * @vitest-environment happy-dom
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import fs from 'fs';
import path from 'path';
import CharacterSheetsView from '../src/views/CharacterSheetsView.vue';
import { useAuthStore } from '../src/stores/auth.js';
import { registerVtt3dRollResponder } from '../src/utils/sheetDiceBridge.js';

describe('Skills Card Strike & Shoot Action Buttons', () => {
  let pinia;
  let auth;

  beforeEach(() => {
    pinia = createPinia();
    setActivePinia(pinia);
    auth = useAuthStore();
    auth.user = { id: 1, username: 'testplayer', role: 'Player' };
  });

  it('calculates Strike % and Shoot % accurately with and without skills', () => {
    const vm = {
      selectedChar: {
        str: 40,
        dex: 60,
        skills: [
          { name: 'Melee Weapons', level: 2 },
          { name: 'Ranged Weapons', level: 3 },
        ],
      },
      derivedMeleeHit: 30, // max(ceil(40/2)=20, ceil(60/2)=30) = 30%
      derivedRangedHit: 30, // ceil(60/2) = 30%
    };

    const strikeTotalPct = CharacterSheetsView.computed.strikeTotalPct.call(vm);
    const shootTotalPct = CharacterSheetsView.computed.shootTotalPct.call(vm);

    // 30 base + (2 * 10) = 50%
    expect(strikeTotalPct).toBe(50);
    // 30 base + (3 * 10) = 60%
    expect(shootTotalPct).toBe(60);

    // Without skills fallback
    const vmNoSkills = {
      selectedChar: {
        str: 50,
        dex: 50,
        skills: [],
      },
      derivedMeleeHit: 25,
      derivedRangedHit: 25,
    };
    expect(CharacterSheetsView.computed.strikeTotalPct.call(vmNoSkills)).toBe(25);
    expect(CharacterSheetsView.computed.shootTotalPct.call(vmNoSkills)).toBe(25);
  });

  it('renders Strike and Shoot buttons before skill records inside Skills & Experience card', async () => {
    const origFetch = global.fetch;
    const mockPostRoll = vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve({ id: 101 }) });
    global.fetch = vi.fn().mockImplementation((url, options) => {
      if (url === '/api/characters') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([{
            id: 1,
            user_id: 1,
            name: 'Kaelen',
            race: 'Dawn Elf',
            psa: 'Martial',
            str: 50,
            dex: 60,
            rs: 50,
            current_stamina: 45,
            max_stamina: 45,
            skills: [
              { name: 'Melee Weapons', level: 1 },
              { name: 'Ranged Weapons', level: 2 },
            ],
          }]),
        });
      }
      if (url === '/api/rolls' && options?.method === 'POST') {
        return mockPostRoll(url, options);
      }
      return Promise.resolve({ ok: true, json: () => Promise.resolve([]) });
    });

    try {
      const wrapper = mount(CharacterSheetsView, {
        global: {
          stubs: {
            ImageBrowserModal: true,
          },
        },
      });
      await flushPromises();

      const skillsCard = wrapper.find('.skills-card');
      expect(skillsCard.exists()).toBe(true);

      const combatBar = skillsCard.find('.combat-actions-bar');
      expect(combatBar.exists()).toBe(true);

      const strikeBtn = combatBar.find('.btn-strike-action');
      expect(strikeBtn.exists()).toBe(true);
      expect(strikeBtn.text()).toContain('Strike');
      expect(strikeBtn.text()).not.toContain('⚔️');
      // 30 base + 10 = 40%
      expect(strikeBtn.text()).toContain('(40%)');

      const shootBtn = combatBar.find('.btn-shoot-action');
      expect(shootBtn.exists()).toBe(true);
      expect(shootBtn.text()).toContain('Shoot');
      expect(shootBtn.text()).not.toContain('🏹');
      // 30 base + 20 = 50%
      expect(shootBtn.text()).toContain('(50%)');

      // Click Strike and verify POST /api/rolls with source: 'sheet'
      await strikeBtn.trigger('click');
      await flushPromises();

      expect(mockPostRoll).toHaveBeenCalled();
      const strikeCall = JSON.parse(mockPostRoll.mock.calls[0][1].body);
      expect(strikeCall.mode).toBe('rpg');
      expect(strikeCall.type).toBe('percentile');
      expect(strikeCall.source).toBe('sheet');
      expect(strikeCall.label).toMatch(/Kaelen: Strike \(40%\)/);

      // Verify floating pop-up HUD appears (and does NOT insert inline inside .skills-card)
      expect(skillsCard.find('.combat-action-banner').exists()).toBe(false);
      const popupHud = wrapper.find('.sheet-roll-popup-hud.combat-action-banner');
      expect(popupHud.exists()).toBe(true);
      expect(popupHud.text()).toMatch(/SUCCESS|FAILURE/);

      // Click Shoot and verify POST /api/rolls
      await shootBtn.trigger('click');
      await flushPromises();

      const shootCall = JSON.parse(mockPostRoll.mock.calls[1][1].body);
      expect(shootCall.mode).toBe('rpg');
      expect(shootCall.type).toBe('percentile');
      expect(shootCall.source).toBe('sheet');
      expect(shootCall.label).toMatch(/Kaelen: Shoot \(50%\)/);

      // Verify % Die button is rendered to the right of Shoot button
      const pctBtn = combatBar.find('.btn-percentile-action');
      expect(pctBtn.exists()).toBe(true);
      expect(pctBtn.text()).toContain('% Die');
      expect(pctBtn.text()).not.toContain('🎲');

      // Click % Die and verify POST /api/rolls
      await pctBtn.trigger('click');
      await flushPromises();

      const pctCall = JSON.parse(mockPostRoll.mock.calls[2][1].body);
      expect(pctCall.mode).toBe('rpg');
      expect(pctCall.type).toBe('percentile');
      expect(pctCall.source).toBe('sheet');
      expect(pctCall.label).toContain('Kaelen: % Die (d100)');

      // Verify d10(s) roller is rendered to the right of % Die button
      const d10Group = combatBar.find('.sheet-d10-roller-group');
      expect(d10Group.exists()).toBe(true);

      const d10MainBtn = d10Group.find('.btn-d10-main');
      expect(d10MainBtn.exists()).toBe(true);
      expect(d10MainBtn.text()).toContain('d10s (1d10)');
      expect(d10MainBtn.text()).not.toContain('💥');

      const stepBtns = d10Group.findAll('.btn-d10-step');
      expect(stepBtns.length).toBe(2);
      const minusBtn = stepBtns[0];
      const plusBtn = stepBtns[1];
      expect(minusBtn.text()).toBe('−');
      expect(plusBtn.text()).toBe('+');

      // Adjust dice count with stepper
      await plusBtn.trigger('click');
      await plusBtn.trigger('click');
      expect(d10MainBtn.text()).toContain('d10s (3d10)');

      await minusBtn.trigger('click');
      expect(d10MainBtn.text()).toContain('d10s (2d10)');

      // Click d10(s) button and verify POST /api/rolls
      await d10MainBtn.trigger('click');
      await flushPromises();

      const d10Call = JSON.parse(mockPostRoll.mock.calls[3][1].body);
      expect(d10Call.mode).toBe('rpg');
      expect(d10Call.type).toBe('damage');
      expect(d10Call.source).toBe('sheet');
      expect(d10Call.label).toContain('Kaelen: 2d10');
      expect(d10Call.rollSummary.count).toBe(2);
      expect(d10Call.rollSummary.dice.length).toBe(2);
    } finally {
      global.fetch = origFetch;
    }
  });

  it('styles combat action buttons with padding left of Strike button and padding/gap between buttons in one row', () => {
    const sheetViewPath = path.resolve(__dirname, '../src/views/CharacterSheetsView.vue');
    const sheetContent = fs.readFileSync(sheetViewPath, 'utf8');

    expect(sheetContent).toMatch(/\.combat-actions-bar\s*\{[\s\S]*?padding-left:\s*2px;/);
    expect(sheetContent).toMatch(/\.combat-actions-bar\s*\{[\s\S]*?gap:\s*1[024]px;/);
    expect(sheetContent).toMatch(/\.combat-actions-bar\s*\{[\s\S]*?flex-wrap:\s*nowrap;/);
  });

  it('styles Strike, Shoot, Cast, +Lvl, % Die, d10(s), Color Scheme, Background, Dmg/Heal, and Spend/Charge to match the + Skill button style', () => {
    const sheetViewPath = path.resolve(__dirname, '../src/views/CharacterSheetsView.vue');
    const sheetContent = fs.readFileSync(sheetViewPath, 'utf8');

    // Strike, Shoot, % Die, d10(s), +Lvl, and Cast share btn-xp-upgrade
    expect(sheetContent).toContain('class="btn-xp-upgrade btn-combat-action btn-strike-action"');
    expect(sheetContent).toContain('class="btn-xp-upgrade btn-combat-action btn-shoot-action"');
    expect(sheetContent).toContain('class="btn-xp-upgrade btn-combat-action btn-percentile-action"');
    expect(sheetContent).toContain('class="btn-xp-upgrade btn-combat-action btn-d10-main"');
    expect(sheetContent).toContain('class="btn-xp-upgrade btn-d10-step"');
    expect(sheetContent).toContain('class="btn-xp-upgrade btn-cast-spell"');

    // Asserts Cast button has no icon
    expect(sheetContent).not.toMatch(/class="btn-xp-upgrade btn-cast-spell"[^>]*>\s*⚡\s*Cast/);

    // Asserts .btn-xp-upgrade matches + Skill color style
    expect(sheetContent).toMatch(/\.btn-xp-upgrade\s*\{[\s\S]*?background:\s*rgba\(200,\s*200,\s*200,\s*0\.1\)/);
    expect(sheetContent).toMatch(/\.btn-xp-upgrade\s*\{[\s\S]*?border:\s*1px solid rgba\(200,\s*200,\s*200,\s*0\.3\)/);
    expect(sheetContent).toMatch(/\.btn-xp-upgrade\s*\{[\s\S]*?color:\s*#c8c8c8/);
    expect(sheetContent).toMatch(/\.btn-xp-upgrade:hover:not\(:disabled\)\s*\{[\s\S]*?background:\s*rgba\(200,\s*200,\s*200,\s*0\.18\)/);

    // Asserts Color Scheme / Background buttons match + Skill color style
    expect(sheetContent).toMatch(/\.btn-char-color-scheme:not\(\.btn-sheet-visibility\)\s*\{[\s\S]*?background:\s*rgba\(200,\s*200,\s*200,\s*0\.1\)/);
    expect(sheetContent).toMatch(/\.btn-char-color-scheme:not\(\.btn-sheet-visibility\)\s*\{[\s\S]*?border:\s*1px solid rgba\(200,\s*200,\s*200,\s*0\.3\)/);
    expect(sheetContent).toMatch(/\.btn-char-color-scheme:not\(\.btn-sheet-visibility\)\s*\{[\s\S]*?color:\s*#c8c8c8/);

    // Asserts Dmg / Heal and Spend / Charge share uniform width and + Skill color style
    expect(sheetContent).toMatch(/\.btn-pool-popup-trigger\s*\{[\s\S]*?width:\s*112px;[\s\S]*?min-width:\s*112px;[\s\S]*?background:\s*rgba\(200,\s*200,\s*200,\s*0\.1\)/);
    expect(sheetContent).toMatch(/\.btn-pool-popup-trigger\s*\{[\s\S]*?border:\s*1px solid rgba\(200,\s*200,\s*200,\s*0\.3\)/);
    expect(sheetContent).toMatch(/\.btn-pool-popup-trigger\s*\{[\s\S]*?color:\s*#c8c8c8/);
  });

  it('renders a local #sheet-dice-box overlay on CharacterSheetsView and never redirects sheet rolls to VTT', () => {
    const sheetViewPath = path.resolve(__dirname, '../src/views/CharacterSheetsView.vue');
    const sheetContent = fs.readFileSync(sheetViewPath, 'utf8');
    const rpgViewPath = path.resolve(__dirname, '../src/views/RpgVttView.vue');
    const rpgContent = fs.readFileSync(rpgViewPath, 'utf8');

    // CharacterSheetsView renders its own 3D dice container and executes queued 3D dice locally
    expect(sheetContent).toContain('id="sheet-dice-box"');
    expect(sheetContent).toContain('executeQueuedDiceRoll(diceBox, [');
    expect(sheetContent).toContain("theme: 'custom-tens'");
    expect(sheetContent).toContain("theme: 'custom-ones'");
    expect(sheetContent).toContain("theme: 'custom-dmg'");
    expect(sheetContent).not.toContain('requestVtt3dRoll');
    expect(sheetContent).not.toContain('savePendingSheetVttRoll');

    // RpgVttView does not hijack or replay sheet rolls on the VTT
    expect(rpgContent).not.toContain('registerVtt3dRollResponder');
    expect(rpgContent).not.toContain('consumePendingSheetVttRoll');
  });

  it('verifies RpgVttView imports saveDiceColors from diceColorManager.js', () => {
    const rpgViewPath = path.resolve(__dirname, '../src/views/RpgVttView.vue');
    const rpgContent = fs.readFileSync(rpgViewPath, 'utf8');

    // Asserts RpgVttView imports saveDiceColors so preference watcher does not throw ReferenceError
    expect(rpgContent).toMatch(/import\s*\{[^}]*saveDiceColors[^}]*\}\s*from\s*['"]\.\.\/utils\/diceColorManager\.js['"]/);
  });

  it('rolls 3D dice locally on CharacterSheetsView (ignoring any VTT responder) and clears sheet dice on popup auto-close', async () => {
    const origFetch = global.fetch;
    const mockPostRoll = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ id: 777 }),
    });

    global.fetch = vi.fn().mockImplementation((url, options) => {
      if (url === '/api/characters') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([{
            id: 1,
            user_id: 1,
            name: 'Kellervo Nyal',
            race: 'Dawn Elf',
            psa: 'Martial',
            str: 50,
            dex: 60,
            rs: 50,
            current_stamina: 45,
            max_stamina: 45,
            skills: [{ name: 'Melee Weapons', level: 1 }],
          }]),
        });
      }
      if (url === '/api/rolls' && options?.method === 'POST') {
        return mockPostRoll(url, options);
      }
      return Promise.resolve({ ok: true, json: () => Promise.resolve([]) });
    });

    const vttResponderSpy = vi.fn().mockResolvedValue({
      total: 99,
      tens: 9,
      ones: 9,
      valid: true,
    });
    const cleanupResponder = registerVtt3dRollResponder(vttResponderSpy);

    const mockSheetDiceBox = {
      roll: vi.fn().mockResolvedValue([
        { value: 7, sides: 10, theme: 'custom-tens', groupId: 0 },
        { value: 3, sides: 10, theme: 'custom-ones', groupId: 1 },
      ]),
      clear: vi.fn(),
    };

    try {
      const wrapper = mount(CharacterSheetsView, {
        global: { stubs: { ImageBrowserModal: true } },
      });
      await flushPromises();

      // Sheet contains its own 3D dice overlay container
      expect(wrapper.find('#sheet-dice-box').exists()).toBe(true);

      // Attach mock local 3D DiceBox instance to CharacterSheetsView
      wrapper.vm._sheetDiceBoxInstance = mockSheetDiceBox;

      const pctBtn = wrapper.find('.btn-percentile-action');
      await pctBtn.trigger('click');
      await flushPromises();

      // Local sheet DiceBox rolled the dice, and VTT responder was NEVER called
      expect(mockSheetDiceBox.roll).toHaveBeenCalledTimes(1);
      expect(vttResponderSpy).not.toHaveBeenCalled();

      // Sheet banner displays exact settled local 3D roll (73, Tens: 70, Ones: 3)
      const banner = wrapper.find('.combat-action-banner');
      expect(banner.exists()).toBe(true);
      expect(banner.text()).toContain('d100 = 73 [Tens: 70, Ones: 3]');

      // POST /api/rolls payload has exact settled local 3D roll
      const pctCall = JSON.parse(mockPostRoll.mock.calls[0][1].body);
      expect(pctCall.total).toBe(73);
      expect(pctCall.breakdown).toBe('d100=73 [Tens: 70, Ones: 3]');
      expect(pctCall.rollSummary.tens).toBe(7);
      expect(pctCall.rollSummary.ones).toBe(3);
      expect(pctCall.rollSummary.rolledOnSheet3d).toBe(true);

      // Verify handleRollUpdated still updates the sheet banner when a matching update arrives
      wrapper.vm.handleRollUpdated({
        mode: 'rpg',
        roll: {
          id: 777,
          type: 'percentile',
          total: 91,
          rollSummary: {
            actionType: 'percentile',
            characterName: 'Kellervo Nyal',
            d100Roll: 91,
            total: 91,
            tens: 9,
            ones: 1,
            source: 'sheet',
            rolledOnSheet3d: true,
          },
        },
      });
      await flushPromises();
      expect(wrapper.find('.combat-action-banner').text()).toContain('d100 = 91 [Tens: 90, Ones: 1]');

      // Verify auto-close timer dismisses the floating pop-up HUD AND clears local 3D sheet dice after 8 seconds
      vi.useFakeTimers();
      wrapper.vm.scheduleSheetRollPopupClose(8000);
      expect(wrapper.find('.sheet-roll-popup-hud').exists()).toBe(true);
      vi.advanceTimersByTime(8000);
      await flushPromises();
      expect(wrapper.find('.sheet-roll-popup-hud').exists()).toBe(false);
      expect(mockSheetDiceBox.clear).toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
      cleanupResponder();
      global.fetch = origFetch;
    }
  });
});
