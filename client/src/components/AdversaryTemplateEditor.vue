<template>
  <form class="adversary-template-editor" @submit.prevent="submitSave">
    <!-- Core Identity & Stats -->
    <div class="editor-grid">
      <div class="editor-field editor-span-2">
        <label>Name</label>
        <input v-model="form.name" type="text" class="editor-input editor-name-input" required />
      </div>
      <div class="editor-field">
        <label>Threat Tier</label>
        <select v-model.number="form.threat_tier" class="editor-input">
          <option v-for="t in [1, 2, 3, 4, 5]" :key="t" :value="t">Tier {{ t }}</option>
        </select>
      </div>
      <div class="editor-field">
        <label>Category</label>
        <select v-model="form.category" class="editor-input">
          <option value="npc">NPC</option>
          <option value="creature">Creature</option>
        </select>
      </div>
      <div class="editor-field">
        <label>Max STA (HP)</label>
        <input v-model.number="form.hp_max" type="number" min="1" class="editor-input editor-hp-input" required />
      </div>
      <div class="editor-field">
        <label>Initiative Mod</label>
        <input v-model.number="form.initiative_mod" type="number" class="editor-input" />
      </div>
      <div class="editor-field">
        <label>Movement</label>
        <input v-model="form.movement" type="text" class="editor-input" placeholder="e.g. 12 m/s" />
      </div>
      <div class="editor-field">
        <label>Max ESS (Optional)</label>
        <input v-model="form.ess_max" type="number" min="0" class="editor-input" placeholder="None" />
      </div>
      <div class="editor-field editor-span-2">
        <label>Defenses & Armor</label>
        <input v-model="form.defense_summary" type="text" class="editor-input" placeholder="e.g. DR 1/4, Evade 35%" />
      </div>
    </div>

    <!-- Combat Actions & Attacks -->
    <div class="editor-section">
      <div class="editor-section-header">
        <span class="editor-section-title">Combat Actions & Attacks</span>
        <button type="button" class="btn-add-row btn-add-action" @click="addAction">
          + Add Attack
        </button>
      </div>
      <div v-if="form.actions.length === 0" class="editor-empty">
        No attacks defined. Click "+ Add Attack" to add one.
      </div>
      <div v-for="(act, idx) in form.actions" :key="'act-' + idx" class="editor-action-card">
        <div class="editor-action-top">
          <input
            v-model="act.name"
            type="text"
            class="editor-input editor-action-name"
            placeholder="Attack Name (e.g. Claw)"
            required
          />
          <button
            type="button"
            class="btn-remove-row btn-remove-action"
            title="Remove attack"
            @click="removeAction(idx)"
          >
            ✕
          </button>
        </div>
        <div class="editor-action-metrics">
          <div class="editor-field">
            <label>To Hit %</label>
            <input
              v-model.number="act.target_pct"
              type="number"
              min="1"
              max="200"
              class="editor-input editor-action-pct"
              required
            />
          </div>
          <div class="editor-field">
            <label>Damage</label>
            <input
              v-model="act.damage"
              type="text"
              class="editor-input editor-action-dmg"
              placeholder="e.g. 2d10+2, 1d10, 5"
              required
            />
          </div>
          <div class="editor-field">
            <label>Range</label>
            <input
              v-model="act.range"
              type="text"
              class="editor-input editor-action-range"
              placeholder="Melee / 20m"
            />
          </div>
          <div class="editor-field">
            <label>ESS Cost</label>
            <input
              v-model.number="act.ess_cost"
              type="number"
              min="0"
              class="editor-input editor-action-ess"
              placeholder="0"
            />
          </div>
        </div>
        <div class="editor-field">
          <input
            v-model="act.description"
            type="text"
            class="editor-input editor-action-desc"
            placeholder="Notes / Special effect (optional)"
          />
        </div>
      </div>
    </div>

    <!-- Special Traits & Skills -->
    <div class="editor-section">
      <div class="editor-section-header">
        <span class="editor-section-title">Special Traits & Skills</span>
        <button type="button" class="btn-add-row btn-add-trait" @click="addTrait">
          + Add Trait
        </button>
      </div>
      <div v-if="form.traits.length === 0" class="editor-empty">
        No traits defined.
      </div>
      <div v-for="(tr, idx) in form.traits" :key="'tr-' + idx" class="editor-trait-card">
        <div class="editor-action-top">
          <input
            v-model="tr.name"
            type="text"
            class="editor-input editor-trait-name"
            placeholder="Trait Name"
            required
          />
          <button
            type="button"
            class="btn-remove-row btn-remove-trait"
            title="Remove trait"
            @click="removeTrait(idx)"
          >
            ✕
          </button>
        </div>
        <input
          v-model="tr.description"
          type="text"
          class="editor-input editor-trait-desc"
          placeholder="Trait description"
        />
      </div>
    </div>

    <div v-if="error" class="editor-error-banner">
      ⚠️ {{ error }}
    </div>

    <div class="editor-footer">
      <button type="button" class="btn-cancel-template-edits" :disabled="saving" @click="$emit('cancel')">
        Cancel
      </button>
      <button type="submit" class="btn-save-template-edits" :disabled="saving">
        {{ saving ? 'Saving...' : '💾 Save Changes' }}
      </button>
    </div>
  </form>
