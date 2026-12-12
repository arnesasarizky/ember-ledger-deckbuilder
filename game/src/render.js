// render.js — every screen of the Ash Court, drawn as DOM + inline SVG:
// title, branching map, combat (big cards, big intent badges), rewards,
// shop, rest, events and the run summary. No images, no network.
import { cardById, ARCHETYPES } from "./cards.js";
import { ROOM_META, nodeById } from "./map-gen.js";
import { intentBadge, totalIncomingDamage } from "./intents.js";
import { relicById, potionById } from "./relics.js";
import { renderHud } from "./hud.js";

export function esc(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;");
}

// A courtier silhouette per enemy shape, drawn from paths in its hue.
export function enemyArtSvg(enemy, size) {
  const h = enemy.hue;
  const dark = "#1a0f14";
  const shapes = {
    imp: `<path d="M50 18 L38 4 L44 22 L56 22 L62 4 Z" fill="${h}"/><circle cx="50" cy="38" r="17" fill="${h}"/><path d="M34 88 L40 56 L60 56 L66 88 Z" fill="${h}" opacity=".85"/>`,
    clerk: `<rect x="34" y="10" width="32" height="14" rx="3" fill="${h}"/><circle cx="50" cy="38" r="15" fill="${h}"/><path d="M32 90 L38 54 L62 54 L68 90 Z" fill="${h}" opacity=".85"/><rect x="42" y="62" width="16" height="20" fill="#fff3d6"/>`,
    hound: `<path d="M18 62 L34 40 L58 36 L80 48 L84 62 L66 66 L62 88 L54 88 L50 68 L36 68 L30 88 L22 88 Z" fill="${h}"/><path d="M76 44 L92 34 L86 52 Z" fill="${h}"/>`,
    acolyte: `<path d="M50 6 L70 44 L64 90 L36 90 L30 44 Z" fill="${h}" opacity=".9"/><circle cx="50" cy="40" r="11" fill="${dark}"/>`,
    bailiff: `<rect x="32" y="8" width="36" height="18" rx="4" fill="${h}"/><circle cx="50" cy="40" r="15" fill="${h}"/><path d="M26 92 L34 56 L66 56 L74 92 Z" fill="${h}" opacity=".9"/><rect x="66" y="44" width="7" height="42" fill="#d9e6ea"/>`,
    wraith: `<path d="M50 8 C70 8 76 30 72 52 L66 90 L56 76 L50 90 L43 76 L34 90 L28 52 C24 30 30 8 50 8Z" fill="${h}" opacity=".88"/><circle cx="42" cy="38" r="4" fill="#fff"/><circle cx="58" cy="38" r="4" fill="#fff"/>`,
    golem: `<rect x="30" y="22" width="40" height="34" rx="8" fill="${h}"/><rect x="20" y="52" width="60" height="38" rx="8" fill="${h}" opacity=".85"/><circle cx="50" cy="70" r="9" fill="#ffe9a8"/>`,
    duelist: `<circle cx="50" cy="26" r="13" fill="${h}"/><path d="M38 90 L44 42 L56 42 L62 90 Z" fill="${h}" opacity=".9"/><path d="M58 48 L90 24 L92 30 L62 56 Z" fill="#e8f6ee"/>`,
    magistrate: `<path d="M34 16 L66 16 L60 34 L40 34 Z" fill="${h}"/><circle cx="50" cy="46" r="14" fill="${h}"/><path d="M28 92 L38 60 L62 60 L72 92 Z" fill="${h}" opacity=".9"/>`,
    phoenix: `<path d="M50 30 C30 8 10 14 6 34 C20 34 30 44 38 56 L34 90 L46 66 L54 66 L66 90 L62 56 C70 44 80 34 94 34 C90 14 70 8 50 30Z" fill="${h}"/><circle cx="50" cy="42" r="9" fill="#ffe9a8"/>`,
    sentinel: `<rect x="34" y="6" width="32" height="26" rx="6" fill="${h}"/><path d="M24 92 L32 36 L68 36 L76 92 Z" fill="${h}" opacity=".88"/><circle cx="50" cy="58" r="8" fill="#dff6ff"/>`,
    king: `<path d="M28 30 L34 8 L44 24 L50 4 L56 24 L66 8 L72 30 Z" fill="#ffd76a"/><circle cx="50" cy="44" r="16" fill="${h}"/><path d="M22 94 L34 60 L66 60 L78 94 Z" fill="${h}" opacity=".92"/><circle cx="50" cy="74" r="7" fill="#fff3d6"/>`,
  };
  const body = shapes[enemy.shape] || shapes.imp;
  return `<svg class="enemy-art" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">${body}<circle cx="44" cy="40" r="2.6" fill="${dark}"/><circle cx="56" cy="40" r="2.6" fill="${dark}"/></svg>`;
}

