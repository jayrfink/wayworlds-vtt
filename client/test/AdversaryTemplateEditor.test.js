/**
 * @vitest-environment happy-dom
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import AdversaryTemplateEditor from '../src/components/AdversaryTemplateEditor.vue';
import AdversaryTokenHud from '../src/components/AdversaryTokenHud.vue';
import StockAdversaryModal from '../src/components/StockAdversaryModal.vue';

const sampleTemplate = {
  template_id: 'dawn-elf-outrider-t1',
  name: 'Dawn Elf Outrider',
  category: 'npc',
  threat_tier: 1,
  hp_max: 24,
  initiative_mod: 3,
  movement: '14 m/s',
  defense_summary: 'Light Leather (1/4 DR)',
  actions: [
    { name: 'Longbow', target_pct: 55, damage: '2d10', range: '40m', ess_cost: 0, description: 'Quick shot' },
    { name: 'Shortsword', target_pct: 50, damage: '1d10+2', range: 'Melee', ess_cost: 0, description: '' },
  ],
  traits: [
    { name: 'Keen Sight', description: 'Ignores dim light penalty' },
  ],
  system_data: { ess_max: 12 },
};

describe('AdversaryTemplateEditor', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });
  it('populates fields from template and supports editing, adding, and removing attacks & traits', async () => {
    const wrapper = mount(AdversaryTemplateEditor, {
      props: { template: sampleTemplate },
    });

    expect(wrapper.find('.editor-name-input').element.value).toBe('Dawn Elf Outrider');
    expect(wrapper.findAll('.editor-action-card')).toHaveLength(2);
    expect(wrapper.findAll('.editor-trait-card')).toHaveLength(1);

    // Edit first attack name, to-hit %, and damage
    await wrapper.find('.editor-action-name').setValue('Sunfire Bow');
    await wrapper.find('.editor-action-pct').setValue(70);
    await wrapper.find('.editor-action-dmg').setValue('3d10+2');

    // Remove second attack, then add a brand new attack
    await wrapper.findAll('.btn-remove-action')[1].trigger('click');
    expect(wrapper.findAll('.editor-action-card')).toHaveLength(1);

    await wrapper.find('.btn-add-action').trigger('click');
    const actionCards = wrapper.findAll('.editor-action-card');
    expect(actionCards).toHaveLength(2);
    await actionCards[1].find('.editor-action-name').setValue('Dagger');
    await actionCards[1].find('.editor-action-dmg').setValue('1d10');

    // Add and edit a trait
    await wrapper.find('.btn-add-trait').trigger('click');
    const traitCards = wrapper.findAll('.editor-trait-card');
    expect(traitCards).toHaveLength(2);
    await traitCards[1].find('.editor-trait-name').setValue('Ambush');
    await traitCards[1].find('.editor-trait-desc').setValue('+15% on surprise turn');

    await wrapper.find('form').trigger('submit');

    const emitted = wrapper.emitted('save');
    expect(emitted).toBeTruthy();
    const payload = emitted[0][0];
    expect(payload.name).toBe('Dawn Elf Outrider');
    expect(payload.actions).toHaveLength(2);
    expect(payload.actions[0]).toMatchObject({
      name: 'Sunfire Bow',
      target_pct: 70,
      damage: '3d10+2',
    });
    expect(payload.actions[1]).toMatchObject({
      name: 'Dagger',
      damage: '1d10',
    });
    expect(payload.traits).toHaveLength(2);
    expect(payload.traits[1]).toEqual({
      name: 'Ambush',
      description: '+15% on surprise turn',
    });
    wrapper.unmount();
  });

  it('shows inline Edit button only to GMs in AdversaryTokenHud and toggles the editor', async () => {
    const token = {
      id: 109,
      template_id: sampleTemplate.template_id,
      name: 'Dawn Elf Outrider #1',
      current_hp: 24,
      max_hp: 24,
      ess_current: 12,
      conditions: [],
      template: sampleTemplate,
    };

    const playerWrapper = mount(AdversaryTokenHud, {
      props: { token, isGm: false },
    });
    expect(playerWrapper.find('.btn-hud-edit-template').exists()).toBe(false);
    playerWrapper.unmount();

    const gmWrapper = mount(AdversaryTokenHud, {
      props: { token, isGm: true },
    });
    const editBtn = gmWrapper.find('.btn-hud-edit-template');
    expect(editBtn.exists()).toBe(true);
    expect(gmWrapper.findComponent(AdversaryTemplateEditor).exists()).toBe(false);

    await editBtn.trigger('click');
    expect(gmWrapper.findComponent(AdversaryTemplateEditor).exists()).toBe(true);

    await gmWrapper.find('.btn-cancel-template-edits').trigger('click');
    expect(gmWrapper.findComponent(AdversaryTemplateEditor).exists()).toBe(false);
    gmWrapper.unmount();
  });

  it('exposes Edit Stats button for existing templates in StockAdversaryModal', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url) => {
        if (String(url).includes('/api/adversaries')) {
          return { ok: true, json: async () => [sampleTemplate] };
        }
        return { ok: true, json: async () => ({ folders: ['tokens'] }) };
      })
    );

    const wrapper = mount(StockAdversaryModal, {
      props: { modelValue: false },
    });
    await wrapper.setProps({ modelValue: true });
    await flushPromises();

    const editBtn = wrapper.find('.btn-edit-template');
    expect(editBtn.exists()).toBe(true);
    await editBtn.trigger('click');
    expect(wrapper.findComponent(AdversaryTemplateEditor).exists()).toBe(true);
    wrapper.unmount();
    vi.unstubAllGlobals();
  });
});
