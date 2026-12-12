// rewards.js — what victory pays: card choices, gold, relics, shop stock.
import { rewardableCards } from "./cards.js";
import { RELICS, POTIONS } from "./relics.js";

export function rollCardRewards(rng, ownedIds) {
  const pool = rewardableCards();
  const weighted = [];
  for (const card of pool) {
    const weight = card.rarity === "rare" ? 2 : card.rarity === "uncommon" ? 4 : 7;
    for (let i = 0; i < weight; i++) weighted.push(card);
  }
  const picks = [];
  let guard = 0;
  while (picks.length < 3 && guard++ < 200) {
    const card = weighted[Math.floor(rng() * weighted.length)];
    if (!picks.some((p) => p.id === card.id)) picks.push(card);
  }
  return picks;
}

export function rollGold(rng, roomType, hasGoldTooth) {
  const base = roomType === "boss" ? 90 : roomType === "elite" ? 55 : 22;
  const gold = base + Math.floor(rng() * 18);
  return hasGoldTooth ? Math.round(gold * 1.25) : gold;
}

export function rollRelic(rng, ownedRelicIds) {
  const fresh = RELICS.filter((r) => !ownedRelicIds.includes(r.id));
  if (!fresh.length) return null;
  return fresh[Math.floor(rng() * fresh.length)];
}

export function shopStock(rng) {
  const cards = rollCardRewards(rng, []).map((card) => ({
    kind: "card", cardId: card.id,
    price: card.rarity === "rare" ? 145 : card.rarity === "uncommon" ? 95 : 60,
  }));
  const potion = POTIONS[Math.floor(rng() * POTIONS.length)];
  return [
    ...cards,
    { kind: "potion", potionId: potion.id, price: potion.price },
    { kind: "remove", price: 75 },
    { kind: "heal", price: 50 },
  ];
}

export const EVENT_POOL = [
  {
    id: "fountain", title: "The Ink Fountain",
    text: "Black water bubbles with half-written debts. Drink, and a page of your ledger dissolves — for better or worse.",
    choices: [
      { label: "Drink deep (heal 12, gain a random card)", effect: "fountainDrink" },
      { label: "Bottle it (gain a potion)", effect: "fountainBottle" },
      { label: "Walk away", effect: "leave" },
    ],
  },
  {
    id: "gambler", title: "The Ash Gambler",
    text: "A soot-faced gambler rattles ember dice. \"Double or nothing, debtor. The court loves a wager.\"",
    choices: [
      { label: "Wager 40 gold (50%: win 90)", effect: "gamble" },
      { label: "Refuse the dice", effect: "leave" },
    ],
  },
  {
    id: "shrine", title: "Shrine of the First Clerk",
    text: "Offerings of burnt receipts ring a bronze quill. Something here still keeps accounts.",
    choices: [
      { label: "Offer 30 gold (gain a relic)", effect: "shrineRelic" },
      { label: "Pray (heal 8)", effect: "shrinePray" },
      { label: "Leave", effect: "leave" },
    ],
  },
  {
    id: "mirror", title: "The Duplicating Mirror",
    text: "Your reflection holds your best card out to you, smiling a half-second too late.",
    choices: [
      { label: "Take the copy (duplicate a random card, lose 6 HP)", effect: "mirrorCopy" },
      { label: "Shatter it (gain 35 gold)", effect: "mirrorShatter" },
    ],
  },
];

export function rollEvent(rng) {
  return EVENT_POOL[Math.floor(rng() * EVENT_POOL.length)];
}