</template>

<script>
export default {
  name: 'AdversaryTemplateEditor',
  props: {
    template: {
      type: Object,
      required: true,
    },
    saving: {
      type: Boolean,
      default: false,
    },
    error: {
      type: String,
      default: '',
    },
  },
  emits: ['save', 'cancel'],
  data() {
    return {
      form: this.buildFormState(this.template),
    };
  },
  watch: {
    'template.template_id'() {
      this.form = this.buildFormState(this.template);
    },
  },
  methods: {
    buildFormState(tpl) {
      const source = tpl || {};
      const sysEss = source.system_data?.ess_max;
      return {
        name: source.name || '',
        category: source.category || 'npc',
        threat_tier: Number(source.threat_tier) || 1,
        hp_max: Number(source.hp_max) || 20,
        initiative_mod: Number(source.initiative_mod) || 0,
        movement: source.movement || '12 m/s',
        defense_summary: source.defense_summary || '',
        ess_max: sysEss !== undefined && sysEss !== null && sysEss !== '' ? Number(sysEss) : '',
        actions: Array.isArray(source.actions)
          ? source.actions.map((a) => ({
              name: a?.name || '',
              target_pct: Number(a?.target_pct) || 50,
              damage: a?.damage || '1d10',
              range: a?.range || '',
              ess_cost: a?.ess_cost !== undefined && a?.ess_cost !== null ? Number(a.ess_cost) : 0,
              description: a?.description || '',
            }))
          : [],
        traits: Array.isArray(source.traits)
          ? source.traits.map((t) => ({
              name: t?.name || '',
              description: t?.description || '',
            }))
          : [],
      };
    },
    addAction() {
      this.form.actions.push({
        name: 'New Attack',
        target_pct: 50,
        damage: '1d10',
        range: 'Melee',
        ess_cost: 0,
        description: '',
      });
    },
    removeAction(idx) {
      this.form.actions.splice(idx, 1);
    },
    addTrait() {
      this.form.traits.push({
        name: 'New Trait',
        description: '',
      });
    },
    removeTrait(idx) {
      this.form.traits.splice(idx, 1);
    },
    submitSave() {
      const systemData = { ...(this.template?.system_data || {}) };
      if (this.form.ess_max === '' || this.form.ess_max === null || this.form.ess_max === undefined) {
        delete systemData.ess_max;
      } else {
        const parsedEss = Number(this.form.ess_max);
        if (Number.isFinite(parsedEss) && parsedEss >= 0) {
          systemData.ess_max = Math.round(parsedEss);
        }
      }

      this.$emit('save', {
        name: String(this.form.name || '').trim(),
        category: this.form.category,
        threat_tier: Number(this.form.threat_tier) || 1,
        hp_max: Math.max(1, Math.round(Number(this.form.hp_max) || 1)),
        initiative_mod: Math.round(Number(this.form.initiative_mod) || 0),
        movement: String(this.form.movement || '').trim(),
        defense_summary: String(this.form.defense_summary || '').trim(),
        actions: this.form.actions.map((a) => ({
          name: String(a.name || '').trim() || 'Attack',
          target_pct: Math.min(200, Math.max(1, Math.round(Number(a.target_pct) || 50))),
          damage: String(a.damage || '').trim() || '1d10',
          range: String(a.range || '').trim(),
          ess_cost: Number.isFinite(Number(a.ess_cost)) ? Math.max(0, Math.round(Number(a.ess_cost))) : 0,
          description: String(a.description || '').trim(),
        })),
        traits: this.form.traits.map((t) => ({
          name: String(t.name || '').trim() || 'Trait',
          description: String(t.description || '').trim(),
        })),
        system_data: systemData,
      });
    },
  },
};
</script>

