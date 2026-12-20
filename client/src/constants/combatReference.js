/**
 * Wayworlds d100 Combat Quick Reference Data
 *
 * Pure data constants for the Quick Reference Drawer component.
 * Covers Ranged Weapon Combat (Bows, Crossbows, Thrown) and Melee Combat
 * tables, modifiers, sequence of play, and armor/shields per Wayworlds d100 Core Spec.
 */

export const RANGED_COMBAT_REF = {
  title: 'Ranged Weapon Combat',
  baseRule:
    'Base Hit Chance = 1/2 DEX (rounded up) + (10 x Ranged Weapons Skill Rank). Roll d100 <= Modified Hit Chance to hit. Doubles <= hit target score a Critical Hit; doubles > hit target or 99-00 trigger a Fumble.',

  sequenceOfPlay: [
    { step: 1, name: 'Initiative', description: 'Roll 1d10 + IM (floor(RS / 10)). Highest acts first; ties go to higher RS.' },
    { step: 2, name: 'First Spotlight: Any 2 Actions', description: 'Valid actions are: Attack, Move, Spell, Shield, Dodge / Brace, Disengage, Utilize, Hide.' },
    { step: 3, name: 'Second Spotlight: Any 2 Actions', description: 'Valid actions are: Attack, Move, Spell, Shield, Dodge / Brace, Disengage, Utilize, Hide.' },
  ],

  weapons: [
    {
      name: 'Shortbow',
      category: 'Bow',
      damage: '1d10',
      rof: '1 / Action',
      shortRange: '0-80ft',
      medRange: '81-160ft',
      longRange: '161-320ft',
      ammo: 'Quiver (20)',
      notes: 'Two-Handed; nimble hunting and skirmish bow',
    },
    {
      name: 'Longbow',
      category: 'Bow',
      damage: '2d10',
      rof: '1 / Action',
      shortRange: '0-150ft',
      medRange: '151-300ft',
      longRange: '301-600ft',
      ammo: 'Quiver (20)',
      notes: 'Two-Handed, Heavy (Min STR 50); war bow',
    },
    {
      name: 'Composite Bow',
      category: 'Bow',
      damage: '2d10+2',
      rof: '1 / Action',
      shortRange: '0-120ft',
      medRange: '121-240ft',
      longRange: '241-480ft',
      ammo: 'Quiver (20)',
      notes: 'Two-Handed, Heavy (Min STR 55); recurve horn-and-sinew bow; usable mounted',
    },
    {
      name: 'Light Crossbow',
      category: 'Crossbow',
      damage: '2d10',
      rof: '1 / Reload (1 Action)',
      shortRange: '0-80ft',
      medRange: '81-160ft',
      longRange: '161-320ft',
      ammo: 'Case (20)',
      notes: 'Two-Handed, Loading (1 Action to reload)',
    },
    {
      name: 'Heavy Crossbow',
      category: 'Crossbow',
      damage: '3d10',
      rof: '1 / Full Reload',
      shortRange: '0-100ft',
      medRange: '101-200ft',
      longRange: '201-400ft',
      ammo: 'Case (20)',
      notes: 'Two-Handed, Heavy, Loading (Full Round), Armor Piercing (ignores 2 DR)',
    },
    {
      name: 'Hand Crossbow',
      category: 'Crossbow',
      damage: '1d10',
      rof: '1 / Reload (1 Action)',
      shortRange: '0-30ft',
      medRange: '31-60ft',
      longRange: '61-120ft',
      ammo: 'Case (20)',
      notes: 'One-Handed, Light, Loading (1 Action to reload)',
    },
    {
      name: 'Sling',
      category: 'Sling',
      damage: '1d10-1',
      rof: '1 / Action',
      shortRange: '0-30ft',
      medRange: '31-60ft',
      longRange: '61-120ft',
      ammo: 'Pouch (20)',
      notes: 'One-Handed, Blunt; hurls lead bullets or smooth stones',
    },
    {
      name: 'Javelin',
      category: 'Thrown',
      damage: '1d10 + STR Mod',
      rof: '1 / Thrown',
      shortRange: '0-30ft',
      medRange: '31-60ft',
      longRange: '61-120ft',
      ammo: '1 (Thrown)',
      notes: 'Thrown or Melee; adds melee STR Damage Modifier',
    },
    {
      name: 'Throwing Axe',
      category: 'Thrown',
      damage: '1d10 + STR Mod',
      rof: '1 / Thrown',
      shortRange: '0-20ft',
      medRange: '21-40ft',
      longRange: '41-60ft',
      ammo: '1 (Thrown)',
      notes: 'One-Handed, Light, Thrown; adds melee STR Damage Modifier',
    },
    {
      name: 'Thrown Dagger / Kunai',
      category: 'Thrown',
      damage: '1d10-2 + STR Mod',
      rof: '1 / Thrown',
      shortRange: '0-20ft',
      medRange: '21-40ft',
      longRange: '41-60ft',
      ammo: '1 (Thrown)',
      notes: 'One-Handed, Light, Finesse, Concealable',
    },
    {
      name: 'Dart',
      category: 'Thrown',
      damage: '1d10/2 + STR Mod',
      rof: '1 / Thrown',
      shortRange: '0-20ft',
      medRange: '21-40ft',
      longRange: '41-60ft',
      ammo: '1 (Thrown)',
      notes: 'One-Handed, Light, Finesse; weighted throwing dart',
    },
    {
      name: 'Bolas / Entangling Net',
      category: 'Thrown',
      damage: '1d10/2 (Snare)',
      rof: '1 / Thrown',
      shortRange: '0-15ft',
      medRange: '16-30ft',
      longRange: '31-45ft',
      ammo: '1 (Thrown)',
      notes: 'Entangling; on hit, target is Restrained until freed (1 Action STR/DEX check)',
    },
  ],

  modifiers: [
    { condition: 'Point Blank range (within 10 ft, unengaged)', modifier: '+10%', notes: 'Clear close-quarters shot when no enemy is within 5 ft' },
    { condition: 'Short range', modifier: '+0%', notes: 'Within weapon short range increment' },
    { condition: 'Medium range', modifier: '-10%', notes: 'Within weapon medium range increment' },
    { condition: 'Long range', modifier: '-25%', notes: 'Within weapon long range increment' },
    { condition: 'Extreme range (up to 1.5x Long Range, bows only)', modifier: '-40%', notes: 'High-arc volley shot; bows and heavy crossbows only' },
    { condition: 'Careful Aim (1 Action spent aiming)', modifier: '+15%', notes: 'Must have Line of Sight and not Dash this turn' },
    { condition: 'Attacker Moved / Walked this turn', modifier: '-10%', notes: 'Shooting on the move' },
    {
      condition: 'Dodge / Brace (Defense Action)',
      modifier: '-1/2 RS (PC) / -10% to -30% (Adv.)',
      notes: 'Taken as an Action on your turn. Characters reduce incoming attacks by 1/2 their RS. Adversaries start at -10% at Tier 1 and add +5% per Tier (T1: -10%, T2: -15%, T3: -20%, T4: -25%, T5: -30%).',
    },
    { condition: 'Target Running / Dashing or Evading', modifier: '-15%', notes: 'Fast-moving or actively dodging target' },
    { condition: 'Shooting while Engaged in Melee (within 5 ft)', modifier: '-20%', notes: 'Provokes Opportunity Attack unless using Hand Crossbow or Thrown Dagger' },
    { condition: 'Target in Soft Cover (foliage, crates, allies)', modifier: '-15%', notes: 'Partial obstruction' },
    { condition: 'Target in Hard Cover (stone wall, battlements)', modifier: '-30%', notes: 'Three-quarters cover; arrow slits grant -40%' },
    { condition: 'Dim Light / Heavy Fog / Rain', modifier: '-15%', notes: 'Dawn/Dusk/Twilight Elves and Dwarves ignore dim light penalty' },
    { condition: 'Total Darkness / Blinded', modifier: '-40%', notes: 'Requires Athletics & Perception hearing check to locate square' },
    { condition: 'Target Prone (at Ranged > 10 ft)', modifier: '-15%', notes: 'Smaller silhouette against ranged fire' },
    { condition: 'Target Size: Small (Whisperling, Goblin)', modifier: '-10%', notes: 'Smaller target profile' },
    { condition: 'Target Size: Large or Huge (Ogre, Giant, Minotaur)', modifier: '+10% / +20%', notes: '+10% vs Large (2x2), +20% vs Huge (3x3)' },
  ],

  armor: [
    {
      name: 'Padded Armor',
      type: 'Light Armor',
      protection: '-2 any non-spell damage',
      notes: 'Light quilted linen/wool armor (8 lbs). Absorbs 2 damage from any non-spell attack. Does not absorb spell damage.',
    },
    {
      name: 'Leather Armor',
      type: 'Light Armor',
      protection: 'Reduces non-spell damage by 1/4',
      notes: 'Cured boiled leather (10 lbs). Reduces incoming non-spell damage by 1/4. Does not absorb spell damage.',
    },
    {
      name: 'Hide Armor',
      type: 'Light Armor',
      protection: '-4 any non-spell damage',
      notes: 'Thick beast pelts (15 lbs). Absorbs 4 damage from any non-spell attack. Does not absorb spell damage.',
    },
    {
      name: 'Studded Leather Armor',
      type: 'Light Armor',
      protection: 'Reduces non-spell damage by 1/4 and 2 pts',
      notes: 'Reinforced leather lined with metal rivets (13 lbs). Reduces incoming non-spell damage by 1/4 and an additional 2 points. Does not absorb spell damage.',
    },
    {
      name: 'Chain Mail / Breastplate / Scale Mail / Banded Mail',
      type: 'Medium Armor',
      protection: 'Halves any non-spell damage',
      notes: 'Interlocking metal links, shaped cuirass, or overlapping lamellar plates (20–35 lbs). Cuts all non-spell damage in half. Does not absorb spell damage.',
    },
    {
      name: 'Mythril Armor / Full Plate Armor (Full Plate)',
      type: 'Heavy Armor',
      protection: "Halves any non-spell damage & -10% to attacker's roll on non-spell attacks",
      notes: "Mastercrafted articulated suits (25–50 lbs). Halves any non-spell damage taken and imposes a -10% penalty to attackers' rolls on any non-spell attack. Does not absorb spell damage.",
    },
    {
      name: 'Shields (Wood / Iron / Runeforged)',
      type: 'Shield',
      protection: '-10% to Attacker Hit Roll',
      notes: 'Imposes -10% to incoming melee/ranged attacker hit rolls (stacks with Defense & Shield skill).',
    },
    {
      name: 'Magical Wards (Arcane Shield, Barkskin, Blood Aegis)',
      type: 'Supernatural Ward',
      protection: '+2 to +6 Ward DR',
      notes: 'Stacks with physical armor unless tradition rules specify otherwise; absorbs physical and elemental damage.',
    },
  ],
};

