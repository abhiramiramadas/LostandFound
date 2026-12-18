import { getItems } from "../core/items.js";
import {
  emptyState,
  itemCard,
  skeletonCard,
  spotlightCard
} from "../core/templates.js";
import {
  CATEGORIES,
  MORE_CATEGORIES,
  PRIMARY_CATEGORIES,
  categoryLabel,
  escapeHtml,
  icons,
  normalizeCategory
} from "../core/ui.js";

const feedContainer = document.getElementById("feedContainer");
const feedSummary = document.getElementById("feedSummary");
const searchInput = document.getElementById("searchInput");
const filterButton = document.getElementById("filterButton");
const categoryStrip = document.getElementById("categoryStrip");
const categoryPopover = document.getElementById("categoryPopover");
const categoryWrap = document.querySelector(".category-wrap");
const allItemsDialog = document.getElementById("allItemsDialog");
const allItemsGrid = document.getElementById("allItemsGrid");

const state = {
  items: [],
  query: "",
  category: "all",
  loading: true
};

function setPopover(open) {
  if (!categoryPopover || !categoryStrip) return;
  const more = categoryStrip.querySelector("#moreCategories");
  categoryPopover.hidden = !open;
  more?.setAttribute("aria-expanded", String(open));
}

function renderCategories() {
  if (!categoryStrip || !categoryPopover) return;

  const primary = ["all", ...PRIMARY_CATEGORIES];
  const allOptions = [
    ...CATEGORIES.filter((option) => option.id === "all"),
    ...CATEGORIES.filter((option) => PRIMARY_CATEGORIES.includes(option.id)),
    ...CATEGORIES.filter((option) => MORE_CATEGORIES.includes(option.id))
  ];

  categoryStrip.innerHTML = allOptions
    .filter((option) => option.id === "all" || PRIMARY_CATEGORIES.includes(option.id))
    .map((option) => categoryPill(option))
    .join("") + `
    <button class="category-pill category-pill--more" id="moreCategories" type="button" aria-expanded="false" aria-controls="categoryPopover">
      More
    </button>
  `;

  categoryPopover.innerHTML = `
    <div class="category-popover__hint">More categories</div>
    ${MORE_CATEGORIES.map((id) => categoryPill({ id, label: categoryLabel(id) })).join("")}
  `;

  updateCategoryActive();
}

function categoryPill(option) {
  const active = state.category === option.id;
  return `
    <button
      class="category-pill${active ? " is-active" : ""}"
      type="button"
      data-category="${escapeHtml(option.id)}"
      aria-pressed="${active ? "true" : "false"}"
    >
      ${escapeHtml(option.label)}
    </button>
  `;
}

