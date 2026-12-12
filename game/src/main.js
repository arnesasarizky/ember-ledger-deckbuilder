// main.js — run state machine and input: title → map → rooms → summary.
// Keyboard: 1-9 select a card, Space/E ends turn. Mouse: click card, click target.
import { starterDeckIds, cardById } from "./cards.js";
import { encounterForRoom } from "./enemies.js";
import { generateActMap, nodeById, hashSeed, makeRng, dailySeedText } from "./map-gen.js";
import { startCombat, playCard, endTurn, usePotion } from "./combat.js";
import { rollCardRewards, rollGold, rollRelic, shopStock, rollEvent } from "./rewards.js";
import { renderTitle, renderMap, renderCombat, renderReward, renderShop, renderRest, renderEvent, renderSummary } from "./render.js";

const app = document.getElementById("app");
const params = new URLSearchParams(location.search);

let state = null;
let ui = { screen: "title", selectedCard: null, floats: [] };

function newRun(seedText) {
  const rng = makeRng(hashSeed(seedText));
  state = {
    seedText, dailySeed: dailySeedText(new Date()), rng,
    hp: 72, maxHp: 72, gold: 99, act: 1, floor: 0,
    deck: starterDeckIds(), relics: [], potions: ["firepot"],
    maps: [generateActMap(rng, 1), generateActMap(rng, 2), generateActMap(rng, 3)],
    nodeId: 0, visited: new Set(), combat: null, featherUsed: false,
    stats: { fightsWon: 0, kills: 0, cardsPlayed: 0 },
  };
  state.nodeId = state.maps[0].startId;
  ui = { screen: "map", selectedCard: null, floats: [] };
}

function draw() {
  if (!state) {
    state = { dailySeed: dailySeedText(new Date()) };
    app.innerHTML = renderTitle(state);
    state = null;
    bindTitle();
    return;
  }
  if (ui.screen === "map") app.innerHTML = renderMap(state);
  else if (ui.screen === "combat") app.innerHTML = renderCombat(state, ui);
  else if (ui.screen === "reward") app.innerHTML = renderReward(state, ui);
  else if (ui.screen === "shop") app.innerHTML = renderShop(state, ui);
  else if (ui.screen === "rest") app.innerHTML = renderRest(state);
  else if (ui.screen === "event") app.innerHTML = renderEvent(state, ui);
  else if (ui.screen === "summary") app.innerHTML = renderSummary(state, ui.won);
  bindCommon();
}

function bindTitle() {
  document.getElementById("start-run").onclick = () => {
    newRun("EMBER-" + Math.floor(Math.random() * 900000 + 100000));
    draw();
  };
  document.getElementById("start-daily").onclick = () => {
    newRun(dailySeedText(new Date()));
    draw();
  };
}

function bindCommon() {
  app.querySelectorAll("[data-potion]").forEach((el) => {
    el.onclick = () => {
      if (ui.screen !== "combat" || state.combat.over) return;
      const idx = Number(el.dataset.potion);
      const potionId = state.potions.splice(idx, 1)[0];
      const target = state.combat.enemies.find((e) => e.hp > 0);
      ui.floats = usePotion(state, potionId, target ? target.uid : 0);
      afterCombatAction();
    };
  });
  if (ui.screen === "map") {
    app.querySelectorAll("[data-node]:not([disabled])").forEach((el) => {
      el.onclick = () => enterNode(Number(el.dataset.node));
    });
  }
  if (ui.screen === "combat") bindCombat();
  if (ui.screen === "reward") {
    app.querySelectorAll("[data-reward]").forEach((el) => {
      el.onclick = () => {
        state.deck.push(ui.rewardCards[Number(el.dataset.reward)].id);
        advanceAfterRoom();
      };
    });
    document.getElementById("skip-reward").onclick = advanceAfterRoom;
  }
  if (ui.screen === "shop") bindShop();
  if (ui.screen === "rest") {
    document.getElementById("rest-heal").onclick = () => {
      state.hp = Math.min(state.maxHp, state.hp + Math.round(state.maxHp * 0.3));
      advanceAfterRoom();
    };
    document.getElementById("rest-forge").onclick = () => {
      gainRelic(rollRelic(state.rng, state.relics));
      advanceAfterRoom();
    };
  }
  if (ui.screen === "event") {
    app.querySelectorAll("[data-event]").forEach((el) => {
      el.onclick = () => resolveEvent(ui.event.choices[Number(el.dataset.event)].effect);
    });
    const cont = document.getElementById("event-continue");
    if (cont) cont.onclick = advanceAfterRoom;
  }
  if (ui.screen === "summary") {
    document.getElementById("restart-run").onclick = () => { state = null; ui.screen = "title"; draw(); };
  }
}

