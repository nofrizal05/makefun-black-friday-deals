// Deal maths and filtering: one job, no DOM here so the rules are testable
// on their own. Every number shown on the site comes from these functions.

export function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

export function discountPct(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saving(deal) {
  return +(deal.was - deal.price).toFixed(2);
}

// Verdict labels shown on every card, in plain shopper language.
export const VERDICTS = {
  "new-low": { label: "NEW LOW", hint: "Lowest price ever tracked" },
  strong: { label: "STRONG DEAL", hint: "40%+ off list" },
  good: { label: "GOOD DEAL", hint: "A real cut, worth buying" },
  modest: { label: "MODEST", hint: "Small cut — buy only if you need it now" },
};

// state: { q, category, store, minDiscount, sort }
export function filterDeals(all, state) {
  const q = (state.q || "").trim().toLowerCase();
  let list = all.filter((d) => {
    if (state.category && state.category !== "All" && d.category !== state.category) return false;
    if (state.store && state.store !== "All stores" && d.store !== state.store) return false;
    if (state.minDiscount && discountPct(d) < state.minDiscount) return false;
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const bySaving = (a, b) => saving(b) - saving(a) || discountPct(b) - discountPct(a);
  const byPct = (a, b) => discountPct(b) - discountPct(a) || saving(b) - saving(a);
  const byPrice = (a, b) => a.price - b.price;
  const byLow = (a, b) =>
    (a.verdict === "new-low" ? 0 : a.verdict === "strong" ? 1 : a.verdict === "good" ? 2 : 3) -
      (b.verdict === "new-low" ? 0 : b.verdict === "strong" ? 1 : b.verdict === "good" ? 2 : 3) ||
    bySaving(a, b);
  if (state.sort === "discount") list = list.slice().sort(byPct);
  else if (state.sort === "price") list = list.slice().sort(byPrice);
  else if (state.sort === "verdict") list = list.slice().sort(byLow);
  else list = list.slice().sort(bySaving); // default: biggest saving first
  return list;
}

export function totals(all) {
  const saved = all.reduce((s, d) => s + saving(d), 0);
  const newLows = all.filter((d) => d.verdict === "new-low").length;
  const strong = all.filter((d) => d.verdict === "strong" || d.verdict === "new-low").length;
  return { count: all.length, saved: Math.round(saved), newLows, strong };
}
