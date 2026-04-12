export const GRIMOIRE = [
  { chap: "6.1", name: "Z-Shield (Known Sigma)", formulas: ["E = z_c * (σ / √n)", "n = ((z_c * σ) / E)²"] },
  { chap: "6.2", name: "T-Phalanx (Unknown Sigma)", formulas: ["E = t_c * (s / √n)"] },
  { chap: "6.3", name: "Prop-Barrier (Proportions)", formulas: ["E = z_c * √((p̂q̂) / n)", "n = p̂q̂(z_c / E)²"] },
  { chap: "7.2", name: "Z-Strike (Mean, Known σ)", formulas: ["z = (x̄ - μ) / (σ / √n)"] },
  { chap: "7.3", name: "T-Cleave (Mean, Unknown σ)", formulas: ["t = (x̄ - μ) / (s / √n)"] },
  { chap: "7.4", name: "Prop-Smite (Proportions)", formulas: ["z = (p̂ - p) / √(pq / n)"] },
  { chap: "8.1", name: "Chi-Square Blast", formulas: ["χ² = Σ((O - E)² / E)"] },
  { chap: "9.1", name: "LinReg Beam", formulas: ["r = (1/(n-1)) * Σ(z_x * z_y)", "ŷ = a + bx"] }
];

export const ENEMIES = [
  {
    id: 1, name: "Sigma Slime", hp: 100, icon: "💧", chap: "6.1",
    lore: "Brags about knowing the exact population variance.",
    theme: "from-blue-900 to-black",
    drops: [{ id: "slime_residue", name: "Slime Residue", chance: 0.8, icon: "🦠" }]
  },
  {
    id: 2, name: "T-Rex of Samples", hp: 150, icon: "🦖", chap: "6.2",
    lore: "Massive beast. Only provides sample standard deviation (s).",
    theme: "from-green-900 to-black",
    drops: [{ id: "trex_fang", name: "T-Rex Fang", chance: 0.6, icon: "🦷" }]
  },
  {
    id: 3, name: "Percentage Phantom", hp: 200, icon: "👻", chap: "6.3",
    lore: "Deals strictly in win rates and probabilities.",
    theme: "from-purple-900 to-black",
    drops: [{ id: "ectoplasm", name: "Ectoplasm", chance: 0.7, icon: "💨" }]
  },
  {
    id: 4, name: "Sigma Chad", hp: 250, icon: "🗿", chap: "7.2",
    lore: "Claims his average is exactly 100. You hold the population σ.",
    theme: "from-stone-800 to-black",
    drops: [{ id: "chad_jawline", name: "Chad Jawline", chance: 0.5, icon: "🗿" }]
  },
  {
    id: 5, name: "Average Joe Enraged", hp: 300, icon: "🦍", chap: "7.3",
    lore: "Joe claims his bench is 225. You only have sample stats (s).",
    theme: "from-red-900 to-black",
    drops: [{ id: "pre_workout", name: "Pre-Workout", chance: 0.6, icon: "💪" }]
  },
  {
    id: 6, name: "Gacha Whale", hp: 400, icon: "🐋", chap: "7.4",
    lore: "Whale claims the 5-star drop rate is 1%. Test this claim.",
    theme: "from-cyan-900 to-black",
    drops: [{ id: "credit_card", name: "Credit Card", chance: 0.4, icon: "💳" }]
  },
  {
    id: 7, name: "Chi-Square Cultist", hp: 500, icon: "👁️", chap: "8.1",
    lore: "Obsessed with observed vs expected frequencies.",
    theme: "from-fuchsia-900 to-black",
    drops: [{ id: "cultist_robe", name: "Cultist Robe", chance: 0.5, icon: "🧥" }]
  },
  {
    id: 8, name: "Linear Leviathan", hp: 600, icon: "🐉", chap: "9.1",
    lore: "A dragon made of scatterplots and lines of best fit.",
    theme: "from-orange-900 to-black",
    drops: [{ id: "dragon_scale", name: "Dragon Scale", chance: 0.3, icon: "🐉" }]
  }
];

export const ABILITIES = [
  { id: 'heal', name: 'Heal', cost: 20, desc: 'Restore 40 HP', icon: '💚' },
  { id: 'fifty', name: '50/50', cost: 30, desc: 'Remove 1 wrong answer', icon: '✂️' },
  { id: 'summon', name: 'Summon Teacher', cost: 50, desc: 'Wipe 50% Boss HP', icon: '👨‍🏫' },
  { id: 'parry', name: 'Time Stop', cost: 40, desc: 'Reset Enrage Timer', icon: '⏳' }
];