export const MELEE_COMBAT_REF = {
  title: 'Melee Combat',
  attackBaseFormula:
    'Base Hit Chance = 1/2 STR (or 1/2 DEX for Finesse weapons, rounded up) + (10 x Melee Weapons Skill Rank) + Weapon Accuracy Bonus. Add STR Damage Modifier (+1 per 10 full STR above 40; -1 per 10 below 40).',
  baseRule:
    'Base Hit Chance = 1/2 STR (or 1/2 DEX for Finesse weapons, rounded up) + (10 x Melee Weapons Skill Rank) + Weapon Accuracy Bonus. Add STR Damage Modifier (+1 per 10 full STR above 40; -1 per 10 below 40).',

  sequenceOfPlay: [
    { step: 1, name: 'Initiative', description: 'Roll 1d10 + IM (floor(RS / 10)). Highest acts first; ties go to higher RS.' },
    { step: 2, name: 'First Spotlight: Any 2 Actions', description: 'Valid actions are: Attack, Move, Spell, Shield, Dodge / Brace, Disengage, Utilize, Hide.' },
    { step: 3, name: 'Second Spotlight: Any 2 Actions', description: 'Valid actions are: Attack, Move, Spell, Shield, Dodge / Brace, Disengage, Utilize, Hide.' },
  ],

  unarmedDamage: [
    { strBracket: '01 - 29', punchDamage: '1d10/2 - 2 (min 1)', kickDamage: '1d10/2 - 1 (min 1)' },
    { strBracket: '30 - 39', punchDamage: '1d10/2 - 1 (min 1)', kickDamage: '1d10/2' },
    { strBracket: '40 - 49 (Baseline)', punchDamage: '1d10/2', kickDamage: '1d10/2 + 1' },
    { strBracket: '50 - 59 (Baseline)', punchDamage: '1d10/2 + 1', kickDamage: '1d10/2 + 2' },
    { strBracket: '60 - 69', punchDamage: '1d10/2 + 2', kickDamage: '1d10/2 + 3' },
    { strBracket: '70 - 79', punchDamage: '1d10/2 + 3', kickDamage: '1d10' },
    { strBracket: '80+', punchDamage: '1d10 + 1', kickDamage: '1d10 + 3' },
  ],

  weapons: [
    {
      name: 'Unarmed Strike / Brawling / Grapple',
      damage: '1d10/2 + STR Mod',
      weight: '0 lbs',
      special: 'Natural weapon; Ki adepts and Minotaur Horns (1d10) deal lethal damage without penalty',
    },
    {
      name: 'Dagger / Kunai',
      damage: '1d10-2 + STR Mod',
      weight: '1 lb',
      special: 'One-Handed, Light, Finesse (may use DEX), Thrown (20/40/60ft), +5% Hit Bonus',
    },
    {
      name: 'Shortsword / Scimitar',
      damage: '1d10 + STR Mod',
      weight: '2-3 lbs',
      special: 'One-Handed, Light, Finesse (may use DEX), +5% Hit Bonus; ideal for dual-wielding',
    },
    {
      name: 'Rapier',
      damage: '1d10 + STR Mod',
      weight: '2 lbs',
      special: 'One-Handed, Finesse (may use DEX), Defensive (+5% Parry), +5% Hit Bonus',
    },
    {
      name: 'Handaxe / Light Hammer / Sickle',
      damage: '1d10 + STR Mod',
      weight: '2 lbs',
      special: 'One-Handed, Light, Thrown (20/40/60ft)',
    },
    {
      name: 'Club / Mace / Quarterstaff',
      damage: '1d10 + STR Mod',
      weight: '3-4 lbs',
      special: 'Blunt; Quarterstaff is Versatile (1d10+2 Two-Handed) and Defensive (+5% Parry)',
    },
    {
      name: 'Spear',
      damage: '1d10 + STR Mod',
      weight: '3 lbs',
      special: 'Versatile (1d10+2 Two-Handed), Reach (10ft when Two-Handed), Thrown (20/40/60ft)',
    },
    {
      name: 'Broadsword / Longsword',
      damage: '2d10 (1H) / 3d10 (2H) + STR Mod',
      weight: '3 lbs',
      special: 'One-Handed (2d10), Versatile (3d10 Two-Handed), +5% Hit Bonus',
    },
    {
      name: 'Battleaxe / Warhammer / Flail',
      damage: '1d10+3 + STR Mod',
      weight: '4 lbs',
      special: 'One-Handed; Warhammer ignores 1 DR vs Heavy Armor; Flail ignores Shield bonus',
    },
    {
      name: 'Bastard Sword',
      damage: '2d10-1 + STR Mod',
      weight: '5 lbs',
      special: 'Versatile (One-Handed if STR >= 55; Two-Handed otherwise), +5% Hit Bonus',
    },
    {
      name: 'Greatsword / Greataxe / Maul',
      damage: '2d10+2 + STR Mod',
      weight: '6-10 lbs',
      special: 'Two-Handed, Heavy (Min STR 55), Cleave; Maul ignores 2 DR vs Heavy Armor',
    },
    {
      name: 'Halberd / Glaive / Pike',
      damage: '2d10 + STR Mod',
      weight: '6-8 lbs',
      special: 'Two-Handed, Heavy (Min STR 55), Reach (10ft), Brace vs Charge (+2d10 damage)',
    },
  ],

  modifiers: [
    { situation: 'Charging Attack (move >= 20 ft in straight line)', modifier: '+10% Hit, +1d10/2 Dmg', notes: 'Grants -10% to attacker Defense until next turn' },
    { situation: 'Flanking / Rear Attack (ally opposite target)', modifier: '+15%', notes: 'Requires an active ally threatening the opposite side of target' },
    { situation: 'High Ground Advantage (elevated terrain / mounted)', modifier: '+10%', notes: 'Attacker on higher elevation or mounted vs infantry' },
    { situation: 'Target Prone (vs Melee Attack)', modifier: '+20%', notes: 'Standing up from Prone costs half of base Walk speed' },
    { situation: 'Target Stunned, Restrained, or Blinded', modifier: '+20%', notes: 'Target cannot take Opportunity Attacks while Stunned/Blinded' },
    { situation: 'Defensive Stance / Fighting Defensively', modifier: '-15% Hit', notes: 'Grants +15% to Parry and Dodge reactions until start of next turn' },
    {
      situation: 'Dodge / Brace (Defense Action)',
      modifier: '-1/2 RS (PC) / -10% to -30% (Adv.)',
      notes: 'Taken as an Action on your turn. Characters reduce incoming attacks by 1/2 their RS. Adversaries start at -10% at Tier 1 and add +5% per Tier (T1: -10%, T2: -15%, T3: -20%, T4: -25%, T5: -30%).',
    },
    { situation: 'Dual-Wielding (Two Light Melee Weapons)', modifier: '-10% / -15%', notes: 'Allows 1 bonus off-hand attack; reduced by 5% at Melee Rank 3+' },
    { situation: 'Shield', modifier: '-10% to -(10 x Rank)%', notes: 'Impose penalty on incoming attack' },
    { situation: 'Improvised Melee Weapon (torch, chair, rock)', modifier: '-15%', notes: 'Base 1d10/2 + STR Mod damage; breaks on Fumble' },
  ],
};

export const ADDITIONAL_RULES_REF = {
  title: 'Additional Rules',
  description: 'Supplementary mechanics, mounted travel, adventuring gear, and situational rules for Wayworlds d100.',
  mountsAndMovement: [
    {
      subject: 'Horse Movement (Riding Horse)',
      tacticalSpeed: '50 ft / Action (Dash: 100 ft)',
      overlandSpeed: '4 mph (24–32 miles / day); Gallop: 8 mph',
      capacity: '1 Rider + 250 lbs cargo (45 STA, Natural Hide DR 2)',
      mechanics:
        'Rider shares mount movement without spending own movement actions. Grants +10% Melee Hit bonus vs targets on foot. Mounting or dismounting costs half of base Walk speed. If mount is reduced to 0 STA or knocked prone, rider must pass an Athletics & Acrobatics check or fall Prone in an adjacent 5 ft square, taking 1d10 damage.',
    },
    {
      subject: 'Reinforced Iron-Bound Wagon',
      tacticalSpeed: '30 ft / Action (Drawn by 2 Draft Beasts)',
      overlandSpeed: '2.5 mph (18–20 miles / day on roads)',
      capacity: 'Up to 6 Passengers + 3,300 lbs cargo (120 STA, Wood/Iron DR 5)',
      mechanics:
        'Passengers inside gain Hard Cover (+20% defense / -20% to incoming ranged attack rolls). Requires a driver using 1 Action per turn to steer in tactical combat.',
    },
  ],
  adventuringGear: [
    {
      name: 'Herbalism Kit',
      category: 'Kit & Medicine',
      weight: '3 lbs',
      effect: 'Used with Herbalism & Medicine to heal 2d10 STA during short rests and brew poultices/antidotes.',
    },
    {
      name: 'Medic Kit',
      category: 'Kit & Medicine',
      weight: '2 lbs',
      effect: 'Combat field kit to stop bleeding and bind wounds for 1d10 + Skill Level STA.',
    },
    {
      name: 'Artisan Tool Kit',
      category: 'Tradecraft Tools',
      weight: '5 lbs',
      effect: 'Required for Tradecraft field repairs, lock-picking, trap disarming, and Item Forge crafting.',
    },
    {
      name: 'Quiver of Arrows (20) / Crossbow Bolt Case (20) / Sling Pouch (20)',
      category: 'Ammunition',
      weight: '1–2 lbs',
      effect: 'Standard ammunition container holding 20 shots for bows, crossbows, or slings.',
    },
    {
      name: 'Adventurer’s Pack (Rope 50 ft, Rations 5 days, Waterskin, Torches ×5, Flint & Steel)',
      category: 'Field Gear',
      weight: '10 lbs',
      effect: 'Standard wilderness expedition kit for overland travel, campfires, and climbing.',
    },
  ],
};

