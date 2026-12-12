// intents.js — enemy intentions, always shown with exact numbers before
// they land, so every turn is a planning puzzle: block, burn, or race?
export const INTENT_DEFS = {
  attack5x2: { kind: "attack", dmg: 5, hits: 2 },
  attack4x2: { kind: "attack", dmg: 4, hits: 2 },
  attack6x2: { kind: "attack", dmg: 6, hits: 2 },
  attack7x2: { kind: "attack", dmg: 7, hits: 2 },
  attack8x2: { kind: "attack", dmg: 8, hits: 2 },
  attack5x3: { kind: "attack", dmg: 5, hits: 3 },
  attack6x3: { kind: "attack", dmg: 6, hits: 3 },
  burnYou: { kind: "burn", amount: 2 },
  buff: { kind: "buff", amount: 2 },
  debuff: { kind: "debuff", amount: 1 },
  blockSelf: { kind: "block", amount: 10 },
};

export function intentForPatternStep(pattern, step, strength) {
  const key = pattern[step % pattern.length];
  if (key.startsWith("attack") && !INTENT_DEFS[key]) {
    const dmg = parseInt(key.slice(6), 10);
    return { kind: "attack", dmg: dmg + strength, hits: 1, key };
  }
  const def = INTENT_DEFS[key] || { kind: "attack", dmg: 6, hits: 1 };
  const intent = { ...def, key };
  if (intent.kind === "attack") intent.dmg += strength;
  return intent;
}

// The big readable badge above each enemy: icon + exact number.
export function intentBadge(intent) {
  if (!intent) return { icon: "?", label: "" };
  if (intent.kind === "attack") {
    return { icon: "⚔", label: intent.hits > 1 ? `${intent.dmg}×${intent.hits}` : `${intent.dmg}`, sub: "ATTACK" };
  }
  if (intent.kind === "block") return { icon: "⬢", label: `${intent.amount}`, sub: "BLOCK" };
  if (intent.kind === "buff") return { icon: "↑", label: `+${intent.amount}`, sub: "STRENGTH" };
  if (intent.kind === "debuff") return { icon: "↓", label: `${intent.amount}`, sub: "WEAKENS YOU" };
  if (intent.kind === "burn") return { icon: "♨", label: `${intent.amount}`, sub: "BURNS YOU" };
  return { icon: "?", label: "", sub: "" };
}

export function totalIncomingDamage(enemies) {
  let total = 0;
  for (const e of enemies) {
    if (e.hp > 0 && e.intent && e.intent.kind === "attack") total += e.intent.dmg * e.intent.hits;
  }
  return total;
}