<style scoped>
.adversary-template-editor {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.editor-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.editor-span-2 {
  grid-column: span 2;
}

.editor-field {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.editor-field label {
  font-size: 0.66rem;
  font-weight: 600;
  text-transform: uppercase;
  color: #8b949e;
  letter-spacing: 0.04em;
}

.editor-input {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  padding: 4px 7px;
  font-size: 0.78rem;
  border: 1px solid #30363d;
  border-radius: 4px;
  background: #0d1117;
  color: #cecece;
  box-shadow: none;
}

.editor-input:focus {
  outline: none;
  border-color: #38bdf8;
  box-shadow: 0 0 6px rgba(56, 189, 248, 0.3);
}

.editor-section {
  display: flex;
  flex-direction: column;
  gap: 7px;
  border-top: 1px solid #30363d;
  padding-top: 10px;
}

.editor-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.editor-section-title {
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  color: #00ffff;
  letter-spacing: 0.04em;
}

.btn-add-row {
  background: rgba(56, 189, 248, 0.14);
  border: 1px solid rgba(56, 189, 248, 0.5);
  color: #38bdf8;
  border-radius: 4px;
  padding: 3px 8px;
  font-size: 0.7rem;
  font-weight: 600;
  cursor: pointer;
}

.btn-add-row:hover {
  background: rgba(56, 189, 248, 0.28);
  color: #e0f2fe;
}

.editor-empty {
  font-size: 0.74rem;
  color: #8b949e;
  font-style: italic;
}

.editor-action-card,
.editor-trait-card {
  background: #0d1117;
  border: 1px solid #30363d;
  border-radius: 6px;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.editor-action-top {
  display: flex;
  align-items: center;
  gap: 6px;
}

.editor-action-name,
.editor-trait-name {
  flex: 1;
  font-weight: 600;
}

.btn-remove-row {
  background: rgba(248, 81, 73, 0.14);
  border: 1px solid rgba(248, 81, 73, 0.45);
  color: #f85149;
  border-radius: 4px;
  padding: 2px 7px;
  font-size: 0.72rem;
  cursor: pointer;
  flex-shrink: 0;
}

.btn-remove-row:hover {
  background: rgba(248, 81, 73, 0.3);
  color: #fecaca;
}

.editor-action-metrics {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px;
}

.editor-error-banner {
  background: rgba(248, 81, 73, 0.14);
  border: 1px solid #f85149;
  color: #fca5a5;
  padding: 6px 8px;
  border-radius: 4px;
  font-size: 0.76rem;
}

.editor-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 4px;
}

.btn-cancel-template-edits,
.btn-save-template-edits {
  border-radius: 5px;
  padding: 6px 12px;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
}

.btn-cancel-template-edits {
  background: #21262d;
  border: 1px solid #30363d;
  color: #cecece;
}

.btn-cancel-template-edits:hover:not(:disabled) {
  background: #30363d;
}

.btn-save-template-edits {
  background: #238636;
  border: 1px solid #3fb950;
  color: #ffffff;
}

.btn-save-template-edits:hover:not(:disabled) {
  background: #2ea043;
}

.btn-save-template-edits:disabled,
.btn-cancel-template-edits:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
</style>