export const ATTRIBUTES_RULES_REF = {
  title: 'Wayworlds Primary Attributes & Resource Pools',
  overview: {
    title: 'Universal d100 Attribute Baseline & Pair Shifting',
    baseline: 50,
    formula: 'Target % = ceil(Base Stat / 2) + (Skill Level x 10) + Lineage & Gear Modifiers',
    description:
      'All characters and sentient NPCs possess 4 paired percentile ability scores (1–100) starting at a flat 50 baseline before Lineage modifications. Attributes directly determine skill base success chances, physical thresholds, and resource pools.',
  },
  pairs: [
    {
      pairName: 'Strength / Stamina',
      acronym: 'STR / STA',
      title: 'Physical Might & Vital Endurance',
      primaryRole: 'Melee combat, carry capacity, physical labor, and health pool.',
      stats: [
        {
          name: 'Strength',
          acronym: 'STR',
          baseValue: 50,
          pairedWith: 'STA',
          description:
            'Raw muscular power, physical exertion, striking force, and lifting capability.',
          governs: [
            'Melee Attack Base Hit: ceil(STR / 2) (or DEX for finesse weapons)',
            'Maximum Carry Capacity: STR x 2 lbs (Unencumbered: STR x 1 lb)',
            'Heavy weapon & heavy armor minimum strength requirements',
            'Athletics checks (climbing, swimming, forcing doors, jumping)',
            'Unarmed strike damage scaling',
          ],
          keySkills: 'Melee Weapons, Striker & Grappler, Athletics & Acrobatics, Tradecraft',
        },
        {
          name: 'Stamina',
          acronym: 'STA',
          baseValue: 50,
          pairedWith: 'STR',
          description:
            'Cardiovascular endurance, physical resilience against injury, poison, and fatigue.',
          governs: [
            'Maximum Health Pool: hp_max = adjusted STA score',
            'Survival against mortal wounds and shock',
            'Fuel source for Blood Magic and Overchanneling abilities',
            'Defense & Shield reactions and continuous battle endurance',
            'Essence pool maximum for Ki martial artists',
          ],
          keySkills: 'Defense & Shield, Blood Magic, Ki Traditions',
        },
      ],
    },
    {
      pairName: 'Agility / Reflex Speed',
      acronym: 'DEX / RS',
      title: 'Finesse, Coordination & Combat Reaction',
      primaryRole: 'Ranged accuracy, dexterity, dodging, and turn initiative.',
      stats: [
        {
          name: 'Agility',
          acronym: 'DEX',
          baseValue: 50,
          pairedWith: 'RS',
          description:
            'Hand-eye coordination, fine motor skills, agility, balance, and physical stealth.',
          governs: [
            'Ranged Attack Base Hit: ceil(DEX / 2) for bows, crossbows, and thrown weapons',
            'Finesse melee accuracy (daggers, rapiers, shortswords)',
            'Dodging, tumbling, and fall damage reduction',
            'Stealth, lockpicking, sleight of hand, and trap disarming',
            'Somatic precision for Shadow magic and thievery',
          ],
          keySkills: 'Ranged Weapons, Stealth & Secrecy, Athletics & Acrobatics, Shadow Magic',
        },
        {
          name: 'Reflex Speed',
          acronym: 'RS',
          baseValue: 50,
          pairedWith: 'DEX',
          description:
            'Neural response time, combat alertness, twitch reflexes, and sudden threat reactions.',
          governs: [
            'Initiative Modifier: IM = ceil(RS / 10) added to combat round rolls',
            'Turn sequence priority and tie-breaking',
            'Opportunity attack evasion and reaction speed',
            'Quick-drawing weapons and rapid defensive parries',
          ],
          keySkills: 'Combat Initiative, Reaction Positioning',
        },
      ],
    },
    {
      pairName: 'Intellect / History & Religion',
      acronym: 'INT / HIST/REL',
      title: 'Logic, Lore, Ancient Wisdom & Faith',
      primaryRole: 'Scholarly spells, artisan crafts, medicine, world lore, and divine invocation.',
      stats: [
        {
          name: 'Intellect',
          acronym: 'INT',
          baseValue: 50,
          pairedWith: 'HIST/REL',
          description:
            'Analytical reasoning, mental clarity, memory, deduction, and scholarly learning.',
          governs: [
            'Arcane and scholarly spell base hit: ceil(INT / 2)',
            'Artisan Crafting & Field Repairs in Tradecraft',
            'Medicine, field surgery, anatomy, and poultice brewing',
            'Decoding runes, languages, ancient scripts, and mechanical puzzles',
            'Necromantic and Witchcraft spell attunement',
          ],
          keySkills: 'Arcane Magic, Tradecraft, Herbalism & Medicine, Necromancy, Witchcraft',
        },
        {
          name: 'History & Religion',
          acronym: 'HIST/REL',
          baseValue: 50,
          pairedWith: 'INT',
          description:
            'Understanding of historic empires, lineages, regional faiths, deities, cults, and myths.',
          governs: [
            'Spiritual and ancestral invocation accuracy: ceil(HIST/REL / 2)',
            'Wilderness & Beast Lore identification and navigation',
            'Diagnosing curses, divine relics, demonic entities, and planar rifts',
            'Determining starting Essence pool (if higher than WIL/STA)',
            'Religious rituals and sacred consecrations',
          ],
          keySkills: 'History & Religion, Wilderness & Beast Lore, Spiritual Channeling',
        },
      ],
    },
    {
      pairName: 'Willpower / Presence',
      acronym: 'WIL / PRE',
      title: 'Mental Fortitude, Soul Power & Social Authority',
      primaryRole: 'Essence fuel pool, mental saves, charisma, command, and leadership.',
      stats: [
        {
          name: 'Willpower',
          acronym: 'WIL',
          baseValue: 50,
          pairedWith: 'PRE',
          description:
            'Inner resolve, spirit strength, mental discipline, and resistance to mystical influence.',
          governs: [
            'Maximum Essence Pool (ESS) for channelers and spellcasters',
            'Spiritual, Druidic, Blood, and Demonology power channeling: ceil(WIL / 2)',
            'Saving throws against fear, terror, charms, and psychic domination',
            'Concentration checks under battle damage or harsh environments',
            'Channeling high Cast Tiers (Tier 1–6) without losing focus',
          ],
          keySkills: 'Druidic Magic, Demonology, Blood Magic, Ki, Warg Traditions',
        },
        {
          name: 'Presence',
          acronym: 'PRE',
          baseValue: 50,
          pairedWith: 'WIL',
          description:
            'Magnetism, force of personality, command voice, social influence, and leadership aura.',
          governs: [
            'Persuasion, deceit, negotiation, and social discourse',
            'Intimidation and demoralizing opposing forces',
            'Tactical squad command and inspiring allied morale',
            'Demonological pact bargaining and entity binding',
          ],
          keySkills: 'Influence & Deception, Leadership, Demonology Negotiations',
        },
      ],
    },
  ],
  summaryTable: [
    { acronym: 'STR', name: 'Strength', pair: 'STA', baseRole: 'Melee Damage, Carry Limit, Physical Feats', formulaRole: 'Base Melee Hit: ceil(STR / 2), Max Carry = STR x 2 lbs' },
    { acronym: 'STA', name: 'Stamina', pair: 'STR', baseRole: 'Health (HP), Fatigue, Blood Magic Pool', formulaRole: 'Max STA / HP = adjusted STA score' },
    { acronym: 'DEX', name: 'Agility', pair: 'RS', baseRole: 'Ranged Accuracy, Finesse, Stealth, Dodging', formulaRole: 'Base Ranged Hit: ceil(DEX / 2)' },
    { acronym: 'RS', name: 'Reflex Speed', pair: 'DEX', baseRole: 'Combat Alertness, Initiative, Reaction Speed', formulaRole: 'Initiative Modifier: IM = ceil(RS / 10)' },
    { acronym: 'INT', name: 'Intellect', pair: 'HIST/REL', baseRole: 'Arcane Spells, Tradecraft, Field Medicine', formulaRole: 'Base Arcane Hit: ceil(INT / 2)' },
    { acronym: 'HIST/REL', name: 'History & Religion', pair: 'INT', baseRole: 'Ancient Lore, Faith, Divine Magic, Rituals', formulaRole: 'Base Spiritual Hit: ceil(HIST/REL / 2)' },
    { acronym: 'WIL', name: 'Willpower', pair: 'PRE', baseRole: 'Essence Pool, Mental Fortitude, Tradition Channeling', formulaRole: 'Max Essence: max(INT, WIL, HIST/REL, STA)' },
    { acronym: 'PRE', name: 'Presence', pair: 'WIL', baseRole: 'Leadership, Intimidation, Persuasion, Social Force', formulaRole: 'Social & Command Resolution' },
  ],
  resourcePools: [
    {
      name: 'Stamina (STA)',
      acronym: 'STA',
      metric: 'Max = Adjusted STA Score',
      description:
        'Physical health, endurance, and fortitude. When reduced to 0, a character falls unconscious or suffers mortal trauma. Also spent as fuel for Blood Magic or Overchanneling.',
    },
    {
      name: 'Essence (ESS)',
      acronym: 'ESS',
      metric: 'Max = Highest of adjusted INT, WIL, HIST/REL, or STA (for Ki)',
      description:
        'The supernatural energy and focus pool used to cast spells, channel Ki, or manifest traditions. Multi-magic skilled players can choose the highest attribute among their magic skills to fuel their ESSENCE/MANA (e.g., Necromancy and Demonology uses the higher of the two). Standard cast cost is strictly Cast Tier x 2 ESS (0 for Cantrips/Minor moves). Fully restored upon a Full Rest.',
    },
  ],
};

