// relics.js — 12 relics that bend the run's rules, and the potion shelf.
export const RELICS = [
  { id: "embercharm", name: "Ember Charm", icon: "◆", text: "Start each combat: apply 2 Burn to ALL enemies." },
  { id: "ironseal", name: "Iron Seal", icon: "⬢", text: "Start each combat with 6 Block." },
  { id: "inkwell", name: "Bottomless Inkwell", icon: "●", text: "Draw 6 cards on turn 1 instead of 5." },
  { id: "goldtooth", name: "Gold Tooth", icon: "▲", text: "Gain 25% more gold from fights." },
  { id: "ashcloak", name: "Ash Cloak", icon: "▼", text: "Heal 4 HP after every fight." },
  { id: "warhorn", name: "Bailiff's Horn", icon: "▶", text: "+1 Energy on turn 1 of each combat." },
  { id: "mirrorcoin", name: "Mirror Coin", icon: "◐", text: "Reflect 2 every turn." },
  { id: "phoenixfeather", name: "Phoenix Feather", icon: "✦", text: "Once per run, survive death at 15 HP." },
  { id: "ledgerstone", name: "Ledger Stone", icon: "■", text: "+10 Max HP." },
  { id: "quill", name: "Sharp Quill", icon: "✎", text: "Your first Attack each turn deals +3 damage." },
  { id: "coalsack", name: "Coal Sack", icon: "⬣", text: "Burn ticks deal +1 damage." },
  { id: "hourglass", name: "Court Hourglass", icon: "◔", text: "Every 3rd turn, gain 1 Energy." },
];

export const POTIONS = [
  { id: "firepot", name: "Fire Potion", text: "Deal 12 damage to an enemy.", price: 45 },
  { id: "blockpot", name: "Stone Potion", text: "Gain 12 Block.", price: 40 },
  { id: "energypot", name: "Spark Potion", text: "Gain 2 Energy.", price: 50 },
  { id: "healpot", name: "Mending Draught", text: "Heal 15 HP.", price: 55 },
];

export function relicById(id) {
  return RELICS.find((r) => r.id === id);
}

export function potionById(id) {
  return POTIONS.find((p) => p.id === id);
}
