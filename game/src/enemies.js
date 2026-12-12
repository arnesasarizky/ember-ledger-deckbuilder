// enemies.js — the Ash Court's debtors and bailiffs: 12 foes across 3 acts,
// each with a readable intent pattern (see intents.js) and its own silhouette.
export const ENEMIES = [
  { id: "imp", name: "Cinder Imp", hp: 22, act: 1, hue: "#ff7a2f", shape: "imp", pattern: ["attack7", "burnYou", "attack5x2"] },
  { id: "clerk", name: "Ledger Clerk", hp: 28, act: 1, hue: "#e8c96a", shape: "clerk", pattern: ["attack6", "buff", "attack9"] },
  { id: "hound", name: "Ash Hound", hp: 26, act: 1, hue: "#c94f4f", shape: "hound", pattern: ["attack8", "attack4x2", "attack8"] },
  { id: "acolyte", name: "Soot Acolyte", hp: 24, act: 1, hue: "#b78cff", shape: "acolyte", pattern: ["debuff", "attack6", "blockSelf"] },
  { id: "bailiff", name: "Iron Bailiff", hp: 52, act: 1, elite: true, hue: "#4fc3d9", shape: "bailiff", pattern: ["attack11", "blockSelf", "attack6x2", "buff"] },
  { id: "wraith", name: "Ink Wraith", hp: 38, act: 2, hue: "#7a5cff", shape: "wraith", pattern: ["attack9", "debuff", "attack5x3"] },
  { id: "golem", name: "Furnace Golem", hp: 58, act: 2, hue: "#ff9a3d", shape: "golem", pattern: ["attack13", "blockSelf", "attack13"] },
  { id: "duelist", name: "Quill Duelist", hp: 44, act: 2, hue: "#5cd98a", shape: "duelist", pattern: ["attack6x2", "attack10", "buff"] },
  { id: "magistrate", name: "The Magistrate", hp: 84, act: 2, elite: true, hue: "#e8c96a", shape: "magistrate", pattern: ["attack12", "debuff", "attack7x2", "blockSelf"] },
  { id: "phoenix", name: "Debt Phoenix", hp: 66, act: 3, hue: "#ff5a3d", shape: "phoenix", pattern: ["attack11", "burnYou", "attack6x3"] },
  { id: "sentinel", name: "Vault Sentinel", hp: 78, act: 3, hue: "#4fc3d9", shape: "sentinel", pattern: ["blockSelf", "attack15", "attack8x2"] },
  { id: "ashking", name: "THE ASH KING", hp: 150, act: 3, boss: true, hue: "#ffb02f", shape: "king", pattern: ["attack14", "burnYou", "attack8x2", "buff", "attack18", "debuff"] },
];

export function enemyById(id) {
  return ENEMIES.find((e) => e.id === id);
}

// Pick an encounter for a room: boss rooms get the Ash King (act 3) or an
// act-scaled elite; elites draw from the elite pool; fights pair up later acts.
export function encounterForRoom(rng, act, roomType, floor) {
  const pool = ENEMIES.filter((e) => e.act === act && !e.elite && !e.boss);
  const elites = ENEMIES.filter((e) => e.elite && e.act <= act);
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  if (roomType === "boss") {
    if (act === 3) return ["ashking"];
    const boss = pick(elites.length ? elites : pool);
    return [boss.id, pick(pool).id];
  }
  if (roomType === "elite") return [pick(elites.length ? elites : pool).id];
  const count = act === 1 && floor < 3 ? 1 : rng() < 0.72 ? 2 : 1;
  const ids = [];
  for (let i = 0; i < count; i++) ids.push(pick(pool).id);
  return ids;
}

export function scaleEnemyHp(base, act, floor) {
  return Math.round(base * (1 + (act - 1) * 0.16 + floor * 0.012));
}