export const PSA_RULES_REF = {
  title: 'Primary Skill Areas (PSA) & Associated Skills',
  overview: {
    title: 'Primary Skill Area (PSA) Doctrine & Universal XP Costs',
    formula: 'In-PSA: Next Level × 3 XP | Out-of-PSA: Next Level × 6 XP (2× Multiplier)',
    description:
      'At character creation, each adventurer selects one Primary Skill Area (PSA)—Martial, Mystic, or Theurgy. In-PSA skills and traditions advance at the baseline rate of 3 XP per level. Skills outside your chosen PSA incur a 2× XP cost multiplier (6 XP per level). Base success chance is ceil(Base Ability / 2) + (Skill Level × 10)% + Lineage & Gear modifiers on a d100.',
  },
  xpTable: [
    { level: 1, bonus: '+10%', inPsaCost: 3, outPsaCost: 6, cumInPsa: 3, cumOutPsa: 6, rank: 'Novice Practitioner' },
    { level: 2, bonus: '+20%', inPsaCost: 6, outPsaCost: 12, cumInPsa: 9, cumOutPsa: 18, rank: 'Capable Journeyman' },
    { level: 3, bonus: '+30%', inPsaCost: 9, outPsaCost: 18, cumInPsa: 18, cumOutPsa: 36, rank: 'Veteran Specialist' },
    { level: 4, bonus: '+40%', inPsaCost: 12, outPsaCost: 24, cumInPsa: 30, cumOutPsa: 60, rank: 'Expert Master' },
    { level: 5, bonus: '+50%', inPsaCost: 15, outPsaCost: 30, cumInPsa: 45, cumOutPsa: 90, rank: 'Master Authority' },
    { level: 6, bonus: '+60%', inPsaCost: 18, outPsaCost: 36, cumInPsa: 63, cumOutPsa: 126, rank: 'Grandmaster / Paragon' },
  ],
  characterTiers: [
    { tier: 'Tier 1', title: 'Local Novice', req: '3 Level 1 Skills or <=3 Total Levels', benchmark: 'Hedge mages, town militia, apprentice cutpurses, fledgling squires' },
    { tier: 'Tier 2', title: 'Seasoned Adventurer', req: 'Level 2+ Skill or 4+ Total Levels', benchmark: 'Mercenary veterans, hedge wizards, seasoned rangers, guild thieves' },
    { tier: 'Tier 3', title: 'Veteran Hero', req: 'Level 3+ Skill or 6+ Total Levels', benchmark: 'Knight commanders, master mages, royal assassins, renown heroes' },
    { tier: 'Tier 4', title: 'Master Champion', req: 'Level 5+ Skill or 10+ Total Levels', benchmark: 'Archmages, realm warlords, high inquisitors, heroic champions' },
    { tier: 'Tier 5', title: 'Legendary Paragon', req: 'Level 6 Skill or 15+ Total Levels', benchmark: 'Demigods, chosen of the gods, realm saviors, living legends' },
  ],
  areas: [
    {
      id: 'Martial',
      name: 'Martial',
      icon: '⚔️',
      tagline: 'Physical Combat, Weaponry, Armor Mastery & Kinetic Disciplines',
      description:
        'The Martial Primary Skill Area encompasses soldiers, scouts, rogues, gladiators, assassins, knights, and martial artists. Martial specialists excel in hand-to-hand combat, weapon accuracy, heavy armor resilience, agility, and internal physical energy channeling.',
      secularSkills: [
        {
          name: 'Melee Weapons',
          type: 'Secular Skill',
          baseChance: 'Melee Base: ceil(STR or DEX / 2)',
          baseStat: 'STR / DEX',
          description: 'Proficiency in hand-to-hand combat weapons including longswords, axes, maces, daggers, halberds, and spears. Allows defensive parrying.',
          keyUse: 'Melee attacks, parrying, weapon maneuvers, disarms',
        },
        {
          name: 'Ranged Weapons',
          type: 'Secular Skill',
          baseChance: 'ceil(DEX / 2)',
          baseStat: 'DEX',
          description: 'Accuracy with projectile and thrown armaments, including shortbows, longbows, heavy crossbows, slings, javelins, and throwing daggers.',
          keyUse: 'Ranged attacks, trick shots, leading moving targets',
        },
        {
          name: 'Striker & Grappler',
          type: 'Secular Skill',
          baseChance: 'Melee Base: ceil(STR or DEX / 2)',
          baseStat: 'STR / DEX',
          description: 'Unarmed martial arts, brawling, wrestling, joint locks, throws, and pins. Critical hits deal unarmed damage without weapon penalties.',
          keyUse: 'Unarmed strikes, grapples, pins, breaking free',
        },
        {
          name: 'Defense & Shield',
          type: 'Secular Skill',
          baseChance: 'ceil(STA / 2)',
          baseStat: 'STA',
          description: 'Active defensive positioning and shield maneuvers. When a player takes a Defense action or Shield action, they can roll against this skill—if they succeed on the roll, they effectively reduce an inbound attack % by 10%.',
          keyUse: 'Defense actions, shield actions, -10% inbound attack penalty on success',
        },
        {
          name: 'Athletics & Acrobatics',
          type: 'Secular Skill',
          baseChance: 'ceil(DEX / 2)',
          baseStat: 'DEX',
          description: 'Physical prowess and coordination: sprinting, climbing sheer cliffs, leaping chasms, swimming turbulent waters, tumbling, and safe falling.',
          keyUse: 'Climbing, leaping, escaping restraints, falling gracefully',
        },
        {
          name: 'Stealth & Secrecy',
          type: 'Secular Skill',
          baseChance: 'ceil(DEX / 2)',
          baseStat: 'DEX',
          description: 'Moving unheard, blending into shadows, concealing weapons, slipping through guarded perimeters, and masking physical signs of presence.',
          keyUse: 'Shadow concealment, silent movement, sneaking past sentries',
        },
      ],
      traditions: [
        {
          name: 'Shadow',
          type: 'Tradition',
          baseChance: 'ceil(INT or DEX / 2)',
          baseStat: 'INT or DEX',
          fuel: 'Essence (ESS)',
          description: 'Weaving darkness and silence: shadow-stepping between dim patches, generating obscuring umbral fog, cloaking allies, and striking with shadow blades.',
          keyUse: 'Shadow-stepping, darkness fog, cloaking, umbral strikes',
        },
        {
          name: 'Ki',
          type: 'Tradition',
          baseChance: 'ceil(STA or WIL / 2)',
          baseStat: 'STA or WIL',
          fuel: 'Essence (ESS)',
          description: 'Channeling internal bio-spiritual energy to deliver explosive kinetic strikes, project force blasts, achieve iron-body damage resistance, and surge movement.',
          keyUse: 'Kinetic force strikes, iron body deflection, sudden leaps',
        },
      ],
    },
    {
      id: 'Mystic',
      name: 'Mystic',
      icon: '🔮',
      tagline: 'Scholarly Arcana, Planar Magic, Artisanship & Esoteric Research',
      description:
        'The Mystic Primary Skill Area encompasses wizards, sorcerers, alchemists, artificers, necromancers, scholars, and runecarvers. Specialists focus on analytical intellect, planar forces, mechanical crafting, ancient history, and raw esoteric manipulation.',
      secularSkills: [
        {
          name: 'Lore & Arcana',
          type: 'Secular Skill',
          baseChance: 'ceil(HIST/REL / 2)',
          baseStat: 'HIST/REL',
          description: 'Scholarly understanding of magic theory, planar metaphysics, ancient civilizations, enchanted relics, occult symbols, and legendary creatures.',
          keyUse: 'Identifying magic items, deciphering runes, planar knowledge',
        },
        {
          name: 'Tradecraft',
          type: 'Secular Skill',
          baseChance: 'ceil(INT / 2)',
          baseStat: 'INT',
          description: 'Artisan craftsmanship, metallurgy, lock-picking, trap construction/disarming, weapon smithing, leatherworking, and field equipment repair.',
          keyUse: 'Item Forge crafting, picking locks, repairing gear, disarming traps',
        },
      ],
      traditions: [
        {
          name: 'Arcane',
          type: 'Tradition',
          baseChance: 'ceil(INT / 2)',
          baseStat: 'INT',
          fuel: 'Essence (ESS)',
          description: 'Scholarly manipulation of raw elemental energy, force barriers, telekinesis, lightning, firebolts, and mathematical spell formulas.',
          keyUse: 'Elemental blasts, telekinesis, force shields, energy wards',
        },
        {
          name: 'Necromancy',
          type: 'Tradition',
          baseChance: 'ceil(INT or HIST/REL / 2)',
          baseStat: 'INT or HIST/REL',
          fuel: 'Essence (ESS)',
          description: 'Mastery over death, souls, and decay: soul-draining, crafting bone armor, summoning skeletal/undead thralls, and inflicting debilitating wasting curses.',
          keyUse: 'Raising undead thralls, soul drain, bone wards, necrosis',
        },
        {
          name: 'Eldritch',
          type: 'Tradition',
          baseChance: 'ceil(HIST/REL / 2)',
          baseStat: 'HIST/REL',
          fuel: 'Essence (ESS)',
          description: 'Void sorcery, aberrant reality warping, tentacles, otherworldly madness, and cosmic horror channeled through ancient planar lore and esoteric rites.',
          keyUse: 'Aberrant tentacles, mind fractures, void rifts, cosmic dread',
        },
      ],
    },
    {
      id: 'Theurgy',
      name: 'Theurgy',
      icon: '🌿',
      tagline: 'Divine Grace, Primal Nature, Spirit Communion, Blood & Social Authority',
      description:
        'The Theurgy Primary Skill Area encompasses priests, paladins, druids, shamans, witches, blood mages, healers, diplomats, and beast-tamers. Theurgic specialists draw power from deities, natural spirits, vital bloodlines, flora, and commanding social presence.',
      secularSkills: [
        {
          name: 'Wilderness & Survival',
          type: 'Secular Skill',
          baseChance: 'ceil(HIST/REL / 2)',
          baseStat: 'HIST/REL',
          description: 'Living off the land: tracking beasts through wilderness, foraging edible roots, finding clean water, building shelters, predicting weather, and outdoor survival.',
          keyUse: 'Overland navigation, beast tracking, surviving harsh climates',
        },
        {
          name: 'Influence & Deception',
          type: 'Secular Skill',
          baseChance: 'ceil(PRE / 2)',
          baseStat: 'PRE',
          description: 'Force of personality: persuasion, silver-tongued deceit, diplomatic negotiation, commanding hirelings, intimidation, and interrogating captives.',
          keyUse: 'Persuasion, lying, bargaining, rally morale, intimidation',
        },
        {
          name: 'Herbalism & Medicine',
          type: 'Secular Skill',
          baseChance: 'ceil(INT / 2)',
          baseStat: 'INT',
          description: 'Healing art: treating battlefield trauma, stabilizing dying allies, binding wounds, brewing healing poultices, diagnosing diseases, and neutralizing poisons.',
          keyUse: 'First aid, disease cure, antidote crafting, restoring STA',
        },
      ],
      traditions: [
        {
          name: 'Blood',
          type: 'Tradition',
          baseChance: 'ceil(WIL / 2)',
          baseStat: 'WIL',
          fuel: 'Stamina (STA)',
          description: 'Hemomancy fueled directly from physical vitality: crimson lances, boiling enemy blood, transferring wounds, and paying spell costs with STA instead of ESS.',
          keyUse: 'Blood strikes, vitality drain, health transfer, crimson curses',
        },
        {
          name: 'Demonology',
          type: 'Tradition',
          baseChance: 'ceil(WIL or PRE / 2)',
          baseStat: 'WIL or PRE',
          fuel: 'Essence (ESS)',
          description: 'Hellfire and infernal pacts: summoning fiendish thralls, negotiating dark bargains, and sacrificing 2 STA to gain 1 bonus ESS for dramatic upcasting.',
          keyUse: 'Hellfire bursts, demon summoning, fiendish pacts, torment',
        },
        {
          name: 'Druidic',
          type: 'Tradition',
          baseChance: 'ceil(WIL / 2)',
          baseStat: 'WIL',
          fuel: 'Essence (ESS)',
          description: 'Channeling primal spirits: commanding localized weather, entangling plant roots, shaping stone, mending natural wounds, and animal enhancement.',
          keyUse: 'Entangling vines, healing rain, stone shaping, animal buffing',
        },
        {
          name: 'Spiritual',
          type: 'Tradition',
          baseChance: 'ceil(HIST/REL or WIL / 2)',
          baseStat: 'HIST/REL or WIL',
          fuel: 'Essence (ESS)',
          description: 'Divine grace and ancestral blessing: radiant holy smites, consecrating ground against undead, celestial wards, and miraculous soul restoration.',
          keyUse: 'Radiant smites, divine healing, warding sanctuaries, banishment',
        },
        {
          name: 'Warg',
          type: 'Tradition',
          baseChance: 'ceil(WIL / 2)',
          baseStat: 'WIL',
          fuel: 'Stamina (STA)',
          description: 'Skin-changing and beast-bonding: projecting consciousness into animals, sharing sensory perspectives, commanding beast companions, and feral traits.',
          keyUse: 'Beast possession, sensory scouting, animal commands',
        },
        {
          name: 'Witchcraft',
          type: 'Tradition',
          baseChance: 'ceil(INT or WIL / 2)',
          baseStat: 'INT or WIL',
          fuel: 'Essence (ESS)',
          description: 'Folk hexes, evil eye curses, potion cauldrons, twisted fate, protective charms, doll effigies, and unseen supernatural mischief.',
          keyUse: 'Evil eye hexes, fortune twisting, potion brewing, curse banishing',
        },
      ],
    },
  ],
  summaryTable: [
    { name: 'Melee Weapons', psa: 'Martial', category: 'Secular Skill', baseStat: 'STR or DEX', baseChance: 'Melee Base: ceil(STR or DEX / 2)', fuel: '—', keyUse: 'Melee strikes, weapon parrying, disarms' },
    { name: 'Ranged Weapons', psa: 'Martial', category: 'Secular Skill', baseStat: 'DEX', baseChance: 'ceil(DEX / 2)', fuel: '—', keyUse: 'Bows, crossbows, slings, thrown weapons' },
    { name: 'Striker & Grappler', psa: 'Martial', category: 'Secular Skill', baseStat: 'STR or DEX', baseChance: 'Melee Base: ceil(STR or DEX / 2)', fuel: '—', keyUse: 'Unarmed strikes, wrestling, pins, brawling' },
    { name: 'Defense & Shield', psa: 'Martial', category: 'Secular Skill', baseStat: 'STA', baseChance: 'ceil(STA / 2)', fuel: '—', keyUse: 'Defense/Shield actions, -10% inbound attack on success' },
    { name: 'Athletics & Acrobatics', psa: 'Martial', category: 'Secular Skill', baseStat: 'DEX', baseChance: 'ceil(DEX / 2)', fuel: '—', keyUse: 'Running, climbing, leaping, swimming, tumbling' },
    { name: 'Stealth & Secrecy', psa: 'Martial', category: 'Secular Skill', baseStat: 'DEX', baseChance: 'ceil(DEX / 2)', fuel: '—', keyUse: 'Silent movement, hiding in shadows, evasion' },
    { name: 'Shadow', psa: 'Martial', category: 'Tradition', baseStat: 'INT or DEX', baseChance: 'ceil(INT or DEX / 2)', fuel: 'Essence (ESS)', keyUse: 'Shadow-stepping, dark fog, cloaking, umbral strikes' },
    { name: 'Ki', psa: 'Martial', category: 'Tradition', baseStat: 'STA or WIL', baseChance: 'ceil(STA or WIL / 2)', fuel: 'Essence (ESS)', keyUse: 'Force strikes, iron body deflection, speed bursts' },
    { name: 'Lore & Arcana', psa: 'Mystic', category: 'Secular Skill', baseStat: 'HIST/REL', baseChance: 'ceil(HIST/REL / 2)', fuel: '—', keyUse: 'Identifying magic items, runes, planar lore' },
    { name: 'Tradecraft', psa: 'Mystic', category: 'Secular Skill', baseStat: 'INT', baseChance: 'ceil(INT / 2)', fuel: '—', keyUse: 'Artisan crafting, lock-picking, trap disarming, repair' },
    { name: 'Arcane', psa: 'Mystic', category: 'Tradition', baseStat: 'INT', baseChance: 'ceil(INT / 2)', fuel: 'Essence (ESS)', keyUse: 'Elemental blasts, telekinesis, force shields' },
    { name: 'Necromancy', psa: 'Mystic', category: 'Tradition', baseStat: 'INT or HIST/REL', baseChance: 'ceil(INT or HIST/REL / 2)', fuel: 'Essence (ESS)', keyUse: 'Raising undead, soul drain, bone wards' },
    { name: 'Eldritch', psa: 'Mystic', category: 'Tradition', baseStat: 'HIST/REL', baseChance: 'ceil(HIST/REL / 2)', fuel: 'Essence (ESS)', keyUse: 'Void rifts, cosmic dread, aberrant tentacles, madness' },
    { name: 'Wilderness & Survival', psa: 'Theurgy', category: 'Secular Skill', baseStat: 'HIST/REL', baseChance: 'ceil(HIST/REL / 2)', fuel: '—', keyUse: 'Tracking, foraging, outdoor navigation, beast handling' },
    { name: 'Influence & Deception', psa: 'Theurgy', category: 'Secular Skill', baseStat: 'PRE', baseChance: 'ceil(PRE / 2)', fuel: '—', keyUse: 'Persuasion, deceit, diplomatic negotiation, intimidation' },
    { name: 'Herbalism & Medicine', psa: 'Theurgy', category: 'Secular Skill', baseStat: 'INT', baseChance: 'ceil(INT / 2)', fuel: '—', keyUse: 'First aid, wound treatment, antidote brewing' },
    { name: 'Blood', psa: 'Theurgy', category: 'Tradition', baseStat: 'WIL', baseChance: 'ceil(WIL / 2)', fuel: 'Stamina (STA)', keyUse: 'Hemomancy, crimson curses, vitality drain' },
    { name: 'Demonology', psa: 'Theurgy', category: 'Tradition', baseStat: 'WIL or PRE', baseChance: 'ceil(WIL or PRE / 2)', fuel: 'Essence (ESS)', keyUse: 'Hellfire, demon summoning, dark pacts' },
    { name: 'Druidic', psa: 'Theurgy', category: 'Tradition', baseStat: 'WIL', baseChance: 'ceil(WIL / 2)', fuel: 'Essence (ESS)', keyUse: 'Plant entangling, storms, stone shaping, natural healing' },
    { name: 'Spiritual', psa: 'Theurgy', category: 'Tradition', baseStat: 'HIST/REL or WIL', baseChance: 'ceil(HIST/REL or WIL / 2)', fuel: 'Essence (ESS)', keyUse: 'Radiant smites, ancestral prayer, sacred consecration' },
    { name: 'Warg', psa: 'Theurgy', category: 'Tradition', baseStat: 'WIL', baseChance: 'ceil(WIL / 2)', fuel: 'Stamina (STA)', keyUse: 'Skin-changing, beast mind-meld, companion commands' },
    { name: 'Witchcraft', psa: 'Theurgy', category: 'Tradition', baseStat: 'INT or WIL', baseChance: 'ceil(INT or WIL / 2)', fuel: 'Essence (ESS)', keyUse: 'Evil eye hexes, fortune twisting, potion brewing' },
  ],
};