export function cardHtml(card, opts = {}) {
  const arch = ARCHETYPES[card.arch];
  const kw = [card.exhaust ? "EXHAUST" : "", card.ethereal ? "ETHEREAL" : ""].filter(Boolean).join(" · ");
  const sel = opts.selected ? " selected" : "";
  const dis = opts.disabled ? " disabled" : "";
  const key = opts.keyHint ? `<span class="card-key">${opts.keyHint}</span>` : "";
  return `<div class="card${sel}${dis}" data-card-idx="${opts.index ?? ""}" style="--arch:${arch.color};--arch-ink:${arch.ink}" title="${esc(card.text)}">
    <div class="card-cost">${card.cost}</div>${key}
    <div class="card-name">${esc(card.name)}</div>
    <div class="card-type">${card.type} · ${arch.name}</div>
    <div class="card-art">${cardArtGlyph(card)}</div>
    <div class="card-text">${esc(card.text)}</div>
    ${kw ? `<div class="card-kw">${kw}</div>` : ""}
    <div class="card-rarity">${card.rarity.toUpperCase()}</div>
  </div>`;
}

function cardArtGlyph(card) {
  if (card.arch === "burn") return `<svg viewBox="0 0 60 40"><path d="M30 2 C38 14 46 18 44 28 C42 37 34 40 30 40 C26 40 18 37 16 28 C14 18 22 14 30 2Z" fill="#ff7a2f"/><path d="M30 16 C34 22 37 25 36 30 C35 35 32 37 30 37 C28 37 25 35 24 30 C23 25 26 22 30 16Z" fill="#ffd76a"/></svg>`;
  if (card.arch === "wall") return `<svg viewBox="0 0 60 40"><path d="M30 3 L50 10 L50 24 C50 33 41 38 30 40 C19 38 10 33 10 24 L10 10 Z" fill="#4fc3d9"/><path d="M30 9 L43 14 L43 24 C43 30 37 33 30 35 C23 33 17 30 17 24 L17 14 Z" fill="#dff6ff"/></svg>`;
  if (card.arch === "churn") return `<svg viewBox="0 0 60 40"><rect x="12" y="6" width="30" height="28" rx="3" fill="#b78cff" transform="rotate(-8 27 20)"/><rect x="20" y="6" width="30" height="28" rx="3" fill="#e6dcff" transform="rotate(7 35 20)"/><path d="M26 14 L44 14 M26 20 L44 20 M26 26 L38 26" stroke="#5a3d99" stroke-width="2.4"/></svg>`;
  return `<svg viewBox="0 0 60 40"><circle cx="30" cy="20" r="14" fill="#e8c96a"/><path d="M30 8 L34 18 L44 18 L36 24 L39 34 L30 27 L21 34 L24 24 L16 18 L26 18 Z" fill="#7a5a10"/></svg>`;
}

export function renderTitle(state) {
  return `<div class="screen title-screen">
    <div class="title-flame">${cardArtGlyph({ arch: "burn" })}</div>
    <h1 class="game-title">EMBER LEDGER</h1>
    <div class="game-subtitle">DEBT OF THE ASH COURT</div>
    <p class="title-blurb">You owe the Ash King 1,000 embers. Fight through <b>3 acts</b> of branching
    courtrooms with a deck you build card by card: stack <b class="c-burn">Burn</b>, raise an
    <b class="c-wall">Ash Wall</b> that reflects blows, or <b class="c-churn">churn</b> your deck
    until the perfect hand appears. Every enemy shows its <b>exact intent</b> — plan, then end turn.</p>
    <div class="title-features">
      <span>45 cards · 3 archetypes</span><span>12 relics</span><span>12 enemies + the Ash King</span>
      <span>Shops · rests · events</span><span>Seeded runs</span>
    </div>
    <button class="big-btn" id="start-run">▶ &nbsp;BEGIN THE RUN</button>
    <button class="ghost-btn" id="start-daily">Daily seed: ${state.dailySeed}</button>
    <div class="title-controls">Click a card, then a target (or double-click to play) · Keys 1–9 select · Space / E ends turn</div>
  </div>`;
}