function gainRelic(relic) {
  if (!relic) { state.gold += 40; return; }
  state.relics.push(relic.id);
  if (relic.id === "ledgerstone") { state.maxHp += 10; state.hp += 10; }
}

function enterNode(nodeId) {
  const map = state.maps[state.act - 1];
  const node = nodeById(map, nodeId);
  state.nodeId = nodeId;
  state.visited.add(`${state.act}:${nodeId}`);
  state.floor += 1;
  ui.floats = [];
  ui.selectedCard = null;
  if (node.type === "fight" || node.type === "elite" || node.type === "boss") {
    ui.roomType = node.type;
    startCombat(state, encounterForRoom(state.rng, state.act, node.type, state.floor), node.type);
    ui.screen = "combat";
  } else if (node.type === "shop") {
    ui.shopItems = shopStock(state.rng);
    ui.removing = false;
    ui.screen = "shop";
  } else if (node.type === "rest") {
    ui.screen = "rest";
  } else {
    ui.event = rollEvent(state.rng);
    ui.eventResult = null;
    ui.screen = "event";
  }
  draw();
}

function advanceAfterRoom() {
  const map = state.maps[state.act - 1];
  if (state.nodeId === map.bossId) {
    if (state.act >= 3) { ui.screen = "summary"; ui.won = true; draw(); return; }
    state.act += 1;
    state.nodeId = state.maps[state.act - 1].startId;
    state.hp = Math.min(state.maxHp, state.hp + 18);
  }
  ui.screen = "map";
  ui.floats = [];
  draw();
}

function bindCombat() {
  app.querySelectorAll(".hand .card").forEach((el) => {
    el.onclick = () => selectOrPlay(Number(el.dataset.cardIdx));
    el.ondblclick = () => {
      const card = cardById(state.combat.hand[Number(el.dataset.cardIdx)]);
      const target = state.combat.enemies.find((e) => e.hp > 0);
      tryPlay(Number(el.dataset.cardIdx), card.target === "enemy" && target ? target.uid : 0);
    };
  });
  app.querySelectorAll("[data-enemy]").forEach((el) => {
    el.onclick = () => {
      if (ui.selectedCard != null) tryPlay(ui.selectedCard, Number(el.dataset.enemy));
    };
  });
  document.getElementById("end-turn").onclick = doEndTurn;
}

function selectOrPlay(index) {
  const card = cardById(state.combat.hand[index]);
  if (!card || card.cost > state.combat.energy) return;
  if (card.target !== "enemy") { tryPlay(index, 0); return; }
  const alive = state.combat.enemies.filter((e) => e.hp > 0);
  if (alive.length === 1) { tryPlay(index, alive[0].uid); return; }
  ui.selectedCard = ui.selectedCard === index ? null : index;
  ui.floats = [];
  draw();
}

function tryPlay(index, targetUid) {
  const events = playCard(state, index, targetUid);
  if (!events) return;
  ui.floats = events;
  ui.selectedCard = null;
  afterCombatAction();
}

