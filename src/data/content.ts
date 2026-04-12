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
    id: 1, name: "Sigma Slime", hp: 100, icon: "💧", chap: "6.1", element: 'Water', elementIcon: '💧', weakness: 'Earth',
    lore: "A gelatinous blob that claims to know the exact population variance. It jiggles probabilistically.",
    theme: "from-blue-100 to-slate-100",
    taunts: ["I know the true σ!", "Your sample size is too small to hurt me!", "Jiggle jiggle, your p-value is a wiggle!"],
    drops: [{ id: "slime_residue", name: "Slime Residue", chance: 0.8, icon: "🦠" }]
  },
  {
    id: 2, name: "T-Rex of Samples", hp: 150, icon: "🦖", chap: "6.2", element: 'Earth', elementIcon: '🌿', weakness: 'Fire',
    lore: "A massive beast with tiny arms. It can only grasp the sample standard deviation (s).",
    theme: "from-emerald-100 to-slate-100",
    taunts: ["Rawr! Use the T-table!", "I ate the population standard deviation!", "Small samples, big bites!"],
    drops: [{ id: "trex_fang", name: "T-Rex Fang", chance: 0.6, icon: "🦷" }]
  },
  {
    id: 3, name: "Percentage Phantom", hp: 200, icon: "👻", chap: "6.3", element: 'Fire', elementIcon: '🔥', weakness: 'Water',
    lore: "A spectral entity that deals strictly in win rates and confidence intervals. Hard to pin down.",
    theme: "from-purple-100 to-slate-100",
    taunts: ["What's the margin of error on your life?", "95% sure you'll fail!", "Boo! Did I shift your proportion?"],
    drops: [{ id: "ectoplasm", name: "Ectoplasm", chance: 0.7, icon: "💨" }]
  },
  {
    id: 4, name: "Sigma Chad", hp: 250, icon: "🗿", chap: "7.2", element: 'Earth', elementIcon: '🗿', weakness: 'Fire',
    lore: "He claims his average bench is exactly 100. You hold the population σ that proves he's capping.",
    theme: "from-slate-200 to-slate-100",
    taunts: ["Do you even lift (the null hypothesis)?", "My mean is absolute!", "Bro, check the Z-score."],
    drops: [{ id: "chad_jawline", name: "Chad Jawline", chance: 0.5, icon: "🗿" }]
  },
  {
    id: 5, name: "Average Joe Enraged", hp: 300, icon: "🦍", chap: "7.3", element: 'Fire', elementIcon: '💢', weakness: 'Water',
    lore: "Joe is mad because his sample mean didn't match the textbook. He only has sample stats now.",
    theme: "from-red-100 to-slate-100",
    taunts: ["I'm above average!", "Test my claim, I dare you!", "Unknown variance makes me ANGRY!"],
    drops: [{ id: "pre_workout", name: "Pre-Workout", chance: 0.6, icon: "💪" }]
  },
  {
    id: 6, name: "Gacha Whale", hp: 400, icon: "🐋", chap: "7.4", element: 'Water', elementIcon: '🐳', weakness: 'Earth',
    lore: "Claims the 5-star drop rate is 1%. You suspect the rates are rigged. Test the proportion!",
    theme: "from-cyan-100 to-slate-100",
    taunts: ["I'll just buy more samples!", "Is it statistically significant yet?", "Look at my limited edition icon!"],
    drops: [{ id: "credit_card", name: "Credit Card", chance: 0.4, icon: "💳" }]
  },
  {
    id: 7, name: "Chi-Square Cultist", hp: 500, icon: "👁️", chap: "8.1", element: 'Fire', elementIcon: '🔱', weakness: 'Water',
    lore: "Obsessed with observed vs expected frequencies. They want everything to fit the curve.",
    theme: "from-fuchsia-100 to-slate-100",
    taunts: ["You don't fit the distribution!", "Sum of squares, take their souls!", "The fit is NOT good!"],
    drops: [{ id: "cultist_robe", name: "Cultist Robe", chance: 0.5, icon: "🧥" }]
  },
  {
    id: 8, name: "Linear Leviathan", hp: 600, icon: "🐉", chap: "9.1", element: 'Water', elementIcon: '🌊', weakness: 'Earth',
    lore: "A dragon made of scatterplots. It tries to correlate your fear with your survival rate.",
    theme: "from-orange-100 to-slate-100",
    taunts: ["r = 1.0, you're dead!", "Watch me regress to the mean!", "The slope of your life is negative!"],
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
  { id: 'hp_pot', name: 'Coffee of Focus', cost: 50, type: 'consumable', desc: 'Heal 50 HP. Smells like a 3 AM study session and regret.', icon: '☕' },
  { id: 'mp_pot', name: 'Blue Adderall', cost: 40, type: 'consumable', desc: 'Restore 30 MP. Focus so hard you can see the matrix.', icon: '💊' },
  { id: 'max_hp', name: 'Thick Textbook', cost: 150, type: 'upgrade', desc: '+50 Max HP. Use it as a shield against bad grades.', icon: '📘' },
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

export const WEAPONS = [
  { id: 'quill_1', name: 'Obsidian Quill', desc: '+10% Crit Chance. The ink is made from the tears of failed PhD students.', icon: '✒️', cost: 200, type: 'weapon', bonus: { target: 'critChance', value: 10 } },
  { id: 'stylus_1', name: 'Sapphire Stylus', desc: '+20% MP Regen. Optimized for digital scholars who can\'t write on paper anymore.', icon: '🖊️', cost: 250, type: 'weapon', bonus: { target: 'mpRegen', value: 20 } },
  { id: 'brush_1', name: 'Elder Brush', desc: '+15 Base Damage. Paint the battlefield with formulas and aggressive hand-waving.', icon: '🖌️', cost: 300, type: 'weapon', bonus: { target: 'baseDmg', value: 15 } }
];

export const FAMILIARS = [
  { id: 'spirit_x', name: 'Spirit of X', desc: 'A mysterious variable that occasionally strikes for 20 damage. Always hiding.', icon: '✨', cost: 500 },
  { id: 'spirit_y', name: 'Ghost of Y', desc: 'The dependent variable. Regenerates 2 HP every 5 seconds. Totally needy.', icon: '👻', cost: 500 }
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