export function renderMap(state) {
  const map = state.maps[state.act - 1];
  const current = nodeById(map, state.nodeId);
  const reachable = new Set(current.next);
  const lines = map.edges.map(([a, b]) => {
    const na = nodeById(map, a); const nb = nodeById(map, b);
    const hot = a === state.nodeId;
    return `<line x1="${na.x * 100}" y1="${na.y * 100}" x2="${nb.x * 100}" y2="${nb.y * 100}" class="${hot ? "edge-hot" : "edge"}"/>`;
  }).join("");
  const nodes = map.nodes.map((n) => {
    const meta = ROOM_META[n.type];
    const cls = ["map-node", n.type,
      n.id === state.nodeId ? "here" : "",
      reachable.has(n.id) ? "reachable" : "",
      state.visited.has(`${state.act}:${n.id}`) ? "visited" : ""].join(" ");
    return `<button class="${cls}" data-node="${n.id}" style="left:${n.x * 100}%;top:${n.y * 100}%;--room:${meta.color}" ${reachable.has(n.id) ? "" : "disabled"}>
      <span class="node-icon">${meta.icon}</span><span class="node-label">${meta.label}</span></button>`;
  }).join("");
  return `${renderHud(state)}
  <div class="screen map-screen">
    <h2 class="screen-title">ACT ${state.act} — ${["The Lower Court", "The Ink Vaults", "The Ash Throne"][state.act - 1]}</h2>
    <p class="screen-sub">Choose your road. Elites guard relics; rests mend; the ♛ ends the act. You are at the glowing gate.</p>
    <div class="map-board">
      <svg class="map-edges" viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>
      ${nodes}
    </div>
    <div class="map-legend">${Object.entries(ROOM_META).filter(([k]) => k !== "start").map(([, m]) =>
      `<span style="color:${m.color}">${m.icon} ${m.label}</span>`).join("")}</div>
  </div>`;
}