function doEndTurn() {
  if (ui.screen !== "combat" || state.combat.over) return;
  ui.floats = endTurn(state);
  ui.selectedCard = null;
  afterCombatAction();
}

function afterCombatAction() {
  const c = state.combat;
  if (c.over && !c.won) {
    ui.screen = "summary"; ui.won = false; draw(); return;
  }
  if (c.over && c.won) {
    state.stats.fightsWon += 1;
    if (state.relics.includes("ashcloak")) state.hp = Math.min(state.maxHp, state.hp + 4);
    ui.rewardGold = rollGold(state.rng, ui.roomType, state.relics.includes("goldtooth"));
    state.gold += ui.rewardGold;
    ui.rewardCards = rollCardRewards(state.rng, state.deck);
    ui.rewardRelic = null;
    if (ui.roomType === "elite" || ui.roomType === "boss") {
      const relic = rollRelic(state.rng, state.relics);
      if (relic) { gainRelic(relic); ui.rewardRelic = relic.id; }
    }
    if (state.rng() < 0.35 && state.potions.length < 3) {
      state.potions.push(["firepot", "blockpot", "energypot", "healpot"][Math.floor(state.rng() * 4)]);
    }
    ui.screen = "reward";
    ui.floats = [];
  }
  draw();
}

function bindShop() {
  app.querySelectorAll("[data-shop]").forEach((el) => {
    el.onclick = () => {
      const item = ui.shopItems[Number(el.dataset.shop)];
      if (!item || item.sold || state.gold < item.price) return;
      if (item.kind === "remove") { ui.removing = true; ui.removeItem = item; draw(); return; }
      state.gold -= item.price;
      item.sold = true;
      if (item.kind === "card") state.deck.push(item.cardId);
      if (item.kind === "potion" && state.potions.length < 3) state.potions.push(item.potionId);
      if (item.kind === "heal") state.hp = Math.min(state.maxHp, state.hp + 20);
      draw();
    };
  });
  app.querySelectorAll("[data-remove]").forEach((el) => {
    el.onclick = () => {
      state.deck.splice(Number(el.dataset.remove), 1);
      state.gold -= ui.removeItem.price;
      ui.removeItem.sold = true;
      ui.removing = false;
      draw();
    };
  });
  document.getElementById("leave-shop").onclick = advanceAfterRoom;
}

function resolveEvent(effect) {
  if (ui.eventResult) return;
  const rng = state.rng;
  if (effect === "fountainDrink") {
    state.hp = Math.min(state.maxHp, state.hp + 12);
    const card = rollCardRewards(rng, state.deck)[0];
    state.deck.push(card.id);
    ui.eventResult = `Healed 12 HP. The ink adds ${card.name} to your deck.`;
  } else if (effect === "fountainBottle") {
    if (state.potions.length < 3) state.potions.push("healpot");
    ui.eventResult = "You bottle a Mending Draught.";
  } else if (effect === "gamble") {
    if (state.gold < 40) ui.eventResult = "You cannot cover the wager. The gambler shrugs.";
    else if (rng() < 0.5) { state.gold += 50; ui.eventResult = "Ember dice! You win 90 gold (net +50)."; }
    else { state.gold -= 40; ui.eventResult = "Ash. You lose 40 gold."; }
  } else if (effect === "shrineRelic") {
    if (state.gold < 30) ui.eventResult = "The shrine wants 30 gold you do not have.";
    else {
      state.gold -= 30;
      const relic = rollRelic(rng, state.relics);
      gainRelic(relic);
      ui.eventResult = relic ? `The quill grants ${relic.name}: ${relic.text}` : "The shrine returns 40 gold.";
    }
  } else if (effect === "shrinePray") {
    state.hp = Math.min(state.maxHp, state.hp + 8);
    ui.eventResult = "A quiet page turns. Heal 8 HP.";
  } else if (effect === "mirrorCopy") {
    const copy = state.deck[Math.floor(rng() * state.deck.length)];
    state.deck.push(copy);
    state.hp = Math.max(1, state.hp - 6);
    ui.eventResult = `Copied ${cardById(copy).name}. Lose 6 HP.`;
  } else if (effect === "mirrorShatter") {
    state.gold += 35;
    ui.eventResult = "Shards of gilded glass: +35 gold.";
  } else {
    ui.eventResult = "You walk on, ledger unchanged.";
  }
  draw();
}