export const ARCHETYPES_RULES_REF = {
  title: 'Archetypes & Starter Skill Loadouts',
  doctrine: 'Archetypes are OPTIONAL starting examples—they are not mandatory classes. Players may pick an archetype below for a ready-made 3-skill loadout (2 In-PSA skills and 1 Out-of-PSA skill in priority order), or freely choose their own combination of starting skills and traditions. In-PSA skills cost 3 XP/level; Out-of-PSA skills cost 6 XP/level.',
  alteredSpeciesNote: "Players creating an Altered species (Spirits, Undeath, or Lycan) must put their character's original baseline species in the Character Sheet Notes if they know it (e.g. Origin: Dawn Elf, Origin: Frost Urkai, Origin: Weirgoth Dwarf, or Origin: Unknown Mortal).",
  standardArchetypes: [
    {
      name: 'Wizard',
      psa: 'Mystic',
      icon: '🧙‍♂️',
      tagline: 'Scholarly master of arcane formulae, elemental energy, and protective wards.',
      skills: [
        { rank: 1, name: 'Arcane', type: 'Tradition', psa: 'Mystic', inPsa: true },
        { rank: 2, name: 'Lore & Arcana', type: 'Secular Skill', psa: 'Mystic', inPsa: true },
        { rank: 3, name: 'Defense & Shield', type: 'Secular Skill', psa: 'Martial', inPsa: false },
      ],
    },
    {
      name: 'Sorcerer',
      psa: 'Mystic',
      icon: '⚡',
      tagline: 'Innate wielder of destructive elemental magic and esoteric craftsmanship.',
      skills: [
        { rank: 1, name: 'Arcane', type: 'Tradition', psa: 'Mystic', inPsa: true },
        { rank: 2, name: 'Tradecraft', type: 'Secular Skill', psa: 'Mystic', inPsa: true },
        { rank: 3, name: 'Influence & Deception', type: 'Secular Skill', psa: 'Theurgy', inPsa: false },
      ],
    },
    {
      name: 'Priest',
      psa: 'Theurgy',
      icon: '✨',
      tagline: 'Devout conduit of divine light, holy consecration, and curative medicine.',
      skills: [
        { rank: 1, name: 'Spiritual', type: 'Tradition', psa: 'Theurgy', inPsa: true },
        { rank: 2, name: 'Herbalism & Medicine', type: 'Secular Skill', psa: 'Theurgy', inPsa: true },
        { rank: 3, name: 'Lore & Arcana', type: 'Secular Skill', psa: 'Mystic', inPsa: false },
      ],
    },
    {
      name: 'Shaman',
      psa: 'Theurgy',
      icon: '🪶',
      tagline: 'Wilderness conduit of ancestral spirits and primal combat instincts.',
      skills: [
        { rank: 1, name: 'Spiritual', type: 'Tradition', psa: 'Theurgy', inPsa: true },
        { rank: 2, name: 'Wilderness & Survival', type: 'Secular Skill', psa: 'Theurgy', inPsa: true },
        { rank: 3, name: 'Striker & Grappler', type: 'Secular Skill', psa: 'Martial', inPsa: false },
      ],
    },
    {
      name: 'Witch',
      psa: 'Theurgy',
      icon: '🧹',
      tagline: 'Practitioner of covens, hexes, fortune-twisting, and herbal decoctions.',
      skills: [
        { rank: 1, name: 'Witchcraft', type: 'Tradition', psa: 'Theurgy', inPsa: true },
        { rank: 2, name: 'Herbalism & Medicine', type: 'Secular Skill', psa: 'Theurgy', inPsa: true },
        { rank: 3, name: 'Lore & Arcana', type: 'Secular Skill', psa: 'Mystic', inPsa: false },
      ],
    },
    {
      name: 'Druid',
      psa: 'Theurgy',
      icon: '🌿',
      tagline: 'Keeper of primal groves, ancient herbal lore, and woodland weapons.',
      skills: [
        { rank: 1, name: 'Druidic', type: 'Tradition', psa: 'Theurgy', inPsa: true },
        { rank: 2, name: 'Herbalism & Lore', type: 'Secular Skill', psa: 'Theurgy', inPsa: true },
        { rank: 3, name: 'Ranged or Melee Weapons', type: 'Secular Skill', psa: 'Martial', inPsa: false },
      ],
    },
    {
      name: 'Ranger',
      psa: 'Martial',
      icon: '🏹',
      tagline: 'Deadly sharpshooter and stealthy tracker of the untamed borderlands.',
      skills: [
        { rank: 1, name: 'Ranged Weapons', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 2, name: 'Stealth & Secrecy', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 3, name: 'Wilderness & Survival', type: 'Secular Skill', psa: 'Theurgy', inPsa: false },
      ],
    },
    {
      name: 'Warrior',
      psa: 'Martial',
      icon: '⚔️',
      tagline: 'Frontline soldier hardened in disciplined steel combat and survival.',
      skills: [
        { rank: 1, name: 'Melee Weapons', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 2, name: 'Defense & Shield', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 3, name: 'Wilderness & Survival', type: 'Secular Skill', psa: 'Theurgy', inPsa: false },
      ],
    },
    {
      name: 'Paladin',
      psa: 'Martial',
      icon: '🛡️',
      tagline: 'Holy crusader blending martial armament, shield barriers, and divine smites.',
      skills: [
        { rank: 1, name: 'Melee Weapons', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 2, name: 'Defense & Shield', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 3, name: 'Spiritual', type: 'Tradition', psa: 'Theurgy', inPsa: false },
      ],
    },
    {
      name: 'Knight',
      psa: 'Martial',
      icon: '🏇',
      tagline: 'Chivalric defender skilled in heavy weapons, active defense, and commanding court presence.',
      skills: [
        { rank: 1, name: 'Melee Weapons', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 2, name: 'Defense & Shield', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 3, name: 'Influence & Deception', type: 'Secular Skill', psa: 'Theurgy', inPsa: false },
      ],
    },
    {
      name: 'Barbarian',
      psa: 'Martial',
      icon: '🪓',
      tagline: 'Fierce berserker relying on overwhelming melee power, athleticism, and wild instincts.',
      skills: [
        { rank: 1, name: 'Melee Weapons', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 2, name: 'Athletics & Acrobatics', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 3, name: 'Wilderness & Survival', type: 'Secular Skill', psa: 'Theurgy', inPsa: false },
      ],
    },
    {
      name: 'Rogue',
      psa: 'Martial',
      icon: '🗡️',
      tagline: 'Shadow-stalker, acrobat, and lock-picking infiltrator.',
      skills: [
        { rank: 1, name: 'Stealth & Secrecy', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 2, name: 'Athletics & Acrobatics', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 3, name: 'Tradecraft', type: 'Secular Skill', psa: 'Mystic', inPsa: false },
      ],
    },
    {
      name: 'Assassin',
      psa: 'Martial',
      icon: '👤',
      tagline: 'Lethal executioner weaving umbral shadow-steps and deadly venom medicine.',
      skills: [
        { rank: 1, name: 'Stealth & Secrecy', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 2, name: 'Shadow', type: 'Tradition', psa: 'Martial', inPsa: true },
        { rank: 3, name: 'Herbalism & Medicine', type: 'Secular Skill', psa: 'Theurgy', inPsa: false },
      ],
    },
    {
      name: 'Necromancer',
      psa: 'Mystic',
      icon: '💀',
      tagline: 'Death scholar commanding souls, bone armor, and anatomical medicine.',
      skills: [
        { rank: 1, name: 'Necromancy', type: 'Tradition', psa: 'Mystic', inPsa: true },
        { rank: 2, name: 'Lore & Arcana', type: 'Secular Skill', psa: 'Mystic', inPsa: true },
        { rank: 3, name: 'Herbalism & Medicine', type: 'Secular Skill', psa: 'Theurgy', inPsa: false },
      ],
    },
    {
      name: 'Runeward',
      psa: 'Mystic',
      icon: 'ᚱ',
      tagline: 'Esoteric artisan and runecarver who integrates arcane metallurgy with shield barriers.',
      skills: [
        { rank: 1, name: 'Tradecraft', type: 'Secular Skill', psa: 'Mystic', inPsa: true },
        { rank: 2, name: 'Lore & Arcana', type: 'Secular Skill', psa: 'Mystic', inPsa: true },
        { rank: 3, name: 'Defense & Shield', type: 'Secular Skill', psa: 'Martial', inPsa: false },
      ],
    },
    {
      name: 'Sword Mage',
      psa: 'Martial',
      icon: '✨⚔️',
      tagline: 'Spellblade duelist infusing close-quarters melee steel with raw elemental arcana.',
      skills: [
        { rank: 1, name: 'Melee Weapons', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 2, name: 'Defense & Shield', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 3, name: 'Arcane', type: 'Tradition', psa: 'Mystic', inPsa: false },
      ],
    },
    {
      name: 'Scout',
      psa: 'Martial',
      icon: '👁️',
      tagline: 'Nimble pathfinder moving swiftly and silently ahead of the expedition.',
      skills: [
        { rank: 1, name: 'Athletics & Acrobatics', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 2, name: 'Stealth & Secrecy', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 3, name: 'Wilderness & Survival', type: 'Secular Skill', psa: 'Theurgy', inPsa: false },
      ],
    },
    {
      name: 'Huntsman',
      psa: 'Martial',
      icon: '🎯',
      tagline: 'Big game and beast hunter skilled in bows, rugged terrain, and tracking.',
      skills: [
        { rank: 1, name: 'Ranged Weapons', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 2, name: 'Athletics & Acrobatics', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 3, name: 'Wilderness & Survival', type: 'Secular Skill', psa: 'Theurgy', inPsa: false },
      ],
    },
    {
      name: 'Martial Artist',
      psa: 'Martial',
      icon: '🥋',
      tagline: 'Disciplined unarmed pugilist channeling internal Ki force and restorative pressure-point medicine.',
      skills: [
        { rank: 1, name: 'Striker & Grappler', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 2, name: 'Ki', type: 'Tradition', psa: 'Martial', inPsa: true },
        { rank: 3, name: 'Herbalism & Medicine', type: 'Secular Skill', psa: 'Theurgy', inPsa: false },
      ],
    },
    {
      name: 'Demon Hunter',
      psa: 'Martial',
      icon: '🔥🗡️',
      tagline: 'Vengeful slayer utilizing heavy armaments and forbidden occult Demonology lore.',
      skills: [
        { rank: 1, name: 'Melee Weapons', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 2, name: 'Defense & Shield', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 3, name: 'Demonology', type: 'Tradition', psa: 'Theurgy', inPsa: false },
      ],
    },
    {
      name: 'Blood Hunter',
      psa: 'Martial',
      icon: '🩸⚔️',
      tagline: 'Tenacious combatant fueling deadly blade techniques with esoteric Blood hemomancy.',
      skills: [
        { rank: 1, name: 'Melee Weapons', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 2, name: 'Athletics & Acrobatics', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 3, name: 'Blood', type: 'Tradition', psa: 'Theurgy', inPsa: false },
      ],
    },
  ],
  alteredArchetypes: [
    {
      species: 'Spirit',
      archetype: 'Warlock',
      psa: 'Theurgy',
      icon: '👁️‍🗨️',
      tagline: 'Pact magic with a patron.',
      skills: [
        { rank: 1, name: 'Demonology', type: 'Tradition', psa: 'Theurgy', inPsa: true },
        { rank: 2, name: 'Influence & Deception', type: 'Secular Skill', psa: 'Theurgy', inPsa: true },
        { rank: 3, name: 'Eldritch', type: 'Tradition', psa: 'Mystic', inPsa: false },
      ],
    },
    {
      species: 'Spirit',
      archetype: 'Aasimar / Celestial',
      psa: 'Theurgy',
      icon: '☀️',
      tagline: 'Luminous spirit incarnation radiating healing grace and protective barriers.',
      skills: [
        { rank: 1, name: 'Spiritual', type: 'Tradition', psa: 'Theurgy', inPsa: true },
        { rank: 2, name: 'Herbalism & Medicine', type: 'Secular Skill', psa: 'Theurgy', inPsa: true },
        { rank: 3, name: 'Defense & Shield', type: 'Secular Skill', psa: 'Martial', inPsa: false },
      ],
    },
    {
      species: 'Spirit',
      archetype: 'Demonic',
      psa: 'Theurgy',
      icon: '👿',
      tagline: 'Brimstone entity channeling fiendish hellfire and lethal melee violence.',
      skills: [
        { rank: 1, name: 'Demonology', type: 'Tradition', psa: 'Theurgy', inPsa: true },
        { rank: 2, name: 'Wilderness & Survival', type: 'Secular Skill', psa: 'Theurgy', inPsa: true },
        { rank: 3, name: 'Melee Weapons', type: 'Secular Skill', psa: 'Martial', inPsa: false },
      ],
    },
    {
      species: 'Undeath',
      archetype: 'Dhampir',
      psa: 'Martial',
      icon: '🦇',
      tagline: 'Half-living predator of the night wielding shadow blades and vital hemomancy.',
      skills: [
        { rank: 1, name: 'Melee Weapons', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 2, name: 'Shadow', type: 'Tradition', psa: 'Martial', inPsa: true },
        { rank: 3, name: 'Blood', type: 'Tradition', psa: 'Theurgy', inPsa: false },
      ],
    },
    {
      species: 'Undeath',
      archetype: 'Revenant',
      psa: 'Martial',
      icon: '⚰️',
      tagline: 'Unstoppable returned corpse clad in heavy plate and necrotic soul wards.',
      skills: [
        { rank: 1, name: 'Melee Weapons', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 2, name: 'Defense & Shield', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 3, name: 'Necromancy', type: 'Tradition', psa: 'Mystic', inPsa: false },
      ],
    },
    {
      species: 'Lycan',
      archetype: 'Wolf',
      psa: 'Theurgy',
      icon: '🐺',
      tagline: 'Pack predator combining primal nature druidry, tracking, and ferocious grapples.',
      skills: [
        { rank: 1, name: 'Druidic', type: 'Tradition', psa: 'Theurgy', inPsa: true },
        { rank: 2, name: 'Wilderness & Survival', type: 'Secular Skill', psa: 'Theurgy', inPsa: true },
        { rank: 3, name: 'Striker & Grappler', type: 'Secular Skill', psa: 'Martial', inPsa: false },
      ],
    },
    {
      species: 'Lycan',
      archetype: 'Tiger',
      psa: 'Martial',
      icon: '🐅',
      tagline: 'Solitary apex stalker leaping onto prey with devastating unarmed strikes.',
      skills: [
        { rank: 1, name: 'Striker & Grappler', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 2, name: 'Athletics & Acrobatics', type: 'Secular Skill', psa: 'Martial', inPsa: true },
        { rank: 3, name: 'Wilderness & Survival', type: 'Secular Skill', psa: 'Theurgy', inPsa: false },
      ],
    },
  ],
};

