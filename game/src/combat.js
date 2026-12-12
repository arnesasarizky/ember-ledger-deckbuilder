// combat.js — turn engine: draw, play, burn ticks, reflect, enemy turns.
// Mutates the run state and returns floating-text events for the renderer.
import { cardById } from "./cards.js";
import { enemyById, scaleEnemyHp } from "./enemies.js";
import { intentForPatternStep } from "./intents.js";

export function shuffleInPlace(rng, arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function startCombat(state, enemyIds, roomType) {
  const c = {
    roomType,
    turn: 0,
    energy: 3,
    maxEnergy: 3,
    drawPile: shuffleInPlace(state.rng, [...state.deck]),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    block: 0,
    reflect: 0,
    strength: 0,
    weak: 0,
    retainBlock: false,
    powers: { burnAllEachTurn: 0, reflectPower: 0, blockEachTurn: 0, drawEachTurn: 0 },
    firstAttackUsed: false,
    enemies: enemyIds.map((id, i) => {
      const def = enemyById(id);
      const hp = scaleEnemyHp(def.hp, state.act, state.floor);
      return {
        uid: i, defId: id, name: def.name, hue: def.hue, shape: def.shape,
        hp, maxHp: hp, block: 0, burn: 0, weak: 0, vulnerable: 0,
        strength: 0, pattern: def.pattern, step: 0, intent: null, boss: !!def.boss, elite: !!def.elite,
      };
    }),
    log: [],
    over: false,
    won: false,
  };
  state.combat = c;
  if (state.relics.includes("embercharm")) for (const e of c.enemies) e.burn += 2;
  if (state.relics.includes("ironseal")) c.block += 6;
  for (const e of c.enemies) rollEnemyIntent(e);
  beginPlayerTurn(state, true);
  return c;
}

export function rollEnemyIntent(enemy) {
  enemy.intent = intentForPatternStep(enemy.pattern, enemy.step, enemy.strength);
  if (enemy.weak > 0 && enemy.intent.kind === "attack") {
    enemy.intent = { ...enemy.intent, dmg: Math.max(1, Math.floor(enemy.intent.dmg * 0.75)) };
  }
}

export function drawCards(state, count) {
  const c = state.combat;
  for (let i = 0; i < count; i++) {
    if (!c.drawPile.length) {
      if (!c.discardPile.length) return;
      c.drawPile = shuffleInPlace(state.rng, c.discardPile);
      c.discardPile = [];
      c.log.push("Discard reshuffled into deck.");
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

export function beginPlayerTurn(state, firstTurn) {
  const c = state.combat;
  c.turn += 1;
  c.energy = c.maxEnergy;
  if (firstTurn && state.relics.includes("warhorn")) c.energy += 1;
  if (state.relics.includes("hourglass") && c.turn % 3 === 0) c.energy += 1;
  if (!c.retainBlock) c.block = firstTurn ? c.block : 0;
  c.retainBlock = false;
  c.reflect = c.powers.reflectPower + (state.relics.includes("mirrorcoin") ? 2 : 0);
  c.block += c.powers.blockEachTurn;
  if (c.powers.burnAllEachTurn) for (const e of c.enemies) if (e.hp > 0) e.burn += c.powers.burnAllEachTurn;
  c.firstAttackUsed = false;
  const drawCount = (firstTurn ? (state.relics.includes("inkwell") ? 6 : 5) : 5) + c.powers.drawEachTurn;
  drawCards(state, drawCount);
  if (c.weak > 0) c.weak -= 1;
}

function damageEnemy(state, enemy, raw, events, label) {
  if (enemy.hp <= 0) return;
  let dmg = raw;
  if (enemy.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  events.push({ target: "enemy", uid: enemy.uid, text: blocked && !dealt ? "BLOCKED" : `-${dealt}`, kind: label || "dmg" });
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    events.push({ target: "enemy", uid: enemy.uid, text: "DEBT PAID", kind: "kill" });
    state.stats.kills += 1;
  }
}

function damagePlayer(state, raw, events) {
  const c = state.combat;
  const blocked = Math.min(c.block, raw);
  c.block -= blocked;
  const dealt = raw - blocked;
  state.hp -= dealt;
  events.push({ target: "player", text: dealt ? `-${dealt}` : "BLOCKED", kind: dealt ? "hurt" : "block" });
  if (state.hp <= 0 && state.relics.includes("phoenixfeather") && !state.featherUsed) {
    state.featherUsed = true;
    state.hp = 15;
    events.push({ target: "player", text: "PHOENIX!", kind: "heal" });
    c.log.push("The Phoenix Feather burns: you refuse to fall.");
  }
}

// Play hand[index] at enemies[targetUid] (or self/all). Returns float events,
// or null if the play is illegal (not enough energy / dead target).
export function playCard(state, handIndex, targetUid) {
  const c = state.combat;
  const cardId = c.hand[handIndex];
  const card = cardById(cardId);
  if (!card || c.over || card.cost > c.energy) return null;
  const targets = card.target === "all"
    ? c.enemies.filter((e) => e.hp > 0)
    : card.target === "enemy"
      ? c.enemies.filter((e) => e.uid === targetUid && e.hp > 0)
      : [];
  if (card.target === "enemy" && !targets.length) return null;
  c.energy -= card.cost;
  c.hand.splice(handIndex, 1);
  const events = [];
  const quillBonus = card.type === "Attack" && !c.firstAttackUsed && state.relics.includes("quill") ? 3 : 0;
  if (card.type === "Attack") c.firstAttackUsed = true;

  for (const enemy of targets) {
    if (card.collectBurn) {
      damageEnemy(state, enemy, enemy.burn + c.strength, events, "burn");
      enemy.burn = Math.floor(enemy.burn / 2);
    } else if (card.detonateBurn) {
      damageEnemy(state, enemy, enemy.burn * 2 + c.strength, events, "burn");
      enemy.burn = 0;
    } else if (card.dmgFromBlock) {
      damageEnemy(state, enemy, c.block + c.strength, events);
    } else if (card.dmgPerDiscard) {
      damageEnemy(state, enemy, Math.min(16, c.discardPile.length * card.dmgPerDiscard) + c.strength, events);
    } else if (card.dmg) {
      const hits = card.hits || 1;
      for (let h = 0; h < hits; h++) {
        let dmg = card.dmg + c.strength + (h === 0 ? quillBonus : 0);
        if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
        damageEnemy(state, enemy, dmg, events);
      }
    }
    if (card.burn) { enemy.burn += card.burn; events.push({ target: "enemy", uid: enemy.uid, text: `BURN ${enemy.burn}`, kind: "burn" }); }
    if (card.weak && card.target !== "all") enemy.weak += card.weak;
    if (card.vulnerable) enemy.vulnerable += card.vulnerable;
  }
  if (card.target === "all" && card.weak) for (const e of targets) e.weak += card.weak;
  if (card.burnAll) for (const e of c.enemies) if (e.hp > 0) e.burn += card.burnAll;
  if (card.block) { c.block += card.block; events.push({ target: "player", text: `+${card.block} BLOCK`, kind: "block" }); }
  if (card.reflect) c.reflect += card.reflect;
  if (card.retainBlock) c.retainBlock = true;
  if (card.strength) c.strength += card.strength;
  if (card.energy) c.energy += card.energy;
  if (card.heal) { state.hp = Math.min(state.maxHp, state.hp + card.heal); events.push({ target: "player", text: `+${card.heal} HP`, kind: "heal" }); }
  if (card.gold) { state.gold += card.gold; events.push({ target: "player", text: `+${card.gold} GOLD`, kind: "gold" }); }
  if (card.burnSelf) damagePlayer(state, card.burnSelf, events);
  if (card.burnAllEachTurn) c.powers.burnAllEachTurn += card.burnAllEachTurn;
  if (card.reflectPower) { c.powers.reflectPower += card.reflectPower; c.reflect += card.reflectPower; }
  if (card.blockEachTurn) c.powers.blockEachTurn += card.blockEachTurn;
  if (card.drawEachTurn) c.powers.drawEachTurn += card.drawEachTurn;
  if (card.discard) {
    for (let i = 0; i < card.discard && c.hand.length; i++) {
      const idx = Math.floor(state.rng() * c.hand.length);
      c.discardPile.push(c.hand.splice(idx, 1)[0]);
    }
  }
  if (card.draw) drawCards(state, card.draw);

  if (card.exhaust || card.type === "Power") c.exhaustPile.push(cardId);
  else c.discardPile.push(cardId);
  c.log.push(`Played ${card.name}.`);
  state.stats.cardsPlayed += 1;
  checkCombatEnd(state);
  return events;
}

export function usePotion(state, potionId, targetUid) {
  const c = state.combat;
  const events = [];
  if (potionId === "firepot") {
    const enemy = c.enemies.find((e) => e.uid === targetUid && e.hp > 0) || c.enemies.find((e) => e.hp > 0);
    if (enemy) damageEnemy(state, enemy, 12, events, "burn");
  } else if (potionId === "blockpot") { c.block += 12; events.push({ target: "player", text: "+12 BLOCK", kind: "block" }); }
  else if (potionId === "energypot") { c.energy += 2; events.push({ target: "player", text: "+2 ENERGY", kind: "gold" }); }
  else if (potionId === "healpot") { state.hp = Math.min(state.maxHp, state.hp + 15); events.push({ target: "player", text: "+15 HP", kind: "heal" }); }
  checkCombatEnd(state);
  return events;
}

// End turn: ethereal cards burn away, hand discards, enemies act on their
// shown intents (burn ticks first), then a fresh hand is drawn.
export function endTurn(state) {
  const c = state.combat;
  if (c.over) return [];
  const events = [];
  for (const cardId of c.hand) {
    if (cardById(cardId).ethereal) c.exhaustPile.push(cardId);
    else c.discardPile.push(cardId);
  }
  c.hand = [];
  const coalBonus = state.relics.includes("coalsack") ? 1 : 0;
  for (const enemy of c.enemies) {
    if (enemy.hp <= 0) continue;
    if (enemy.burn > 0) {
      damageEnemy(state, enemy, enemy.burn + coalBonus, events, "burn");
      enemy.burn = Math.max(0, enemy.burn - 1);
      if (enemy.hp <= 0) continue;
    }
    const intent = enemy.intent;
    enemy.block = 0;
    if (intent.kind === "attack") {
      for (let h = 0; h < intent.hits; h++) {
        damagePlayer(state, intent.dmg, events);
        if (c.reflect > 0) damageEnemy(state, enemy, c.reflect, events, "reflect");
        if (state.hp <= 0 || enemy.hp <= 0) break;
      }
    } else if (intent.kind === "block") enemy.block += intent.amount;
    else if (intent.kind === "buff") enemy.strength += intent.amount;
    else if (intent.kind === "debuff") c.weak += intent.amount;
    else if (intent.kind === "burn") damagePlayer(state, intent.amount * 2, events);
    if (enemy.weak > 0) enemy.weak -= 1;
    if (enemy.vulnerable > 0) enemy.vulnerable -= 1;
    enemy.step += 1;
    rollEnemyIntent(enemy);
    if (state.hp <= 0) break;
  }
  checkCombatEnd(state);
  if (!c.over && state.hp > 0) beginPlayerTurn(state, false);
  return events;
}

export function checkCombatEnd(state) {
  const c = state.combat;
  if (!c || c.over) return;
  if (state.hp <= 0) { c.over = true; c.won = false; return; }
  if (c.enemies.every((e) => e.hp <= 0)) { c.over = true; c.won = true; }
}