export function renderCombat(state, ui) {
  const c = state.combat;
  const incoming = totalIncomingDamage(c.enemies);
  const enemies = c.enemies.map((e) => {
    const badge = intentBadge(e.intent);
    const hpPct = Math.max(0, Math.round((e.hp / e.maxHp) * 100));
    const chips = [
      e.burn ? `<span class="chip burn-chip">♨ BURN ${e.burn}</span>` : "",
      e.block ? `<span class="chip block-chip">⬢ ${e.block}</span>` : "",
      e.weak ? `<span class="chip weak-chip">WEAK ${e.weak}</span>` : "",
      e.vulnerable ? `<span class="chip vuln-chip">VULN ${e.vulnerable}</span>` : "",
      e.strength ? `<span class="chip str-chip">STR +${e.strength}</span>` : "",
    ].join("");
    const floats = (ui.floats || []).filter((f) => f.target === "enemy" && f.uid === e.uid)
      .map((f, i) => `<div class="float-num ${f.kind}" style="animation-delay:${i * 0.16}s">${f.text}</div>`).join("");
    return `<div class="enemy ${e.hp <= 0 ? "dead" : ""} ${ui.selectedCard != null && e.hp > 0 ? "targetable" : ""}" data-enemy="${e.uid}">
      ${e.hp > 0 ? `<div class="intent-badge intent-${e.intent.kind}"><span class="intent-icon">${badge.icon}</span><span class="intent-num">${badge.label}</span><span class="intent-sub">${badge.sub}</span></div>` : ""}
      <div class="enemy-stage">${enemyArtSvg(e, e.boss ? 190 : 150)}${floats}</div>
      <div class="enemy-name">${e.elite ? "☠ " : ""}${esc(e.name)}</div>
      <div class="enemy-hpbar"><span style="width:${hpPct}%"></span><b>${e.hp}/${e.maxHp} HP</b></div>
      <div class="enemy-chips">${chips}</div>
    </div>`;
  }).join("");
  const orbs = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<span class="energy-orb ${i < c.energy ? "full" : ""}"></span>`).join("");
  const hand = c.hand.map((id, i) => cardHtml(cardById(id), {
    index: i, keyHint: i + 1, selected: ui.selectedCard === i,
    disabled: cardById(id).cost > c.energy,
  })).join("");
  const playerFloats = (ui.floats || []).filter((f) => f.target === "player")
    .map((f, i) => `<div class="float-num ${f.kind}" style="animation-delay:${i * 0.16}s">${f.text}</div>`).join("");
  return `${renderHud(state)}
  <div class="screen combat-screen">
    <div class="combat-top">
      <div class="turn-banner">TURN ${c.turn} · ${c.roomType.toUpperCase()} · ACT ${state.act}</div>
      <div class="incoming ${incoming > c.block ? "danger" : ""}">INCOMING ⚔ ${incoming} ${c.block ? `· YOUR BLOCK ⬢ ${c.block}` : ""}</div>
    </div>
    <div class="battlefield">
      <div class="hero">
        <div class="hero-stage">${heroArtSvg()}${playerFloats}</div>
        <div class="enemy-name">YOU — THE DEBTOR</div>
        <div class="enemy-hpbar hero-hp"><span style="width:${Math.max(0, Math.round(state.hp / state.maxHp * 100))}%"></span><b>${Math.max(0, state.hp)}/${state.maxHp} HP</b></div>
        <div class="enemy-chips">
          ${c.block ? `<span class="chip block-chip">⬢ BLOCK ${c.block}</span>` : ""}
          ${c.reflect ? `<span class="chip reflect-chip">◐ REFLECT ${c.reflect}</span>` : ""}
          ${c.strength ? `<span class="chip str-chip">STR +${c.strength}</span>` : ""}
          ${c.weak ? `<span class="chip weak-chip">WEAK ${c.weak}</span>` : ""}
        </div>
      </div>
      <div class="enemies">${enemies}</div>
    </div>
    <div class="hand-row">
      <div class="pile-box draw-pile"><div class="pile-count">${c.drawPile.length}</div><div class="pile-label">DRAW<br>DECK</div></div>
      <div class="energy-box"><div class="energy-orbs">${orbs}</div><div class="energy-num">${c.energy}/${c.maxEnergy} ENERGY</div></div>
      <div class="hand">${hand || `<div class="empty-hand">No cards — end your turn.</div>`}</div>
      <div class="end-box">
        <button class="end-turn-btn" id="end-turn">END TURN ▸</button>
        <div class="pile-box discard-pile"><div class="pile-count">${c.discardPile.length}</div><div class="pile-label">DISCARD</div></div>
      </div>
    </div>
    <div class="combat-log">${esc(c.log[c.log.length - 1] || "Play cards, then end your turn. Intents land exactly as shown.")}</div>
  </div>`;
}

function heroArtSvg() {
  return `<svg class="enemy-art" width="150" height="150" viewBox="0 0 100 100" aria-hidden="true">
    <path d="M50 4 L66 30 L60 92 L40 92 L34 30 Z" fill="#2e6f8e"/>
    <circle cx="50" cy="30" r="12" fill="#f2c99a"/>
    <path d="M38 22 C42 10 58 10 62 22 L58 26 C54 18 46 18 42 26 Z" fill="#17303d"/>
    <path d="M62 44 L88 26 L91 31 L66 52 Z" fill="#ffd76a"/>
    <rect x="24" y="48" width="16" height="22" rx="2" fill="#fff3d6" transform="rotate(-10 32 59)"/>
    <path d="M50 52 C55 60 58 64 56 70 C54 75 46 75 44 70 C42 64 45 60 50 52Z" fill="#ff7a2f"/>
  </svg>`;
}

export function renderReward(state, ui) {
  const cards = ui.rewardCards.map((card, i) =>
    `<div class="reward-pick" data-reward="${i}">${cardHtml(card, {})}</div>`).join("");
  const relic = ui.rewardRelic ? `<div class="reward-relic">${relicById(ui.rewardRelic).icon} Relic gained: <b>${relicById(ui.rewardRelic).name}</b> — ${relicById(ui.rewardRelic).text}</div>` : "";
  return `${renderHud(state)}
  <div class="screen reward-screen">
    <h2 class="screen-title">VICTORY — DEBT COLLECTED</h2>
    <p class="screen-sub">+${ui.rewardGold} gold. Choose <b>1 card</b> to add to your deck (${state.deck.length} cards), or skip.</p>
    ${relic}
    <div class="reward-row">${cards}</div>
    <button class="ghost-btn" id="skip-reward">Skip — keep the deck lean</button>
  </div>`;
}

export function renderShop(state, ui) {
  const items = ui.shopItems.map((item, i) => {
    if (item.sold) return `<div class="shop-item sold">SOLD</div>`;
    if (item.kind === "card") return `<div class="shop-item" data-shop="${i}">${cardHtml(cardById(item.cardId), {})}<div class="price">◈ ${item.price}</div></div>`;
    if (item.kind === "potion") { const p = potionById(item.potionId); return `<button class="shop-item shop-btn" data-shop="${i}"><b>⚗ ${p.name}</b><span>${p.text}</span><div class="price">◈ ${item.price}</div></button>`; }
    if (item.kind === "remove") return `<button class="shop-item shop-btn" data-shop="${i}"><b>✂ Card Removal</b><span>Remove 1 card from your deck forever.</span><div class="price">◈ ${item.price}</div></button>`;
    return `<button class="shop-item shop-btn" data-shop="${i}"><b>♨ Court Physician</b><span>Heal 20 HP.</span><div class="price">◈ ${item.price}</div></button>`;
  }).join("");
  const removePicker = ui.removing ? `<div class="remove-picker"><h3>Choose a card to remove:</h3><div class="reward-row small">${state.deck.map((id, i) =>
    `<div class="reward-pick" data-remove="${i}">${cardHtml(cardById(id), {})}</div>`).join("")}</div></div>` : "";
  return `${renderHud(state)}
  <div class="screen shop-screen">
    <h2 class="screen-title">◈ THE EMBER EXCHANGE</h2>
    <p class="screen-sub">Gold: <b class="gold">◈ ${state.gold}</b> · Deck: ${state.deck.length} cards · Removal thins the deck so combos arrive on time.</p>
    <div class="shop-row">${items}</div>
    ${removePicker}
    <button class="big-btn" id="leave-shop">Leave shop ▸</button>
  </div>`;
}

export function renderRest(state) {
  return `${renderHud(state)}
  <div class="screen rest-screen">
    <div class="rest-fire">${cardArtGlyph({ arch: "burn" })}</div>
    <h2 class="screen-title">♨ REST BY THE BRAZIER</h2>
    <p class="screen-sub">HP ${state.hp}/${state.maxHp} · Deck ${state.deck.length} cards. The court adjourns — briefly.</p>
    <div class="choice-row">
      <button class="choice-btn" id="rest-heal"><b>Rest</b><span>Heal ${Math.round(state.maxHp * 0.3)} HP (30% of max)</span></button>
      <button class="choice-btn" id="rest-forge"><b>Forge</b><span>Gain a random relic instead</span></button>
    </div>
  </div>`;
}

export function renderEvent(state, ui) {
  const ev = ui.event;
  return `${renderHud(state)}
  <div class="screen event-screen">
    <h2 class="screen-title">? ${esc(ev.title)}</h2>
    <p class="event-text">${esc(ev.text)}</p>
    <div class="choice-col">
      ${ev.choices.map((ch, i) => `<button class="choice-btn wide" data-event="${i}">${esc(ch.label)}</button>`).join("")}
    </div>
    ${ui.eventResult ? `<p class="event-result">${esc(ui.eventResult)}</p><button class="big-btn" id="event-continue">Continue ▸</button>` : ""}
  </div>`;
}

export function renderSummary(state, won) {
  const s = state.stats;
  const deckList = state.deck.map((id) => cardById(id).name).join(" · ");
  return `<div class="screen summary-screen">
    <h1 class="game-title small">${won ? "♛ THE LEDGER IS BALANCED" : "THE COURT COLLECTS"}</h1>
    <div class="game-subtitle">${won ? "THE ASH KING'S DEBT IS PAID IN FULL" : `YOU FELL IN ACT ${state.act}, FLOOR ${state.floor}`}</div>
    <div class="summary-grid">
      <div><b>${s.fightsWon}</b><span>fights won</span></div>
      <div><b>${s.kills}</b><span>enemies felled</span></div>
      <div><b>${s.cardsPlayed}</b><span>cards played</span></div>
      <div><b>${state.deck.length}</b><span>final deck size</span></div>
      <div><b>◈ ${state.gold}</b><span>gold held</span></div>
      <div><b>${state.relics.length}</b><span>relics</span></div>
    </div>
    <p class="summary-deck"><b>Final deck:</b> ${esc(deckList)}</p>
    <p class="screen-sub">Seed ${state.seedText} — same seed, same road. Draw order decides the rest.</p>
    <button class="big-btn" id="restart-run">▶ &nbsp;NEW RUN</button>
  </div>`;
}