export const PLAYABLE_SPECIES_REF = [
  {
    group: 'The Norn (Elven, Dwarven & Wendhya Lineages)',
    icon: '🌲',
    description: 'Ancient civilizations of solar spires, gloaming hollows, sacred groves, and deep stone halls.',
    species: [
      { name: 'Dawn Elf', traits: '+5 INT, +5 HIST/REL, -5 STA', description: 'Stewards of solar citadels and high arcane sanctuaries.' },
      { name: 'Dusk Elf', traits: '+5 INT, +5 DEX, -5 STA', description: 'Underground diaspora of elves.' },
      { name: 'Sylvan Elf', traits: '+5 DEX, +5 RS, -5 STR; 35 ft speed', description: 'Swift forest wardens carrying the ancient Warg bloodline.' },
      { name: 'Wilder Elf', traits: '+5 DEX, +5 WIL, -5 HIST/REL', description: 'Feral hunters and skin-changers of the deep wilds.' },
      { name: 'Twilight Elf', traits: '+5 DEX, +5 WIL, -5 STR', description: 'Small mischievous adventurers.' },
      { name: 'Wendhya', traits: '+5 WIL, +5 RS, -5 STR', description: 'Spirit-kin mystics who sense supernatural taint and bond with primal beasts.' },
      { name: 'Weirgoth Dwarf', traits: '+5 STA, +5 WIL, -5 DEX; 25 ft speed', description: 'Great stone carvers and warriors.' },
      { name: 'Vanir Dwarf', traits: '+5 STR, +5 STA, -5 RS; 25 ft speed', description: 'Master runeforgers whose heavy plate and runic weapons defy hostile magic.' },
    ],
  },
  {
    group: 'The Urkai & Goblinoid Clans',
    icon: '🌋',
    description: 'Resilient and fiercely honor-bound warriors forged in glacial peaks, volcanic badlands, and rugged valleys.',
    species: [
      { name: 'Frost Urkai', traits: '+5 STR, +5 STA, -5 HIST/REL', description: 'Rime-born warriors of the northern glaciers.' },
      { name: 'Ash Urkai', traits: '+5 STR, +5 STA, -5 HIST/REL', description: 'Cinder-born veterans of volcanic badlands.' },
      { name: 'Forest Urkai', traits: '+5 STR, +5 DEX, -5 HIST/REL', description: 'Thorn-born ambushers of the tangled canopy.' },
      { name: 'Stone Urkai', traits: '+5 STR, +10 STA, -5 DEX, -5 HIST/REL', description: 'Granite-skinned defenders with natural damage reduction.' },
      { name: 'Orcish', traits: '+5 STR, +5 STA, -5 INT', description: 'Fierce shock warriors driven by Blood Fury when wounded.' },
      { name: 'Hobgoblin', traits: '+5 STR, +5 PRE, -5 WIL', description: 'Disciplined phalanx soldiers who fight in tight tactical formations.' },
      { name: 'Goblin', traits: '+10 DEX, +5 RS, -10 STR, -5 STA', description: 'Nimble skirmishers and tunnel-stalkers.' },
    ],
  },
  {
    group: 'The Giants & Primordial Kin',
    icon: '🗿',
    description: 'Descendants of the elder primordials, boasting colossal physical might, stone resilience, and sweeping reach.',
    species: [
      { name: 'Giantken / Goliath', traits: '+10 STR, +10 STA, -10 DEX, -5 HIST/REL', description: 'Towering descendants of the titans capable of wielding two-handed weapons in one hand.' },
      { name: 'Trollkin', traits: '+10 STR, +10 STA, -10 INT, -5 PRE', description: 'Regenerating bruisers whose wounds knit rapidly unless seared by fire or acid.' },
      { name: 'Ogre', traits: '+15 STR, +15 STA, -15 INT, -10 DEX', description: 'Massive shock-breakers whose blows knock smaller foes prone.' },
      { name: 'Minotaur / Nord Minotaur', traits: '+10 STR, +5 STA, -5 INT', description: 'Horned labyrinth and glacier chargers.' },
    ],
  },
  {
    group: 'Hybrid & Spirit-Infected Lineages',
    icon: '🔮',
    description: 'Lineages transformed by dimensional tears, lingering spirits, or mixed cultural heritage.',
    species: [
      { name: 'Whisperling', traits: '+5 DEX, +5 WIL, -5 STR', description: 'Mortals transformed by spirit infection, resistant to elemental/umbral energies.' },
      { name: 'Mixlander', traits: '+5 DEX, +5 INT, -5 STA', description: 'Adaptable elven amalgams bridging regional traditions.' },
    ],
  },
  {
    group: 'Altered Species',
    icon: '⚡',
    description: 'Supernatural transformations with a baseline of 45 across all attributes and 20 redistribution points.',
    species: [
      { name: 'Spirits', traits: 'Baseline 45 all attrs + 20 pool points', description: 'Entities altered by ethereal resonance. Must note origin species in character notes.' },
      { name: 'Undeath', traits: 'Baseline 45 all attrs + 20 pool points', description: 'Resilient entities altered by necrotic sustainment, immune to disease/poison. Must note origin species in notes.' },
      { name: 'Lycan', traits: 'Baseline 45 all attrs + 20 pool points', description: 'Beast-shifted predators attuned to primal instincts with heightened senses. Must note origin species in notes.' },
    ],
  },
];