export const ITEMS = [
  { id: 'hp_pot', name: 'G-Fuel Pack', cost: 50, type: 'consumable', desc: 'Heal 50 HP instantly. Tastes like artificial victory and heart palpitations.', icon: '🥤' },
  { id: 'mp_pot', name: 'Blue Adderall', cost: 40, type: 'consumable', desc: 'Restore 30 MP instantly. Focus so hard you can see the matrix.', icon: '💊' },
  { id: 'max_hp', name: 'Heart Container', cost: 150, type: 'upgrade', desc: '+50 Max HP. Because you keep failing the stat checks.', icon: '❤️' },
  { id: 'max_mp', name: 'Brain Expansion', cost: 120, type: 'upgrade', desc: '+30 Max MP. Big brain energy requires more juice.', icon: '🧠' },
  { id: 'cheat', name: 'Step-by-Step Solver', cost: 200, type: 'consumable', desc: 'Reveal the exact formula trace. Basically cheating, but who cares?', icon: '📜' }
];

export const RECIPES = [
  {
    id: 'passive_regen',
    name: 'Regeneration Ring',
    desc: 'Heal 5 HP after every correct answer. Slow and steady wins the race.',
    icon: '💍',
    ingredients: [
      { id: 'slime_residue', count: 3 },
      { id: 'ectoplasm', count: 2 }
    ]
  },
  {
    id: 'passive_crit',
    name: 'T-Rex Tooth Necklace',
    desc: 'Increases base damage by 10. Unga bunga hit hard.',
    icon: '📿',
    ingredients: [
      { id: 'trex_fang', count: 2 },
      { id: 'pre_workout', count: 1 }
    ]
  },
  {
    id: 'passive_wealth',
    name: 'Whale Blubber Wallet',
    desc: 'Gain 20% more gold from hunts. Capitalism at its finest.',
    icon: '👛',
    ingredients: [
      { id: 'credit_card', count: 2 },
      { id: 'chad_jawline', count: 1 }
    ]
  }
];

export const ALL_MATERIALS = [
  { id: "slime_residue", name: "Slime Residue", icon: "🦠", desc: "Sticky, gross, and smells like variance." },
  { id: "trex_fang", name: "T-Rex Fang", icon: "🦷", desc: "A fossilized reminder that you don't know the population standard deviation." },
  { id: "ectoplasm", name: "Ectoplasm", icon: "💨", desc: "Ghostly residue from a failed 50/50." },
  { id: "chad_jawline", name: "Chad Jawline", icon: "🗿", desc: "Sharper than your Z-score." },
  { id: "pre_workout", name: "Pre-Workout", icon: "💪", desc: "Dry scoop this for +10 to your T-score." },
  { id: "credit_card", name: "Credit Card", icon: "💳", desc: "Maxed out on the last banner." },
  { id: "cultist_robe", name: "Cultist Robe", icon: "🧥", desc: "Smells like incense and expected frequencies." },
  { id: "dragon_scale", name: "Dragon Scale", icon: "🐉", desc: "Harder than passing AP Stats." }
];

export const ACHIEVEMENTS = [
  { id: 'first_blood', name: 'First Blood', desc: 'Defeat your first boss.', icon: '🩸', condition: (stats: any) => stats.bossesDefeated >= 1 },
  { id: 'parry_king', name: 'Parry King', desc: 'Land 10 perfect parries.', icon: '🛡️', condition: (stats: any) => stats.perfectParries >= 10 },
  { id: 'math_prodigy', name: 'Math Prodigy', desc: 'Reach a 10x combo.', icon: '🧠', condition: (stats: any) => stats.highestCombo >= 10 },
  { id: 'capitalist', name: 'Capitalist', desc: 'Earn 1000 total gold.', icon: '💰', condition: (stats: any) => stats.goldEarned >= 1000 },
  { id: 'grinder', name: 'The Grinder', desc: 'Defeat 50 bosses.', icon: '⚔️', condition: (stats: any) => stats.bossesDefeated >= 50 },
];

export const TALENTS = [
  { id: 'hp_1', name: 'Vitality I', desc: '+10 Max HP', cost: 1, icon: '❤️', type: 'stat', value: 10, target: 'maxHp' },
  { id: 'mp_1', name: 'Focus I', desc: '+5 Max MP', cost: 1, icon: '🔮', type: 'stat', value: 5, target: 'maxMp' },
  { id: 'crit_1', name: 'Precision I', desc: '+5% Crit Chance', cost: 2, icon: '🎯', type: 'passive', value: 5, target: 'critChance' },
  { id: 'dmg_1', name: 'Strength I', desc: '+5 Base Damage', cost: 2, icon: '💪', type: 'stat', value: 5, target: 'baseDmg' },
  { id: 'gold_1', name: 'Greed I', desc: '+5% Gold Earned', cost: 3, icon: '🪙', type: 'passive', value: 5, target: 'goldBonus' },
];