document.addEventListener("keydown", (ev) => {
  if (!state || ui.screen !== "combat") return;
  if (ev.key === " " || ev.key === "e" || ev.key === "E") { ev.preventDefault(); doEndTurn(); }
  const n = parseInt(ev.key, 10);
  if (n >= 1 && n <= state.combat.hand.length) selectOrPlay(n - 1);
  if (ev.key === "Escape") { ui.selectedCard = null; draw(); }
});

// Screenshot staging: ?scene=combat|map|reward|boss builds a real mid-run
// state through the same code paths a player reaches, for the cover shots.
function stageScene(scene) {
  newRun("EMBER-20261212");
  state.gold = 164;
  state.relics = ["embercharm", "ironseal", "quill"];
  state.deck.push("wildfire", "mirror", "shred", "searing", "parry", "flurry");
  if (scene === "map") {
    state.floor = 3;
    const map = state.maps[0];
    const row1 = map.nodes.find((n) => n.row === 1);
    state.nodeId = row1.id;
    state.visited.add(`1:${map.nodes.find((n) => n.row === 0).id}`);
    state.visited.add(`1:${row1.id}`);
    ui.screen = "map";
  } else if (scene === "reward") {
    state.floor = 4;
    ui.roomType = "elite";
    ui.rewardGold = 63;
    ui.rewardCards = [cardById("detonate"), cardById("bastion"), cardById("inkstorm")];
    ui.rewardRelic = "coalsack";
    ui.screen = "reward";
  } else if (scene === "boss") {
    state.act = 3; state.floor = 19; state.hp = 54;
    state.relics.push("phoenixfeather", "mirrorcoin");
    ui.roomType = "boss";
    startCombat(state, ["ashking"], "boss");
    const boss = state.combat.enemies[0];
    boss.hp = 96; boss.burn = 7; boss.vulnerable = 2; boss.step = 4;
    boss.intent = { kind: "attack", dmg: 18, hits: 1, key: "attack18" };
    state.combat.turn = 5;
    state.combat.hand = ["detonate", "bastion", "footnote", "wildfire", "parry"];
    state.combat.block = 9; state.combat.reflect = 6;
    ui.floats = [{ target: "enemy", uid: 0, text: "-24", kind: "burn" }];
    ui.screen = "combat";
  } else {
    state.floor = 5; state.hp = 63;
    ui.roomType = "fight";
    startCombat(state, ["imp", "bailiff"], "fight");
    const [imp, bailiff] = state.combat.enemies;
    imp.hp = 13; imp.burn = 5; imp.intent = { kind: "attack", dmg: 5, hits: 2, key: "attack5x2" };
    bailiff.hp = 41; bailiff.burn = 3; bailiff.block = 6;
    bailiff.intent = { kind: "attack", dmg: 11, hits: 1, key: "attack11" };
    state.combat.turn = 3;
    state.combat.hand = ["collect", "mirror", "flurry", "kindle", "shred"];
    state.combat.block = 5; state.combat.reflect = 4;
    state.combat.discardPile = ["strike", "guard", "riffle", "cinder"];
    ui.floats = [
      { target: "enemy", uid: 0, text: "-9", kind: "dmg" },
      { target: "enemy", uid: 1, text: "BURN 3", kind: "burn" },
    ];
    ui.selectedCard = 0;
    ui.screen = "combat";
  }
  draw();
}

const scene = params.get("scene");
if (scene) stageScene(scene);
else draw();