export const CHARACTER_SHEETS_GUIDE_REF = {
  title: 'Character Sheets Guide',
  overview: {
    title: 'Using Wayworlds Character Sheets',
    formula: 'Auto-Saved Changes • Local 3D Dice Rolls • Live VTT Sync',
    description:
      'Your Character Sheet is your live command center for attributes, stamina, essence/mana, skills, equipment, spells, and session notes. Every change saves automatically and syncs with the VTT, while combat and spell rolls animate directly over your sheet and post to the shared roll log.',
  },
  sections: [
    {
      id: 'header',
      badge: 'Navigation & Identity',
      title: 'Sidebar, Portrait & Sheet Header',
      icon: '🪪',
      summary:
        'Manage your roster on the left and configure your character identity, visual style, and derived tactical stats across the top header.',
      cards: [
        {
          tag: 'Sidebar',
          name: 'Character Roster & Layout Controls',
          subtitle: '+ New • Reorder • Roll Up / Collapse',
          description:
            'Create characters with + New, select any sheet to edit, and reorder your list using the drag handle (⋮⋮) or ▲ / ▼ buttons. Use ▲ / ▼ in the sidebar header to roll the list up, or ◀ to slide it completely off to the left edge for more room.',
          keyHint: 'Clicking ▶ Characters on the left edge restores a hidden sidebar anytime.',
        },
        {
          tag: 'Identity',
          name: 'Portrait, Name, Tier & Export',
          subtitle: 'Click Portrait • Auto Tier • .txt Export',
          description:
            'Click the portrait box to choose or upload character/token artwork. Your Tier badge calculates automatically from your highest skill ranks, and Download Sheet (.txt) exports a clean plain-text record of your entire character.',
          keyHint: 'Portrait artwork also represents your character when linked to tokens.',
        },
        {
          tag: 'Lineage & Role',
          name: 'Species, PSA & Player Visibility',
          subtitle: 'Species • PSA • Player • Visible / Hidden',
          description:
            'Choose your Species to apply lineage modifiers and update the Species Traits & Abilities box automatically, and pick your Primary Skill Area (Martial, Mystic, or Theurgy) to set In-PSA XP discounts. GMs can reassign sheets to players and toggle Visible / Hidden on GM-owned GMPC sheets.',
          keyHint: 'Hidden GMPC sheets remain private to the GM and do not appear in player lists.',
        },
        {
          tag: 'Style',
          name: 'Color Scheme & Background',
          subtitle: 'Custom Accent • Backdrop Picker',
          description:
            'Click Color Scheme to pick a custom accent color for your sheet (the Species Traits banner automatically adapts its tint to match while staying readable). Click Background to choose from the available character sheet backgrounds.',
          keyHint: 'Color and background preferences save directly to each character sheet.',
        },
        {
          tag: 'Derived Stats',
          name: 'Tactical Header Bar',
          subtitle: 'IM • Base Hit % • Movement • Encumbrance',
          description:
            'Automatically displays Initiative Modifier (IM = floor(RS / 10)), Ranged Base Hit %, Melee Base Hit %, Walk / Dash movement speeds, and your live Encumbrance bar comparing carried inventory weight against your unencumbered limit and Max Carry.',
          keyHint: 'Updates live whenever your attributes, species, or inventory weights change.',
        },
      ],
    },
    {
      id: 'trackers',
      badge: 'Core Stats & Pools',
      title: 'Primary Attributes & Resource Trackers',
      icon: '⚡',
      summary:
        'Edit your four linked attribute pairs on the left and track Stamina, Essence/Mana, and Experience Points in real time on the right.',
      cards: [
        {
          tag: 'Attributes',
          name: 'Paired Attributes & Shift Arrows',
          subtitle: 'STR/STA • DEX/RS • INT/HIST/REL • WIL/PRE',
          description:
            'Type values directly into any attribute box or click the ◄ / ► arrows between paired stats to shift points from one stat to its partner. Altered species (Spirits, Undeath, Lycan) also show a Pool badge tracking their remaining 20 redistribution points.',
          keyHint: 'Shifting updates derived hit chances, initiative, carry capacity, and skill percentages immediately.',
        },
        {
          tag: 'Stamina',
          name: 'Stamina (STA), Dmg / Heal & Rest',
          subtitle: 'Steppers • Pop-Up Form • Full Rest',
          description:
            'Track current and maximum STA with the live meter and quick -5 / -1 / +1 / +5 buttons. Click Dmg / Heal to open the pop-up adjustment form for custom damage or healing amounts, or click Rest for a full recovery that restores both STA and ESS to maximum.',
          keyHint: 'Use the ▲ / ▼ arrows or type any value in the Dmg / Heal pop-up, then click - Dmg or + Heal.',
        },
        {
          tag: 'Essence',
          name: 'Essence / Mana (ESS), Pin & Recharge',
          subtitle: 'Attribute Pin • Spend / Charge • Recharge',
          description:
            'Use the Pin selector (INT, HIST/REL, or WIL) to lock your Max ESS automatically to your highest governing casting attribute. Adjust current ESS with -5 / -1 / +1 / +5, open Spend / Charge for custom amounts, or click Recharge to refill ESS to max.',
          keyHint: 'Casting spells from your Grimoire deducts ESS (or STA for Blood/Warg) automatically.',
        },
        {
          tag: 'Progression',
          name: 'Experience Points (XP) & Species Banner',
          subtitle: '+ Award / - Spend • Traits Box',
          description:
            'Track unspent XP using the numeric field with + Award and - Spend. Immediately below the attribute and tracker cards, the Species Traits & Abilities box summarizes your species passive abilities and baseline attribute modifiers.',
          keyHint: 'Upgrading skills with +Lvl deducts the exact XP cost from your XP tracker automatically.',
        },
      ],
    },
    {
      id: 'skills',
      badge: 'Rolls & Advancement',
      title: 'Combat Action Rolls & Skills',
      icon: '🎲',
      summary:
        'Trigger d100 attacks, raw dice rolls, and skill checks directly from your sheet, and level up skills using PSA-scaled XP.',
      cards: [
        {
          tag: 'Quick Rolls',
          name: 'Strike, Shoot, % Die & d10s',
          subtitle: '3D On-Sheet Dice • Floating Result Banner',
          description:
            'Click Strike for a melee d100 attack check or Shoot for a ranged d100 attack check using your live calculated percentages. Use % Die for a raw percentile roll, or adjust the d10 counter (− / + from 1d10 to 20d10) and click d10s for damage or effect dice.',
          keyHint: 'Rolls animate in 3D right on your Character Sheet, show a dismissible result pop-up, and log to the VTT.',
        },
        {
          tag: 'Skills',
          name: 'Adding & Upgrading Skills (+Lvl)',
          subtitle: '+ Skill • Auto Success % • Level 1–6',
          description:
            'Click + Skill to add secular skills or Magic/Ki traditions. Each row shows the skill PSA, auto-calculated target %, current level (1–6), and a +Lvl (X XP) button that spends In-PSA (Next Level × 3 XP) or Out-of-PSA (Next Level × 6 XP) points automatically.',
          keyHint: 'Hover over any skill name to see its governing formula and details; drag ⋮⋮ or use ▲ / ▼ to reorder.',
        },
      ],
    },
    {
      id: 'inventory',
      badge: 'Gear & Crafting',
      title: 'Inventory, Equipment Catalog & Forge',
      icon: '🎒',
      summary:
        'Equip weapons, armor, shields, kits, and forged or custom gear while automatically tracking carried weight.',
      cards: [
        {
          tag: 'Catalog',
          name: '+ Equip (Canonical Equipment Pop-Up)',
          subtitle: 'Alphabetical List • Weapons, Armor, Shields, Kits & Gear',
          description:
            'Click + Equip to browse the alphabetically sorted Wayworlds equipment catalog filtered by search or category. Weapon damage, range, weight, and special properties match the Melee and Ranged guides, and equipped armor reduces incoming non-spell damage.',
          keyHint: 'Hover over any item in your inventory list to inspect its full damage, weight, and properties.',
        },
        {
          tag: 'Crafting',
          name: '+ Forge & + Custom Items',
          subtitle: 'Tradecraft Validation • Homebrew Loot',
          description:
            'Click + Forge to craft tiered Weapons, Armor, Shields, or Accessories checked against your Tradecraft skill specialization and rank. Click + Custom to add unique quest rewards, potions, or custom gear with your own weight and notes.',
          keyHint: 'Use the Search Inventory bar to filter long gear lists, adjust Qty inline, or reorder with ⋮⋮ and ▲ / ▼.',
        },
      ],
    },
    {
      id: 'grimoire',
      badge: 'Magic & Notes',
      title: 'Grimoire, Martial Techniques & Notes',
      icon: '📖',
      summary:
        'Scribe custom spells or martial techniques, cast them with automatic cost and magnitude rolls, and organize up to four note panels.',
      cards: [
        {
          tag: 'Scribing',
          name: 'Writing Spells & Martial Techniques',
          subtitle: '+ Write Spell / Technique • Tier 0–6',
          description:
            'Click + Write Spell / Technique to add an entry linked to your character traditions. Pick a category (Strike, Blast / Cleave, Ward / Heal, or Hex / Control), set the Cast Tier (0–6, capped by your tradition rank), and fill in Range/Area and flavor notes.',
          keyHint: 'Target %, Cost (Cast Tier × 2 ESS or STA), and Universal Magnitude calculate automatically.',
        },
        {
          tag: 'Casting',
          name: 'One-Click Cast & Healing Restrictions',
          subtitle: 'Auto Cost • 3D Check • Magnitude Roll',
          description:
            'Click Cast to deduct ESS (or STA for Blood/Warg), roll your d100 check in 3D on the sheet, and roll magnitude dice automatically (doubling effect dice on a Critical Success). Only Druidic, Witchcraft, and Spiritual casters can select or cast Ward / Heal, and non-Ward/Heal spells cannot heal.',
          keyHint: 'Reorder your Grimoire with ⋮⋮ or ▲ / ▼ so your most-used powers stay at the top.',
        },
        {
          tag: 'Notes',
          name: 'Multi-Panel Character Notes',
          subtitle: 'Up to 4 Panels • Reorderable',
          description:
            'Click + Add Note Panel at the bottom of the sheet to create up to 4 titled note cards for backstory, quests, companions, inventory lore, or Altered species origin records. Panels can be renamed, reordered, and edited with automatic saving.',
          keyHint: 'Altered species characters should record their original species in a note panel if known.',
        },
      ],
    },
  ],
  quickControls: [
    { control: '+ New', location: 'Characters Sidebar', action: 'Create a new character sheet with starting species, PSA, and optional portrait.' },
    { control: '▲ / ▼ & ◀', location: 'Sidebar Header', action: 'Roll up the character list or slide the sidebar off-screen to expand the sheet.' },
    { control: 'Download Sheet (.txt)', location: 'Sheet Header', action: 'Download a formatted plain-text ASCII copy of the current character sheet.' },
    { control: 'Visible / Hidden', location: 'Sheet Header (GM)', action: 'Toggle whether a GM-owned GMPC sheet is visible to players or hidden.' },
    { control: 'Color Scheme / Background', location: 'Sheet Header', action: 'Customize the sheet accent color and select a background image.' },
    { control: '◄ / ► Shift Arrows', location: 'Primary Attributes', action: 'Shift 1 point between linked attribute pairs (STR/STA, DEX/RS, INT/HIST/REL, WIL/PRE).' },
    { control: 'Dmg / Heal & Rest', location: 'Stamina Tracker', action: 'Open the STA adjustment pop-up for custom damage/healing, or Rest to restore STA & ESS to max.' },
    { control: 'Pin, Spend / Charge & Recharge', location: 'Essence/Mana Tracker', action: 'Pin Max ESS to INT, HIST/REL, or WIL; spend/charge custom ESS; or Recharge to full.' },
    { control: '+ Award / - Spend', location: 'XP Tracker', action: 'Add awarded XP or manually deduct XP from your unspent balance.' },
    { control: 'Strike / Shoot / % Die / d10s', location: 'Skills Panel', action: 'Roll melee attacks, ranged attacks, raw d100 checks, or 1–20 d10 dice in 3D on the sheet.' },
    { control: '+ Skill & +Lvl (X XP)', location: 'Skills Panel', action: 'Add a skill or tradition, or spend PSA-scaled XP to advance a skill up to Level 6.' },
    { control: '+ Equip / + Forge / + Custom', location: 'Inventory Panel', action: 'Add canonical catalog gear, craft tiered Tradecraft items, or create custom inventory entries.' },
    { control: '+ Write Spell / Cast', location: 'Grimoire Panel', action: 'Scribe a spell or martial technique and cast it with automatic cost, d100 check, and magnitude roll.' },
    { control: '+ Add Note Panel', location: 'Notes Section', action: 'Create up to 4 titled, reorderable note cards for backstory, quests, and session logs.' },
  ],
};
