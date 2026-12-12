// cards.js — the full card pool of Ember Ledger: 45 cards in three archetypes
// (Burn ledger, Block/reflect wall, Draw/discard churn) plus neutral tools.
// Every card is data; combat.js interprets the effect fields.
export const ARCHETYPES = {
  burn: { name: "Burn Ledger", color: "#ff7a2f", ink: "#3a1503" },
  wall: { name: "Ash Wall", color: "#4fc3d9", ink: "#062a33" },
  churn: { name: "Ink Churn", color: "#b78cff", ink: "#241040" },
  neutral: { name: "Court Tools", color: "#e8c96a", ink: "#3a2c05" },
};

// fields: cost, type, target (enemy|all|self), dmg, hits, block, burn, draw,
// energy, reflect, strength, weak, vulnerable, heal, gold, discard, exhaust, ethereal
export const CARD_POOL = [
  // ---- starter basics ----
  { id: "strike", name: "Ledger Strike", cost: 1, type: "Attack", arch: "neutral", target: "enemy", dmg: 6, text: "Deal 6 damage.", rarity: "starter" },
  { id: "guard", name: "Ash Guard", cost: 1, type: "Skill", arch: "wall", target: "self", block: 5, text: "Gain 5 Block.", rarity: "starter" },
  { id: "kindle", name: "Kindle", cost: 1, type: "Skill", arch: "burn", target: "enemy", burn: 3, text: "Apply 3 Burn. Burn ticks at enemy turn start.", rarity: "starter" },
  { id: "riffle", name: "Riffle Pages", cost: 0, type: "Skill", arch: "churn", target: "self", draw: 1, text: "Draw 1 card.", rarity: "starter" },
  // ---- Burn Ledger archetype: stack Burn, then cash it in ----
  { id: "cinder", name: "Cinder Mark", cost: 1, type: "Attack", arch: "burn", target: "enemy", dmg: 4, burn: 2, text: "Deal 4 damage. Apply 2 Burn.", rarity: "common" },
  { id: "stoke", name: "Stoke the Debt", cost: 1, type: "Skill", arch: "burn", target: "enemy", burn: 4, text: "Apply 4 Burn.", rarity: "common" },
  { id: "wildfire", name: "Wildfire Audit", cost: 2, type: "Attack", arch: "burn", target: "all", dmg: 5, burn: 2, text: "Deal 5 damage to ALL enemies. Apply 2 Burn to all.", rarity: "uncommon" },
  { id: "collect", name: "Collect Interest", cost: 1, type: "Attack", arch: "burn", target: "enemy", collectBurn: 1, text: "Deal damage equal to target's Burn, then halve its Burn.", rarity: "uncommon" },
  { id: "pyre", name: "Pyre Clause", cost: 2, type: "Power", arch: "burn", target: "self", burnAllEachTurn: 1, text: "Power: at turn start, apply 1 Burn to ALL enemies.", rarity: "rare" },
  { id: "emberrain", name: "Ember Rain", cost: 1, type: "Attack", arch: "burn", target: "all", burn: 3, text: "Apply 3 Burn to ALL enemies.", rarity: "common" },
  { id: "backdraft", name: "Backdraft", cost: 0, type: "Attack", arch: "burn", target: "enemy", dmg: 3, burn: 1, exhaust: true, text: "Deal 3 damage. Apply 1 Burn. Exhaust.", rarity: "common" },
  { id: "furnaceheart", name: "Furnace Heart", cost: 2, type: "Power", arch: "burn", target: "self", strength: 2, burnSelf: 2, text: "Gain 2 Strength. Take 2 damage. The court always collects.", rarity: "rare" },
  { id: "searing", name: "Searing Verdict", cost: 2, type: "Attack", arch: "burn", target: "enemy", dmg: 11, burn: 3, text: "Deal 11 damage. Apply 3 Burn.", rarity: "uncommon" },
  { id: "ashfall", name: "Ashfall", cost: 1, type: "Skill", arch: "burn", target: "self", block: 4, burnAll: 1, text: "Gain 4 Block. Apply 1 Burn to ALL enemies.", rarity: "common" },
  { id: "detonate", name: "Detonate Ledger", cost: 2, type: "Attack", arch: "burn", target: "enemy", detonateBurn: 2, exhaust: true, text: "Deal damage equal to DOUBLE target's Burn. Remove its Burn. Exhaust.", rarity: "rare" },
  { id: "smolder", name: "Smolder", cost: 0, type: "Skill", arch: "burn", target: "enemy", burn: 2, ethereal: true, text: "Apply 2 Burn. Ethereal.", rarity: "common" },
  // ---- Ash Wall archetype: block, reflect, punish attackers ----
  { id: "bulwark", name: "Bulwark Entry", cost: 2, type: "Skill", arch: "wall", target: "self", block: 11, text: "Gain 11 Block.", rarity: "common" },
  { id: "mirror", name: "Mirror Clause", cost: 1, type: "Skill", arch: "wall", target: "self", block: 4, reflect: 4, text: "Gain 4 Block. Reflect 4: attackers take 4 back.", rarity: "uncommon" },
  { id: "spikes", name: "Thorn Ledger", cost: 1, type: "Power", arch: "wall", target: "self", reflectPower: 3, text: "Power: Reflect 3 every turn.", rarity: "rare" },
  { id: "slam", name: "Shield Slam", cost: 1, type: "Attack", arch: "wall", target: "enemy", dmgFromBlock: 1, text: "Deal damage equal to your Block.", rarity: "uncommon" },
  { id: "fortify", name: "Fortify", cost: 1, type: "Skill", arch: "wall", target: "self", block: 6, retainBlock: true, text: "Gain 6 Block. Your Block is kept next turn.", rarity: "common" },
  { id: "counter", name: "Counterclaim", cost: 1, type: "Attack", arch: "wall", target: "enemy", dmg: 5, block: 5, text: "Deal 5 damage. Gain 5 Block.", rarity: "common" },
  { id: "bastion", name: "Bastion of Ash", cost: 3, type: "Skill", arch: "wall", target: "self", block: 18, reflect: 6, text: "Gain 18 Block. Reflect 6.", rarity: "rare" },
  { id: "shove", name: "Shove", cost: 0, type: "Attack", arch: "wall", target: "enemy", dmg: 3, weak: 1, text: "Deal 3 damage. Apply 1 Weak (attacks -25%).", rarity: "common" },
  { id: "parry", name: "Parry & Post", cost: 1, type: "Skill", arch: "wall", target: "self", block: 7, draw: 1, text: "Gain 7 Block. Draw 1 card.", rarity: "uncommon" },
  { id: "ironclad", name: "Ironclad Terms", cost: 2, type: "Power", arch: "wall", target: "self", blockEachTurn: 4, text: "Power: gain 4 Block at turn start.", rarity: "rare" },
  { id: "rebuke", name: "Rebuke", cost: 1, type: "Attack", arch: "wall", target: "enemy", dmg: 4, vulnerable: 2, text: "Deal 4 damage. Apply 2 Vulnerable (+50% damage taken).", rarity: "common" },
  { id: "stonewall", name: "Stonewall", cost: 1, type: "Skill", arch: "wall", target: "self", block: 8, ethereal: true, text: "Gain 8 Block. Ethereal.", rarity: "common" },
  // ---- Ink Churn archetype: draw, discard, combo off the discard pile ----
  { id: "skim", name: "Skim the Books", cost: 1, type: "Skill", arch: "churn", target: "self", draw: 2, text: "Draw 2 cards.", rarity: "common" },
  { id: "shred", name: "Shred & Redraw", cost: 1, type: "Skill", arch: "churn", target: "self", discard: 2, draw: 3, text: "Discard 2 cards. Draw 3 cards.", rarity: "uncommon" },
  { id: "flurry", name: "Paper Flurry", cost: 1, type: "Attack", arch: "churn", target: "enemy", dmg: 3, hits: 3, text: "Deal 3 damage 3 times.", rarity: "common" },
  { id: "momentum", name: "Momentum Clause", cost: 0, type: "Skill", arch: "churn", target: "self", energy: 1, exhaust: true, text: "Gain 1 Energy. Exhaust.", rarity: "uncommon" },
  { id: "inkstorm", name: "Inkstorm", cost: 2, type: "Attack", arch: "churn", target: "all", dmg: 4, hits: 2, text: "Deal 4 damage to ALL enemies twice.", rarity: "rare" },
  { id: "archive", name: "Deep Archive", cost: 2, type: "Power", arch: "churn", target: "self", drawEachTurn: 1, text: "Power: draw 1 extra card each turn.", rarity: "rare" },
  { id: "footnote", name: "Footnote Jab", cost: 0, type: "Attack", arch: "churn", target: "enemy", dmg: 4, draw: 1, exhaust: true, text: "Deal 4 damage. Draw 1 card. Exhaust.", rarity: "uncommon" },
  { id: "recycle", name: "Recycle Drafts", cost: 1, type: "Skill", arch: "churn", target: "self", draw: 1, energy: 1, text: "Draw 1 card. Gain 1 Energy.", rarity: "uncommon" },
  { id: "cascade", name: "Cascade Filing", cost: 1, type: "Skill", arch: "churn", target: "self", discard: 1, draw: 2, block: 3, text: "Discard 1 card. Draw 2. Gain 3 Block.", rarity: "common" },
  { id: "quillstorm", name: "Quillstorm", cost: 1, type: "Attack", arch: "churn", target: "enemy", dmgPerDiscard: 2, text: "Deal 2 damage per card in your discard pile (max 16).", rarity: "rare" },
  { id: "marginalia", name: "Marginalia", cost: 0, type: "Skill", arch: "churn", target: "self", draw: 1, ethereal: true, text: "Draw 1 card. Ethereal.", rarity: "common" },
  { id: "overdraft", name: "Overdraft", cost: 0, type: "Skill", arch: "churn", target: "self", energy: 2, burnSelf: 3, exhaust: true, text: "Gain 2 Energy. Take 3 damage. Exhaust.", rarity: "rare" },
  // ---- neutral court tools ----
  { id: "bribe", name: "Bribe the Bailiff", cost: 1, type: "Skill", arch: "neutral", target: "enemy", weak: 2, gold: 12, text: "Apply 2 Weak. Gain 12 gold.", rarity: "uncommon" },
  { id: "tonic", name: "Court Tonic", cost: 1, type: "Skill", arch: "neutral", target: "self", heal: 6, exhaust: true, text: "Heal 6 HP. Exhaust.", rarity: "common" },
  { id: "gavel", name: "Gavel Blow", cost: 2, type: "Attack", arch: "neutral", target: "enemy", dmg: 14, text: "Deal 14 damage.", rarity: "common" },
  { id: "adjourn", name: "Adjourn", cost: 1, type: "Skill", arch: "neutral", target: "all", weak: 1, block: 5, text: "Apply 1 Weak to ALL enemies. Gain 5 Block.", rarity: "uncommon" },
  { id: "verdict", name: "Final Verdict", cost: 3, type: "Attack", arch: "neutral", target: "enemy", dmg: 24, exhaust: true, text: "Deal 24 damage. Exhaust.", rarity: "rare" },
  { id: "writ", name: "Writ of Embers", cost: 1, type: "Attack", arch: "neutral", target: "enemy", dmg: 7, vulnerable: 1, text: "Deal 7 damage. Apply 1 Vulnerable.", rarity: "common" },
];

export function cardById(id) {
  return CARD_POOL.find((c) => c.id === id);
}

export function starterDeckIds() {
  return ["strike", "strike", "strike", "strike", "guard", "guard", "guard", "kindle", "kindle", "riffle"];
}

export function rewardableCards() {
  return CARD_POOL.filter((c) => c.rarity !== "starter");
}
