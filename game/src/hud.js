// hud.js — the always-on ledger strip: HP, gold, floor, deck, relics, seed.
import { relicById, potionById } from "./relics.js";

export function renderHud(state) {
  const hpPct = Math.max(0, Math.round((state.hp / state.maxHp) * 100));
  const relics = state.relics.map((id) => {
    const r = relicById(id);
    return `<span class="relic-chip" title="${r.name}: ${r.text}">${r.icon} ${r.name}</span>`;
  }).join("");
  const potions = state.potions.map((id, i) => {
    const p = potionById(id);
    return `<button class="potion-chip" data-potion="${i}" title="${p.name}: ${p.text}">⚗ ${p.name}</button>`;
  }).join("");
  return `
  <div id="hud">
    <div class="hud-title">EMBER LEDGER</div>
    <div class="hud-stat hp-stat">
      <span class="hud-label">HP</span>
      <span class="hp-bar"><span class="hp-fill" style="width:${hpPct}%"></span></span>
      <b>${Math.max(0, state.hp)}/${state.maxHp}</b>
    </div>
    <div class="hud-stat"><span class="hud-label">GOLD</span><b class="gold">◈ ${state.gold}</b></div>
    <div class="hud-stat"><span class="hud-label">ACT</span><b>${state.act} · FLOOR ${state.floor}</b></div>
    <div class="hud-stat"><span class="hud-label">DECK</span><b>${state.deck.length} cards</b></div>
    <div class="hud-stat seed-stat"><span class="hud-label">SEED</span><b>${state.seedText}</b></div>
    <div class="hud-relics">${relics}${potions}</div>
  </div>`;
}
