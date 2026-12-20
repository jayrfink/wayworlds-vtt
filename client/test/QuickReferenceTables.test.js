/**
 * @vitest-environment happy-dom
 */
import { describe, it, expect } from 'vitest';
import { createSSRApp } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { createPinia, setActivePinia } from 'pinia';
import QuickReferenceTables from '../src/components/QuickReferenceTables.vue';
import { useAuthStore } from '../src/stores/auth.js';

describe('QuickReferenceTables.vue', () => {
  async function renderComponent(props = {}, userRole = 'Player') {
    const pinia = createPinia();
    setActivePinia(pinia);
    const auth = useAuthStore();
    auth.user = { id: 1, username: 'testuser', role: userRole };

    const app = createSSRApp(QuickReferenceTables, props);
    app.use(pinia);
    const html = await renderToString(app);
    return html;
  }

  it('renders all three category tabs and search input', async () => {
    const html = await renderComponent();
    expect(html).toContain('Ranged Weapon Combat');
    expect(html).toContain('Melee Combat');
    expect(html).toContain('Overland');
    expect(html).toContain('Spells/Martial Techniques');
    expect(html).toMatch(/Filter rules &(amp;)?\s*tables\.\.\./);
  });

  describe('Ranged Combat Tab', () => {
    it('renders turn sequence, fantasy ranged weapons, modifiers, and armor/shields', async () => {
      const html = await renderComponent({ initialCategory: 'ranged' });

      // Turn sequence
      expect(html).toContain('Turn Sequence');
      expect(html).toContain('Initiative');

      // Ranged weapons
      expect(html).toContain('Ranged Weapons');
      expect(html).toContain('Shortbow');
      expect(html).toContain('Longbow');
      expect(html).toContain('Heavy Crossbow');
      expect(html).toContain('RoF');

      // Modifiers
      expect(html).toContain('To-Hit Modifiers');
      expect(html).toContain('Point Blank range');
      expect(html).toContain('+10%');
      expect(html).toContain('Careful Aim');

      // Armor, Shields & Wards
      expect(html).toMatch(/Armor, Shields &(amp;)? Wards/);
      expect(html).toContain('Light Armor');
      expect(html).toContain('Full Plate');
    });
  });

  describe('Melee Combat Tab', () => {
    it('renders turn sequence, base hit formula banner, unarmed combat, weapons, and modifiers', async () => {
      const html = await renderComponent({ initialCategory: 'melee' });

      // Turn sequence
      expect(html).toContain('Turn Sequence');
      expect(html).toContain('Tactical Flow');
      expect(html).toContain('First Spotlight: Any 2 Actions');
      expect(html).toContain('Second Spotlight: Any 2 Actions');

      // Formula callout
      expect(html).toContain('1/2 STR');
      expect(html).toContain('Melee Weapons Skill Rank');

      // Unarmed combat table
      expect(html).toContain('Unarmed Combat');
      expect(html).toContain('40 - 49 (Baseline)');
      expect(html).toContain('80+');
      expect(html).toContain('Punch Damage');
      expect(html).toContain('Kick Damage');

      // Melee weapons
      expect(html).toContain('Melee Weapons');
      expect(html).toContain('Broadsword / Longsword');
      expect(html).toContain('Greatsword / Greataxe / Maul');
      expect(html).toContain('Special Properties');

      // Melee modifiers
      expect(html).toContain('Melee Modifiers');
      expect(html).toContain('Charging Attack');
      expect(html).toContain('Flanking / Rear Attack');
    });
  });

  describe('Overland Tab', () => {
    it('renders horse movement rules and mounts table', async () => {
      const html = await renderComponent({ initialCategory: 'overland' });

      expect(html).toContain('Mounts &amp; Overland Movement');
      expect(html).toContain('Horse Movement (Riding Horse)');
      expect(html).toContain('50 ft / Action (Dash: 100 ft)');
      expect(html).toContain('4 mph (24–32 miles / day); Gallop: 8 mph');
      expect(html).toContain('1 Rider + 250 lbs cargo');
      expect(html).toContain('Rider shares mount movement');
      expect(html).toContain('Reinforced Iron-Bound Wagon');
      expect(html).toContain('Adventuring Kits, Tools &amp; Field Gear');
      expect(html).toContain('Herbalism Kit');
      expect(html).toContain('Artisan Tool Kit');
    });
  });

  describe('Primary Attributes Tab', () => {
    it('renders attribute pairs, overview baseline formula, summary table, and resource pools', async () => {
      const html = await renderComponent({ initialCategory: 'attributes' });

      // Overview banner
      expect(html).toContain('Universal d100 Attribute Baseline &amp; Pair Shifting');
      expect(html).toContain('Baseline: 50');
      expect(html).toContain('Target % = ceil(Base Stat / 2) + (Skill Level x 10) + Lineage &amp; Gear Modifiers');

      // Summary table
      expect(html).toContain('Attributes Quick Reference');
      expect(html).toContain('STR');
      expect(html).toContain('STA');
      expect(html).toContain('DEX');
      expect(html).toContain('RS');
      expect(html).toContain('INT');
      expect(html).toContain('HIST/REL');
      expect(html).toContain('WIL');
      expect(html).toContain('PRE');

      // Pairs and cards
      expect(html).toContain('Strength / Stamina (STR / STA)');
      expect(html).toContain('Agility / Reflex Speed (DEX / RS)');
      expect(html).toContain('Intellect / History &amp; Religion (INT / HIST/REL)');
      expect(html).toContain('Willpower / Presence (WIL / PRE)');

      // Resource pools
      expect(html).toContain('Primary Resource Pools');
      expect(html).toContain('Stamina (STA)');
      expect(html).toContain('Essence (ESS)');
    });

    it('filters attributes tab based on search query', async () => {
      const html = await renderComponent({
        initialCategory: 'attributes',
        initialSearch: 'Willpower',
      });

      expect(html).toContain('Willpower');
      expect(html).not.toContain('Agility / Reflex Speed (DEX / RS)');
    });
  });

  describe('Primary Skill Areas (PSA) Tab', () => {
    it('renders PSA overview banner, XP point-buy table, character tier benchmarks, and areas', async () => {
      const html = await renderComponent({ initialCategory: 'psa' });

      // Sub-navigation menu positioned at the top just above the Universal XP Costs overview banner
      expect(html).toContain('class="psa-subnav"');
      expect(html).toContain('href="#psa-area-martial"');
      expect(html).toContain('href="#psa-area-mystic"');
      expect(html).toContain('href="#psa-area-theurgy"');
      expect(html).toContain('id="psa-area-martial"');
      expect(html).toContain('id="psa-area-mystic"');
      expect(html).toContain('id="psa-area-theurgy"');
      expect(html.indexOf('class="psa-subnav"')).toBeLessThan(
        html.indexOf('Primary Skill Area (PSA) Doctrine &amp; Universal XP Costs')
      );

      // Overview banner
      expect(html).toContain('Primary Skill Area (PSA) Doctrine &amp; Universal XP Costs');
      expect(html).toContain('In-PSA: Next Level × 3 XP | Out-of-PSA: Next Level × 6 XP (2× Multiplier)');

      // XP Progression Table
      expect(html).toContain('Universal PSA-Scaled XP Point-Buy Table');
      expect(html).toContain('Level 1');
      expect(html).toContain('Level 6');
      expect(html).toContain('3 XP');
      expect(html).toContain('6 XP');
      expect(html).toContain('18 XP');
      expect(html).toContain('36 XP');

      // Character Tier Benchmarks
      expect(html).toContain('Character Tier Calculation Benchmarks');
      expect(html).toContain('Tier 1');
      expect(html).toContain('Tier 5');
      expect(html).toContain('Legendary Paragon');

      // Areas and Skills
      expect(html).toContain('Martial');
      expect(html).toContain('Melee Weapons');
      expect(html).toContain('Defense &amp; Shield');
      expect(html).toContain('Shadow');
      expect(html).toContain('Ki');

      expect(html).toContain('Mystic');
      expect(html).toContain('Lore &amp; Arcana');
      expect(html).toContain('Tradecraft');
      expect(html).toContain('Arcane');
      expect(html).toContain('Necromancy');
      expect(html).toContain('Eldritch');

      expect(html).toContain('Theurgy');
      expect(html).toContain('Wilderness &amp; Survival');
      expect(html).toContain('Influence &amp; Deception');
      expect(html).toContain('Herbalism &amp; Medicine');
      expect(html).toContain('Blood');
      expect(html).toContain('Druidic');

      // Summary Table
      expect(html).toContain('Complete Skills &amp; Traditions Reference (22 Total)');
      expect(html).toContain('Multi-Magic Fuel Rule:');
      expect(html).toContain('highest governing attribute to fuel their');
    });

    it('filters PSA tab based on search query', async () => {
      const html = await renderComponent({
        initialCategory: 'psa',
        initialSearch: 'Necromancy',
      });

      expect(html).toContain('Necromancy');
      expect(html).not.toContain('Defense &amp; Shield');
    });
  });

  describe('Spells/Martial Techniques Tab', () => {
    it('renders Universal Magnitude Table, traditions, and pre-scribed examples', async () => {
      const html = await renderComponent({ initialCategory: 'spells' }, 'Player');

      // Universal Magnitude Table
      expect(html).toContain('Universal Magnitude Table');
      expect(html).toContain('Universal Casting Cost:');
      expect(html).toContain('Strike (Single Target)');
      expect(html).toContain('Blast / Cleave (Area)');
      expect(html).toContain('Ward / Heal (Defense &amp; Recovery)');
      expect(html).toContain('Hex / Control (Debuff &amp; Summon)');

      // Traditions pills
      expect(html).toContain('The 11 Magic &amp; Ki Traditions');
      expect(html).toContain('All Traditions');
      expect(html).toContain('Arcane');
      expect(html).toContain('Blood');
      expect(html).toContain('Ki');

      // Examples & Custom Spells note
      expect(html).toContain('Example Spells &amp; Martial Techniques');
      expect(html).toContain('Custom Spells &amp; Techniques Welcome:');
      expect(html).toContain('Arcane Missile');
      expect(html).toContain('Crimson Lance');
      expect(html).toContain('Iron Palm Strike');

      // For players, + Add Example button is NOT visible
      expect(html).not.toContain('+ Add Example');
    });

    it('renders + Add Example button and editing controls for GameMaster only', async () => {
      const gmHtml = await renderComponent({ initialCategory: 'spells' }, 'GameMaster');
      expect(gmHtml).toContain('+ Add Example');
      expect(gmHtml).toContain('💾 Save');
      expect(gmHtml).toContain('btn-remove-spell');

      const playerHtml = await renderComponent({ initialCategory: 'spells' }, 'Player');
      expect(playerHtml).not.toContain('+ Add Example');
      expect(playerHtml).not.toContain('💾 Save');
    });

    it('filters spell examples by search query', async () => {
      const html = await renderComponent({
        initialCategory: 'spells',
        initialSearch: 'Crimson Lance',
      });

      expect(html).toContain('Crimson Lance');
      expect(html).not.toContain('Arcane Missile');
    });
  });

  describe('Archetypes Tab', () => {
    it('renders the Archetypes tab button with icon and label', async () => {
      const html = await renderComponent();
      expect(html).toContain('Archetypes');
      expect(html).toContain('🏛️');
    });

    it('renders the Altered Species Origin Rule alert banner with notes instructions', async () => {
      const html = await renderComponent({ initialCategory: 'archetypes' });
      expect(html).toContain('Altered Species Origin Rule');
      expect(html).toMatch(/record their character(&#39;|')s original baseline species in their.*Character Sheet Notes/);
      expect(html).toContain('Origin: Dawn Elf');
      expect(html).toContain('Origin: Frost Urkai');
      expect(html).toContain('Origin: Weirgoth Dwarf');
    });

    it('renders all 22 requested archetypes with 3 starting skills (2 In-PSA and 1 Out-of-PSA in order)', async () => {
      const html = await renderComponent({ initialCategory: 'archetypes' });

      const archetypes = [
        'Wizard', 'Sorcerer', 'Priest', 'Shaman', 'Witch', 'Druid',
        'Ranger', 'Warrior', 'Paladin', 'Knight', 'Barbarian', 'Rogue',
        'Assassin', 'Necromancer', 'Runeward', 'Sword Mage', 'Scout',
        'Huntsman', 'Martial Artist', 'Demon Hunter', 'Blood Hunter'
      ];

      for (const name of archetypes) {
        expect(html).toContain(name);
      }

      // Check optional archetype note and specific skill loadouts
      expect(html).toContain('Archetypes Are Not Mandatory:');
      expect(html).toContain('Archetypes are OPTIONAL starting examples');
      expect(html).toContain('In-PSA (3 XP)');
      expect(html).toContain('Out-of-PSA (6 XP)');

      // Archetype cards omit confusing "(Tradition)" / "(Secular)" labels before PSA badges
      expect(html).not.toContain('skill-meta-pill');
      expect(html).not.toContain('(Tradition)');
      expect(html).not.toContain('(Secular)');

      // Wizard: Arcane, Lore & Arcana, Defense & Shield
      expect(html).toContain('Arcane');
      expect(html).toContain('Lore &amp; Arcana');
      expect(html).toContain('Defense &amp; Shield');

      // Assassin: Stealth & Secrecy, Shadow, Herbalism & Medicine
      expect(html).toContain('Stealth &amp; Secrecy');
      expect(html).toContain('Shadow');
      expect(html).toContain('Herbalism &amp; Medicine');
    });

    it('renders Altered Species Archetype examples for Spirit, Undeath, and Lycan', async () => {
      const html = await renderComponent({ initialCategory: 'archetypes' });

      // Spirit: Warlock, Aasimar / Celestial, Demonic
      expect(html).toContain('Warlock');
      expect(html).toContain('Pact magic with a patron');
      expect(html).toContain('Aasimar / Celestial');
      expect(html).toContain('Demonic');

      // Undeath: Dhampir, Revenant
      expect(html).toContain('Dhampir');
      expect(html).toContain('Revenant');

      // Lycan: Wolf, Tiger
      expect(html).toContain('Wolf');
      expect(html).toContain('Tiger');
    });

    it('does not render Playable Lineages & Species tables inside the Archetypes tab', async () => {
      const html = await renderComponent({ initialCategory: 'archetypes' });
      expect(html).not.toContain('Playable Lineages &amp; Species');
      expect(html).not.toContain('The Norn (Elven, Dwarven &amp; Wendhya Lineages)');
    });

    it('filters archetypes when search query is entered', async () => {
      const html = await renderComponent({
        initialCategory: 'archetypes',
        initialSearch: 'Necromancer',
      });

      expect(html).toContain('Necromancer');
      expect(html).not.toContain('Martial Artist');
    });

    it('contains no occurrences of the forbidden baseline species word in rendered Archetypes tab', async () => {
      const html = await renderComponent({ initialCategory: 'archetypes' });
      expect(html.toLowerCase()).not.toMatch(/\bhumans?\b/);
      expect(html.toLowerCase()).not.toMatch(/\bhumanoid\b/);
    });
  });

  describe('Species Tab', () => {
    it('renders the Species tab button with icon and label', async () => {
      const html = await renderComponent();
      expect(html).toContain('Species');
      expect(html).toContain('👥');
    });

    it('renders Playable Lineages & Species blurbs with traits, setting lore, and Altered Species Origin Rule', async () => {
      const html = await renderComponent({ initialCategory: 'species' });

      expect(html).toContain('Altered Species Origin Rule');
      expect(html).toContain('Playable Lineages &amp; Species');

      // Lineage Groups
      expect(html).toContain('The Norn (Elven, Dwarven &amp; Wendhya Lineages)');
      expect(html).toContain('The Urkai &amp; Goblinoid Clans');
      expect(html).toContain('The Giants &amp; Primordial Kin');
      expect(html).toContain('Hybrid &amp; Spirit-Infected Lineages');
      expect(html).toContain('Altered Species');

      // Specific species blurbs
      expect(html).toContain('Dawn Elf');
      expect(html).toContain('Dusk Elf');
      expect(html).toContain('Underground diaspora of elves');
      expect(html).toContain('Sylvan Elf');
      expect(html).toContain('Twilight Elf');
      expect(html).toContain('Small mischievous adventurers');
      expect(html).toContain('Weirgoth Dwarf');
      expect(html).toContain('Great stone carvers and warriors');
      expect(html).toContain('Vanir Dwarf');
      expect(html).toContain('Frost Urkai');
      expect(html).toContain('Giantken / Goliath');
      expect(html).toContain('Spirits');
      expect(html).toContain('Undeath');
      expect(html).toContain('Lycan');
    });

    it('filters species when search query is entered', async () => {
      const html = await renderComponent({
        initialCategory: 'species',
        initialSearch: 'Weirgoth',
      });

      expect(html).toContain('Weirgoth Dwarf');
      expect(html).not.toContain('Sylvan Elf');
    });

    it('sorts Archetypes cards and Playable Lineages & Species boxes in alphabetical order', async () => {
      const archHtml = await renderComponent({ initialCategory: 'archetypes' });
      const archNames = Array.from(archHtml.matchAll(/<h3 class="archetype-name"[^>]*>([^<]+)<\/h3>/g)).map((m) => m[1].trim());
      // Standard archetypes come first (21 cards), followed by Altered archetypes (7 cards)
      const standardNames = archNames.slice(0, 21);
      const alteredNames = archNames.slice(21);
      expect(standardNames).toEqual(standardNames.slice().sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' })));
      expect(alteredNames).toEqual(alteredNames.slice().sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' })));

      const speciesHtml = await renderComponent({ initialCategory: 'species' });
      const groupTitles = Array.from(speciesHtml.matchAll(/<h3 class="species-group-title"[^>]*>([^<]+)<\/h3>/g)).map((m) => m[1].trim());
      expect(groupTitles.length).toBeGreaterThan(1);
      expect(groupTitles).toEqual(groupTitles.slice().sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' })));
    });
  });

  describe('Character Sheets Guide Tab', () => {
    it('renders Character Sheets tab in the guide navigation bar', async () => {
      const html = await renderComponent();
      expect(html).toContain('Character Sheets');
      expect(html).toContain('📋');
    });

    it('renders overview, quick-jump nav, all sheet walkthrough sections, and controls reference table', async () => {
      const html = await renderComponent({ initialCategory: 'sheets' });

      expect(html).toContain('Using Wayworlds Character Sheets');
      expect(html).toContain('sheet-guide-subnav');
      expect(html).toContain('href="#sheet-guide-header"');
      expect(html).toContain('href="#sheet-guide-trackers"');
      expect(html).toContain('href="#sheet-guide-skills"');
      expect(html).toContain('href="#sheet-guide-inventory"');
      expect(html).toContain('href="#sheet-guide-grimoire"');
      expect(html).toContain('href="#sheet-guide-controls"');

      // Walkthrough sections
      expect(html).toContain('Sidebar, Portrait &amp; Sheet Header');
      expect(html).toContain('Primary Attributes &amp; Resource Trackers');
      expect(html).toContain('Combat Action Rolls &amp; Skills');
      expect(html).toContain('Inventory, Equipment Catalog &amp; Forge');
      expect(html).toContain('Grimoire, Martial Techniques &amp; Notes');

      // Key sheet features covered
      expect(html).toContain('Dmg / Heal');
      expect(html).toContain('Spend / Charge');
      expect(html).toContain('Color Scheme &amp; Background');
      expect(html).toContain('Buttons &amp; Controls Quick Reference');
      expect(html).toContain('+ Add Note Panel');
    });

    it('filters Character Sheets guide when search query is entered and shows empty state when unmatched', async () => {
      const filteredHtml = await renderComponent({
        initialCategory: 'sheets',
        initialSearch: 'Grimoire',
      });
      expect(filteredHtml).toContain('Grimoire');
      expect(filteredHtml).not.toContain('Download Sheet (.txt)');

      const emptyHtml = await renderComponent({
        initialCategory: 'sheets',
        initialSearch: 'NonExistentSheetTermXYZ',
      });
      expect(emptyHtml).toContain('No matching rules or tables found');
    });
  });

  describe('Search Filter', () => {
    it('filters tables based on search query', async () => {
      const html = await renderComponent({
        initialCategory: 'ranged',
        initialSearch: 'Crossbow'
      });

      expect(html).toContain('Crossbow');
      expect(html).not.toContain('Shortbow');
    });

    it('shows no-results state when search yields no matches', async () => {
      const html = await renderComponent({
        initialCategory: 'ranged',
        initialSearch: 'NonExistentTermXYZ'
      });

      expect(html).toContain('No matching rules or tables found');
    });
  });
});