function updateCategoryActive() {
  document.querySelectorAll("[data-category]").forEach((button) => {
    const active = button.dataset.category === state.category;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function getFilteredItems() {
  const query = state.query.trim().toLowerCase();

  const cutoff = Date.now() - 90 * 24 * 3600e3;
  return state.items.filter((item) => {
    if (item.status === "resolved") return false;
    if ((item.timestamp || 0) < cutoff) return false;
    if (state.category !== "all" && normalizeCategory(item.category) !== state.category) {
      return false;
    }

    if (!query) return true;

    const haystack = [
      item.description,
      item.location,
      item.contact,
      item.category,
      categoryLabel(item.category),
      item.type
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return haystack.includes(query);
  });
}

function chooseSpotlight(items) {
  return items[0];
}

function render() {
  if (!feedContainer) return;

  updateCategoryActive();

  if (state.loading) {
    feedContainer.innerHTML = `${skeletonCard()}${skeletonCard()}${skeletonCard()}`;
    if (feedSummary) feedSummary.textContent = "Loading the latest items…";
    return;
  }

  const filtered = getFilteredItems();
  const hasFilters = state.query.trim() !== "" || state.category !== "all";

  const reunited = state.items.filter((item) => item.status === "resolved").length;
  const reunitedNote = reunited ? ` · ${reunited} reunited so far` : "";
  if (feedSummary) {
    feedSummary.textContent = filtered.length
      ? `${filtered.length} item${filtered.length === 1 ? "" : "s"} on the board${reunitedNote}`
      : hasFilters
        ? "No items match those filters yet"
        : "The board is empty when you are";
  }

  if (filtered.length === 0) {
    feedContainer.innerHTML = emptyState({
      icon: icons.search,
      title: hasFilters ? "Nothing matches that yet" : "No items yet",
      text: hasFilters
        ? "Try a different keyword or clear the filters to see everything."
        : "Be the first to post something and help someone get it back.",
      action: hasFilters
        ? '<button class="btn btn--ghost btn--sm" type="button" data-action="clear">Clear filters</button>'
        : '<a class="btn btn--primary btn--sm" href="post.html">Post the first item</a>'
    });
    bindEmptyActions();
    return;
  }

  const spotlight = chooseSpotlight(filtered);
  const cards = filtered
    .filter((item) => item.id !== spotlight.id)
    .slice(0, 3)
    .map(itemCard);

  feedContainer.innerHTML = `
    ${cards.length ? `<div class="feed-cards">${cards.join("")}</div>` : ""}
    ${spotlight ? spotlightCard(spotlight) : ""}
  `;

  attachImageFallbacks(feedContainer);
  bindEmptyActions();
}

function bindEmptyActions() {
  feedContainer.querySelector('[data-action="clear"]')?.addEventListener("click", () => {
    state.query = "";
    state.category = "all";
    if (searchInput) searchInput.value = "";
    updateCategoryActive();
    render();
  });
}

function attachImageFallbacks(scope) {
  scope.querySelectorAll("img").forEach((img) => {
    const markMissing = () => {
      const media = img.closest(".card__media") || img.closest(".spotlight__media");
      if (media) media.classList.add("is-missing");
      img.remove();
    };

    if (img.complete && img.naturalWidth === 0) {
      markMissing();
      return;
    }

    img.addEventListener("error", markMissing, { once: true });
  });
}

function renderAllItems() {
  if (!allItemsGrid) return;

  const filtered = getFilteredItems();

  if (filtered.length === 0) {
    allItemsGrid.innerHTML = emptyState({
      icon: icons.search,
      title: "Nothing matches that yet",
      text: "Try a different keyword or clear the filters to see everything.",
      action: '<button class="btn btn--ghost btn--sm" type="button" data-action="clear-all">Clear filters</button>'
    });
    allItemsGrid.querySelector('[data-action="clear-all"]')?.addEventListener("click", () => {
      state.query = "";
      state.category = "all";
      if (searchInput) searchInput.value = "";
      renderCategories();
      render();
      renderAllItems();
    });
    return;
  }

  allItemsGrid.innerHTML = filtered.map(itemCard).join("");
  attachImageFallbacks(allItemsGrid);
}

function openAllItems() {
  if (!allItemsDialog || allItemsDialog.open) return;
  renderAllItems();
  if (typeof allItemsDialog.showModal === "function") allItemsDialog.showModal();
  else allItemsDialog.setAttribute("open", "");
}

async function loadItems() {
  state.loading = true;
  state.items = [];
  if (feedContainer) {
    feedContainer.innerHTML = `${skeletonCard()}${skeletonCard()}${skeletonCard()}`;
  }
  if (feedSummary) feedSummary.textContent = "Loading items…";

  try {
    state.items = await getItems("lost");

    const foundItems = await getItems("found");
    state.items = [...state.items, ...foundItems];

    state.loading = false;
    state.items.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    render();
  } catch (error) {
    console.error("Unable to load items:", error);
    if (feedContainer) {
      feedContainer.innerHTML = emptyState({
        icon: icons.alert,
        title: "Couldn't load items",
        text: "Check your connection and try again. The board is still up.",
        action: '<button class="btn btn--ghost btn--sm" type="button" data-action="retry">Try again</button>'
      });
    }
    bindEmptyActions();
  } finally {
    state.loading = false;
  }
}

function setCategory(category) {
  state.category = category;
  updateCategoryActive();
  render();
}

searchInput?.addEventListener("input", () => {
  state.query = searchInput.value;
  render();
});

filterButton?.addEventListener("click", () => {
  setPopover(categoryPopover?.hidden);
  const active = categoryStrip?.querySelector(".is-active");
  if (categoryPopover && !categoryPopover.hidden) {
    (active || categoryPopover.querySelector("button"))?.focus();
  }
});

categoryStrip?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (button) {
    setCategory(button.dataset.category);
    setPopover(false);
    return;
  }

  if (event.target.closest("#moreCategories")) {
    setPopover(categoryPopover?.hidden);
  }
});

categoryPopover?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  setCategory(button.dataset.category);
  setPopover(false);
});

document.addEventListener("click", (event) => {
  if (event.target.closest("#filterButton")) return;
  if (categoryWrap && !categoryWrap.contains(event.target)) setPopover(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setPopover(false);
});

document.getElementById("viewAllButton")?.addEventListener("click", openAllItems);
document.addEventListener("open-all-items", openAllItems);

renderCategories();
loadItems();