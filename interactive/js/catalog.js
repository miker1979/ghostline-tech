/* Catalog rendering uses textContent and vetted local catalog URLs. */
"use strict";
const grid = document.querySelector("#game-catalog");
const filters = document.querySelector("#catalog-filters");
const status = document.querySelector("#catalog-status");
const fallback = document.querySelector("#catalog-fallback");

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function link(text, href, primary = false) {
  const node = element("a", "button " + (primary ? "primary" : "secondary"), text);
  node.href = href;
  return node;
}
function card(game) {
  const article = element("article", "game-card");
  article.dataset.status = game.status;
  const cover = element("div", (game.cover || game.previewCover) ? "cover" : "cover cover-placeholder");
  if (game.cover || game.previewCover) {
    const img = element("img");
    img.alt = game.alt; img.loading = "lazy"; img.decoding = "async";
    img.addEventListener("error", () => {
      cover.className = "cover cover-placeholder";
      const label = element("div", "", game.title);
      label.append(element("small", "", "Artwork in development"));
      cover.replaceChildren(label);
    }, { once: true });
    img.src = game.cover || game.previewCover;
    cover.append(img);
  } else {
    const label = element("div", "", game.title);
    label.append(element("small", "", "New artwork in development"));
    cover.append(label);
  }
  const copy = element("div", "game-copy");
  const actions = element("div", "game-actions");
  actions.append(link("Explore game", game.url));
  if (game.download) actions.append(link("Download v" + game.version, game.download, true));
  if (game.updateUrl) actions.append(link("Graveyard update", game.updateUrl, true));
  copy.append(element("span", "status", game.label), element("h3", "", game.title),
    element("p", "meta", game.genre + " · " + game.platform), element("p", "", game.description), actions);
  article.append(cover, copy);
  return article;
}
async function initialize() {
  try {
    const response = await fetch("data/games.json?v=20261216");
    if (!response.ok) throw new Error("Catalog unavailable");
    const games = await response.json();
    if (!Array.isArray(games) || !games.length) throw new Error("Catalog empty");
    function render(selected) {
      const visible = games.filter(game => selected === "all" || game.status === selected);
      grid.replaceChildren(...visible.map(card));
      status.textContent = visible.length + (visible.length === 1 ? " game" : " games");
      if (!visible.length) grid.append(element("p", "muted", "No games in this category yet."));
    }
    render("all");
    filters.hidden = false;
    fallback.hidden = true;
    filters.addEventListener("click", event => {
      const button = event.target.closest("button[data-filter]");
      if (!button) return;
      filters.querySelectorAll("button").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
      render(button.dataset.filter);
    });
  } catch (error) {
    grid.replaceChildren();
    status.textContent = "The game catalog is temporarily unavailable. Use the project links below.";
    filters.hidden = true;
    fallback.hidden = false;
  }
}
initialize();
