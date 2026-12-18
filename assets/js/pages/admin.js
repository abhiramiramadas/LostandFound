import { db, ITEMS_COLLECTION } from "../core/firebase.js";
import { emptyState } from "../core/templates.js";
import { categoryLabel, escapeHtml, formatRelative, icons } from "../core/ui.js";

const container = document.getElementById("adminItems");

function adminItem(item, index) {
  const type = item.type === "found" ? "found" : "lost";
  const typeLabel = type === "found" ? "Found" : "Lost";
  const category = categoryLabel(item.category);

  return `
    <a class="admin-item" href="item.html?id=${encodeURIComponent(item.id)}" style="--i:${Math.min(index, 8)}">
      <img src="${escapeHtml(item.imageURL)}" alt="" loading="lazy">
      <div class="admin-item__body">
        <div class="admin-item__title">${escapeHtml(category)} · ${typeLabel}</div>
        <p class="admin-item__meta">
          ${escapeHtml(item.location || "Location not set")} — ${escapeHtml(item.description || "No description")}
        </p>
      </div>
      <div class="admin-item__side">
        <span class="tag">${escapeHtml(formatRelative(item.timestamp))}</span>
        <span class="badge badge--${type}">${typeLabel}</span>
      </div>
    </a>
  `;
}

async function loadAdminItems() {
  container.innerHTML = emptyState({
    icon: icons.image,
    title: "Loading items…",
    text: "This should only take a moment."
  });

  try {
    const items = (await db.collection(ITEMS_COLLECTION).get())
          .docs
          .map((doc) => ({ id: doc.id, ...doc.data() }));

    items.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

    if (items.length === 0) {
      container.innerHTML = emptyState({
        icon: icons.inbox,
        title: "No items yet",
        text: "When someone posts an item, it will show up here."
      });
      return;
    }

    container.innerHTML = items.map(adminItem).join("");
  } catch (error) {
    console.error("Unable to load admin items:", error);
    container.innerHTML = emptyState({
      icon: icons.alert,
      title: "Couldn't load items",
      text: "Check your connection and refresh to try again."
    });
  }
}

loadAdminItems();