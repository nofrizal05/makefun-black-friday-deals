// Boot and routing: hash routes only, so every view is a plain link.
//   #/                  all deals, with the search and filters
//   #/category/<name>   the same list, one category pre-selected
//   #/deal/<id>         one deal, with its verdict and store comparison
// Filter state lives in the page (and in the hash for category), never in
// a cookie or storage, so the site works the same on first load anywhere.

import { renderHome, renderDeal } from "./render.js";

const app = document.getElementById("app");

const state = { q: "", category: "All", store: "All stores", minDiscount: 0, sort: "saving" };

function readHash() {
  const parts = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
  if (parts[0] === "deal" && parts[1]) return { view: "deal", id: parts[1] };
  if (parts[0] === "category" && parts[1]) return { view: "home", category: parts[1] };
  return { view: "home", category: "All" };
}

function render() {
  const route = readHash();
  if (route.view === "deal") {
    app.innerHTML = renderDeal(route.id);
    return;
  }
  state.category = route.category;
  app.innerHTML = renderHome(state);
  const q = document.getElementById("q");
  q.addEventListener("input", () => {
    state.q = q.value;
    rerenderGrid();
  });
  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const cat = chip.dataset.cat;
      location.hash = cat === "All" ? "#/" : "#/category/" + encodeURIComponent(cat);
    });
  });
  document.getElementById("store").addEventListener("change", (e) => {
    state.store = e.target.value;
    rerenderGrid();
  });
  document.getElementById("mindisc").addEventListener("change", (e) => {
    state.minDiscount = Number(e.target.value);
    rerenderGrid();
  });
  document.getElementById("sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    rerenderGrid();
  });
}

// Re-render only the grid and the count line, so typing in the search box
// never loses focus or the text already typed.
function rerenderGrid() {
  const fresh = document.createElement("div");
  fresh.innerHTML = renderHome(state);
  const oldGrid = app.querySelector(".grid, .empty");
  const newGrid = fresh.querySelector(".grid, .empty");
  if (oldGrid && newGrid) oldGrid.replaceWith(newGrid);
  const oldCount = app.querySelector(".count");
  const newCount = fresh.querySelector(".count");
  if (oldCount && newCount) oldCount.replaceWith(newCount);
  const chips = app.querySelectorAll(".chip");
  chips.forEach((chip) => {
    chip.classList.toggle("on", chip.dataset.cat === state.category);
  });
}

window.addEventListener("hashchange", render);
render();
