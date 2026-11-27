// Rendering: turns deals into HTML. No network, no fetch — everything it
// shows comes from deals.js, which ships inside this app.

import { deals, CATEGORIES, STORES, CHECKED_AT } from "./deals.js";
import { money, discountPct, saving, filterDeals, totals, VERDICTS } from "./filters.js";

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function verdictPill(deal) {
  const v = VERDICTS[deal.verdict];
  return `<span class="pill ${deal.verdict}" title="${esc(v.hint)}">${v.label}</span>`;
}

function checkedLine(deal) {
  const when = new Date(deal.checked).toUTCString().slice(0, 25) + " UTC";
  return `<p class="checked">Checked ${when} · Source: ${esc(deal.source)}</p>`;
}

export function dealCard(deal) {
  return `<article class="card">
    <div class="card-top"><span class="store">${esc(deal.store)}</span>${verdictPill(deal)}</div>
    <h3><a href="#/deal/${deal.id}">${esc(deal.title)}</a></h3>
    <p class="cat">${esc(deal.category)}</p>
    <p class="prices"><span class="now">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="off">−${discountPct(deal)}%</span></p>
    <p class="save">You save ${money(saving(deal))}</p>
    <p class="evidence">${esc(deal.evidence)}</p>
    ${deal.note ? `<p class="note">${esc(deal.note)}</p>` : ""}
    ${checkedLine(deal)}
    <a class="cta" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} →</a>
  </article>`;
}

export function renderHome(state) {
  const list = filterDeals(deals, state);
  const t = totals(deals);
  const stats = `<section class="stats">
    <div><strong>${t.count}</strong><span>verified deals</span></div>
    <div><strong>$${t.saved.toLocaleString("en-US")}</strong><span>total savings if you bought one of each</span></div>
    <div><strong>${t.newLows}</strong><span>all-time lows</span></div>
    <div><strong>${t.strong}</strong><span>strong deals (40%+ off or new low)</span></div>
  </section>`;
  const chips = CATEGORIES.map(
    (c) =>
      `<button class="chip${state.category === c ? " on" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`,
  ).join("");
  const storeOpts = STORES.map(
    (s) => `<option${state.store === s ? " selected" : ""}>${esc(s)}</option>`,
  ).join("");
  const sortOpts = [
    ["saving", "Biggest saving first"],
    ["discount", "Biggest % off first"],
    ["price", "Lowest price first"],
    ["verdict", "Best verdict first"],
  ]
    .map(([v, l]) => `<option value="${v}"${state.sort === v ? " selected" : ""}>${l}</option>`)
    .join("");
  const discOpts = [0, 25, 40, 50]
    .map(
      (n) =>
        `<option value="${n}"${state.minDiscount === n ? " selected" : ""}>${n === 0 ? "Any discount" : n + "% off or more"}</option>`,
    )
    .join("");
  const grid = list.length
    ? `<div class="grid">${list.map(dealCard).join("")}</div>`
    : `<p class="empty">No deals match those filters. Try clearing the search or lowering the discount.</p>`;
  return `${stats}
  <section class="controls" aria-label="Search and filter deals">
    <input id="q" type="search" placeholder="Search deals — try “airpods” or “vacuum”…" value="${esc(state.q || "")}" aria-label="Search deals">
    <div class="chips" role="group" aria-label="Category">${chips}</div>
    <div class="selects">
      <label>Store <select id="store">${storeOpts}</select></label>
      <label>Discount <select id="mindisc">${discOpts}</select></label>
      <label>Sort <select id="sort">${sortOpts}</select></label>
    </div>
  </section>
  <p class="count">${list.length} of ${deals.length} deals · all prices checked ${new Date(CHECKED_AT).toUTCString().slice(0, 16)} UTC, Black Friday 27 Nov 2026</p>
  ${grid}`;
}

export function renderDeal(id) {
  const deal = deals.find((d) => d.id === id);
  if (!deal) return `<p class="empty">That deal is not in this finder. <a href="#/">Back to all deals</a></p>`;
  const same = deals.filter((d) => d.group === deal.group && d.id !== deal.id);
  const compare =
    same.length === 0
      ? `<p class="compare-note">No other store in this finder lists this exact product — this is the only price we checked for it.</p>`
      : `<table class="compare"><thead><tr><th>Store</th><th>Price</th><th>Usual price</th><th>Off</th><th></th></tr></thead><tbody>
        ${[deal, ...same]
          .sort((a, b) => a.price - b.price)
          .map(
            (d) =>
              `<tr${d.id === deal.id ? ' class="here"' : ""}><td>${esc(d.store)}${d.id === deal.id ? " ★" : ""}</td><td><strong>${money(d.price)}</strong></td><td>${money(d.was)}</td><td>−${discountPct(d)}%</td><td><a href="${esc(d.url)}" target="_blank" rel="noopener">View →</a></td></tr>`,
          )
          .join("")}
      </tbody></table>
      <p class="compare-note">★ marks the listing you opened. Same product, checked the same morning.</p>`;
  return `<article class="detail">
    <p class="back"><a href="#/">← All deals</a> · ${esc(deal.category)}</p>
    <div class="card-top"><span class="store">${esc(deal.store)}</span>${verdictPill(deal)}</div>
    <h2>${esc(deal.title)}</h2>
    <p class="prices big"><span class="now">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="off">−${discountPct(deal)}%</span></p>
    <p class="save big">You save ${money(saving(deal))} (${discountPct(deal)}% off the usual price)</p>
    <h3>Is it really a deal?</h3>
    <p class="evidence big">${esc(deal.evidence)}</p>
    <p class="verdict-explain">${esc(VERDICTS[deal.verdict].hint)}. ${deal.verdict === "modest" ? "The cut is small, so only buy if you were going to buy it anyway." : deal.verdict === "new-low" ? "This is the lowest price anyone has tracked for it — the strongest signal in this finder." : "A genuine cut off the list price, not a made-up 'was' price."}</p>
    ${deal.note ? `<p class="note">${esc(deal.note)}</p>` : ""}
    ${checkedLine(deal)}
    <a class="cta big" href="${esc(deal.url)}" target="_blank" rel="noopener">Buy at ${esc(deal.store)} →</a>
    <h3>Same product at other stores</h3>
    ${compare}
  </article>`;
}
